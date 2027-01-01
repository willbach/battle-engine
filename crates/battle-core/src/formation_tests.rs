use super::*;

fn field() -> World {
    let mut w = World::new();
    for u in &mut w.units {
        u.alive = 0;
        u.withdrawn = true;
    }
    for s in &mut w.soldiers {
        s.hp = 0.;
    }
    w
}
fn deploy(w: &mut World, id: usize, k: usize, n: usize, z: f32) {
    let spec = w.specs[k];
    let u = &mut w.units[id];
    u.withdrawn = false;
    u.routed = false;
    u.position = Point { x: -120., z };
    u.angle = 0.;
    u.facing = 0.;
    u.kind = k;
    u.columns = 10.min(n);
    u.alive = n;
    u.initial_size = n;
    u.density = 1;
    u.running = false;
    u.melee_mode = false;
    u.control = Default::default();
    u.control.shield_size = default_shield(spec);
    u.ammo = spec.ammo;
    u.route.clear();
    u.target = None;
    u.fatigue = 0.;
    u.hold = true;
    for (i, s) in w.soldiers[id * 100..id * 100 + 100].iter_mut().enumerate() {
        s.hp = if i < n { spec.health } else { 0. };
        s.escaped = false;
        s.radius = spec.radius;
        s.p = slot(u, spec, i);
    }
}
#[test]
fn roster_spacing_pace_and_readiness() {
    let mut w = field();
    for k in 0..w.specs.len() {
        let s = w.specs[k];
        assert_eq!(
            s.sidearm.is_some(),
            matches!(s.weapon, Weapon::Bow | Weapon::Crossbow)
        );
        if s.sidearm.is_some() {
            assert!(s.spacing > w.specs[7].spacing);
        }
        for n in [1, 8, s.count / 2, s.count] {
            deploy(&mut w, 0, k, n, 38.);
            let mut prev = f32::INFINITY;
            for density in 0..=2 {
                if k % 11 == 3 && density == 2 && n < 12 {
                    w.set_density(0, 2);
                    assert_eq!(w.units[0].density, 1);
                    continue;
                }
                if s.sidearm.is_some() && density == 2 {
                    w.set_density(0, 2);
                    assert_eq!(w.units[0].density, 1);
                    w.set_melee_mode(0, true);
                }
                w.set_density(0, density);
                let gap = spacing(&w.units[0], s);
                assert!(
                    gap >= s.radius * 2. && gap < prev,
                    "kind {k} density {density}"
                );
                prev = gap;
                if n > 1 {
                    assert!(
                        (slot(&w.units[0], s, 0).dist(slot(
                            &w.units[0],
                            s,
                            if w.units[0].square() { 4 } else { 1 }
                        )) - gap)
                            .abs()
                            < 0.001
                    );
                }
                for run in [false, true] {
                    w.units[0].position.z = 38.;
                    w.set_running(0, run);
                    w.command(0, -120., 12., 0., 10);
                    let running = run && density != 2;
                    assert_eq!(w.units[0].running, running);
                    w.units[0].fatigue = 0.;
                    for _ in 0..30 {
                        w.move_units();
                    }
                    let delta = 38. - w.units[0].position.z;
                    let expected = w.active_spec(0).speed
                        * (if running { 1. } else { 0.55 })
                        * (if density == 2 { 0.8 } else { 1. });
                    assert!(
                        (delta - expected).abs() < 0.06,
                        "kind {k} size {n} density {density}: {delta} vs {expected}"
                    );
                    assert_eq!(w.units[0].fatigue > 0., running);
                }
            }
        }
    }
}
#[test]
fn every_ordered_pair_obeys_rank_access() {
    let mut w = field();
    for a in 0..w.specs.len() {
        for b in 0..w.specs.len() {
            for size in [8, 50, 100] {
                let n = size.min(w.specs[a].count);
                let m = size.min(w.specs[b].count);
                deploy(&mut w, 0, a, n, 36.);
                deploy(&mut w, 1, b, m, 0.);
                for moving in 0..=2 {
                    w.set_melee_mode(0, moving == 2);
                    w.set_density(0, moving);
                    for target in 0..=2 {
                        w.set_melee_mode(1, target == 2);
                        w.set_density(1, target);
                        let goal = Point { x: -120., z: -36. };
                        let h = passage::heading(
                            w.map,
                            0,
                            &mut w.units[0].clone(),
                            w.specs[a],
                            goal,
                            &passage::barriers(&w),
                        );
                        assert_eq!(
                            h.dist(goal) < 0.001,
                            target != 2 || (b % 11 == 3 && m < 12),
                            "mover {a}/{moving} ally {b}/{target} n {n} m {m}"
                        );
                    }
                }
            }
        }
    }
}
#[test]
fn columns_pass_or_detour_and_reach_destination() {
    let mut w = field();
    for (a, b) in [
        (7, 0),
        (1, 7),
        (2, 1),
        (1, 1),
        (6, 2),
        (10, 9),
        (3, 4),
        (5, 8),
    ] {
        for density in 0..=2 {
            let n = 30.min(w.specs[a].count);
            deploy(&mut w, 0, a, n, 32.);
            let n = 50.min(w.specs[b].count);
            deploy(&mut w, 1, b, n, 0.);
            w.set_melee_mode(1, true);
            w.set_density(1, density);
            w.command(0, -120., -32., 0., 10);
            let mut lateral = 0f32;
            for _ in 0..3000 {
                w.move_units();
                let p = w.units[0].position;
                lateral = lateral.max((p.x + 120.).abs());
                if density == 2 {
                    assert!(p.z.abs() > 2. || (p.x + 120.).abs() > 5.);
                }
                if w.units[0].route.is_empty() {
                    break;
                }
            }
            assert_eq!(lateral > 5., density == 2);
            assert!(
                w.units[0].position.dist(w.units[0].goal) < 0.6,
                "{a} {b} {density} {:?}",
                w.units[0].position
            );
        }
    }
}

#[test]
fn soldiers_follow_the_column_through_open_ranks_and_around_closed_ranks() {
    for (a, b) in [(7, 0), (1, 7), (2, 1), (1, 1)] {
        for moving in 0..=2 {
            for density in [0, 1, 2] {
                let mut w = field();
                deploy(&mut w, 0, a, 12, 23.);
                deploy(&mut w, 1, b, 20, 0.);
                w.units[0].columns = 4;
                w.set_melee_mode(0, moving == 2);
                w.set_density(0, moving);
                w.set_running(0, moving == 0);
                w.set_density(1, density);
                w.grid.rebuild(&w.soldiers);
                w.command(0, -120., -23., 0., 4);
                let mut crossed = [false; 12];
                let mut through = false;
                for _ in 0..1400 {
                    w.step();
                    for (i, s) in w.soldiers[..12].iter().enumerate() {
                        if s.p.z.abs() < 0.45 && (s.p.x + 120.).abs() < 4. {
                            through = true;
                        }
                        crossed[i] |= s.p.z < -10.;
                    }
                    if crossed.iter().all(|v| *v) {
                        break;
                    }
                }
                assert_eq!(
                    through,
                    density != 2,
                    "passage {a}/{b} moving {moving} density {density}"
                );
                assert!(
                    crossed.iter().all(|v| *v),
                    "stragglers {a}/{b} moving {moving} density {density}: {crossed:?}"
                );
            }
        }
    }
}
#[test]
fn opening_rotated_ranks_releases_waiting_column() {
    let mut w = field();
    deploy(&mut w, 0, 1, 24, 28.);
    deploy(&mut w, 1, 0, 50, 0.);
    w.units[1].angle = 0.6;
    w.units[1].facing = 0.6;
    w.set_density(1, 2);
    w.command(0, -120., 0., 0., 6);
    let start = w.units[0].position;
    for _ in 0..60 {
        w.move_units();
    }
    assert_eq!(start.dist(w.units[0].position), 0.);
    assert_eq!(w.units[0].fatigue, 0.);
    w.set_density(1, 1);
    for _ in 0..400 {
        w.move_units();
    }
    assert!(w.units[0].position.dist(w.units[1].position) < 0.6);
}
#[test]
fn opposing_and_fleeing_ranks_are_not_friendly_barriers() {
    let mut w = field();
    deploy(&mut w, 0, 7, 50, 32.);
    deploy(&mut w, 1, 7, 50, 0.);
    deploy(&mut w, PER_SIDE, 7, 50, -10.);
    w.set_density(1, 2);
    w.set_density(PER_SIDE, 2);
    w.units[1].break_ranks(1);
    assert_eq!(w.units[1].density, 1);
    w.set_density(1, 2);
    assert_eq!(w.units[1].density, 1);
    let goal = Point { x: -120., z: -30. };
    assert_eq!(
        passage::heading(
            0,
            0,
            &mut w.units[0].clone(),
            w.specs[7],
            goal,
            &passage::barriers(&w)
        )
        .dist(goal),
        0.
    );
    assert_eq!(passage::personal_space(&w.units, 0, PER_SIDE), 0.55);
}
#[test]
fn archers_draw_sidearms_charge_fight_and_return_to_ranged_fire() {
    for (k, weapon) in [
        (2, Weapon::Sword),
        (10, Weapon::Axe),
        (13, Weapon::Dagger),
        (21, Weapon::Dagger),
        (24, Weapon::Axe),
        (32, Weapon::Sword),
    ] {
        let mut w = field();
        deploy(&mut w, 0, k, 10, 35.);
        deploy(&mut w, PER_SIDE, 7, 10, -10.);
        w.grid.rebuild(&w.soldiers);
        w.begin(false);
        let ammo = w.units[0].ammo;
        w.set_melee_mode(0, true);
        assert_eq!(w.active_spec(0).weapon, weapon);
        assert_eq!(w.active_spec(0).range, 0.);
        w.attack(0, PER_SIDE);
        w.orders();
        w.shoot();
        assert_eq!(w.units[0].ammo, ammo);
        assert!(w.projectiles.is_empty());
        w.set_running(0, true);
        for _ in 0..300 {
            w.step();
            if w.soldiers[..10].iter().any(|s| s.action > 0.) {
                break;
            }
        }
        assert!(
            w.soldiers[..10].iter().any(|s| s.action > 0.),
            "no melee for {k}"
        );
        w.set_density(0, 2);
        assert_eq!(w.units[0].density, 2);
        assert!(!w.units[0].running);
        w.set_melee_mode(0, false);
        assert_eq!(w.units[0].density, 1);
        assert!(w.active_spec(0).range > 0.);
        assert_eq!(w.units[0].ammo, ammo);
        w.units[0].break_ranks(w.ticks);
        w.set_melee_mode(0, true);
        assert!(!w.units[0].melee_mode);
    }
}

#[test]
fn every_opposing_pair_attacks_in_reach() {
    let mut w = field();
    for a in 0..w.specs.len() {
        for b in 0..w.specs.len() {
            deploy(&mut w, 0, a, 1, 1.4);
            deploy(&mut w, PER_SIDE, b, 1, 0.);
            w.units[PER_SIDE].angle = std::f32::consts::PI;
            let ids = [0, PER_SIDE * PER_UNIT];
            for i in ids {
                w.soldiers[i].cooldown = 0.;
            }
            w.grid.rebuild(&w.soldiers);
            w.melee();
            for i in ids {
                assert!(w.soldiers[i].cooldown > 0., "no attack {a}/{b} soldier {i}");
            }
        }
    }
}

#[test]
fn resuming_ranged_mode_fires_a_real_volley() {
    let mut w = field();
    for k in 0..w.specs.len() {
        if w.specs[k].sidearm.is_none() {
            continue;
        }
        deploy(&mut w, 0, k, 8, 35.);
        deploy(&mut w, PER_SIDE, 7, 8, -10.);
        w.grid.rebuild(&w.soldiers);
        w.projectiles.clear();
        w.units[0].reload = 0.;
        let ammo = w.units[0].ammo;
        w.set_melee_mode(0, true);
        w.units[0].target = Some(PER_SIDE);
        w.shoot();
        assert_eq!(w.units[0].ammo, ammo);
        assert!(w.projectiles.is_empty());
        w.set_melee_mode(0, false);
        w.units[0].target = Some(PER_SIDE);
        w.shoot();
        assert_eq!(w.units[0].ammo, ammo - 1, "no volley {k}");
        assert_eq!(w.projectiles.len(), 3); // One third of the eight shooters, rounded up.
    }
}

#[test]
fn custom_strength_is_bounded_and_locked_on_start() {
    let mut w = World::new();
    for k in 0..w.specs.len() {
        let cap = w.specs[k].count;
        for n in [1, cap / 2, cap] {
            assert!(w.configure_size(0, k, n));
            assert_eq!(w.units[0].initial_size, n);
            assert_eq!(
                w.soldiers[..PER_UNIT].iter().filter(|s| s.active()).count(),
                n
            );
            for invalid in [0, cap + 1] {
                assert!(!w.configure_size(0, k, invalid));
                assert_eq!(w.units[0].alive, n);
            }
        }
    }
    w.begin(false);
    assert!(!w.configure_size(0, 0, 1));
}

#[test]
fn closed_sidearm_ranks_walk_into_contact() {
    for k in [2, 10, 13, 21, 24, 32] {
        let mut w = field();
        deploy(&mut w, 0, k, 20, 20.);
        deploy(&mut w, PER_SIDE, 7, 20, -5.);
        w.units[PER_SIDE].angle = std::f32::consts::PI;
        w.units[PER_SIDE].facing = w.units[PER_SIDE].angle;
        w.grid.rebuild(&w.soldiers);
        w.begin(false);
        w.set_melee_mode(0, true);
        w.set_density(0, 2);
        w.set_running(0, true);
        w.attack(0, PER_SIDE);
        let mut struck = false;
        for _ in 0..600 {
            w.step();
            assert!(!w.units[0].running);
            if w.soldiers[..20].iter().any(|s| s.action > 0.) {
                struck = true;
                break;
            }
        }
        assert!(struck, "no close-order hit for kind {k}");
    }
}

mod traffic {
    use super::*;
    fn at(x: f32, z: f32) -> Point {
        Point { x: x - 120., z }
    }
    fn place(w: &mut World, id: usize, k: usize, n: usize, p: Point, density: usize, angle: f32) {
        deploy(w, id, k, n, p.z);
        w.set_density(id, density);
        let u = &mut w.units[id];
        u.position = p;
        u.angle = angle;
        u.facing = angle;
        u.columns = if n <= 16 { 4 } else { 10 };
        for i in 0..n {
            w.soldiers[id * PER_UNIT + i].p = slot(u, w.specs[k], i);
        }
    }
    fn wall(w: &mut World, offset: usize, layout: &[(f32, f32, f32)]) {
        for (i, &(x, z, a)) in layout.iter().enumerate() {
            place(w, i + offset, 0, 50, at(x, z), 2, a);
        }
    }
    const LINE: &[(f32, f32, f32)] = &[(-13., 0., 0.), (0., 0., 0.), (13., 0., 0.)];
    fn send(w: &mut World, id: usize, to: Point) {
        w.command(
            id,
            to.x,
            to.z,
            facing_to(w.units[id].position, to),
            w.units[id].columns,
        );
    }
    fn arrived(w: &World, id: usize, to: Point) -> bool {
        let u = &w.units[id];
        u.position.dist(to) < 0.6
            && w.soldiers[id * PER_UNIT..id * PER_UNIT + u.alive]
                .iter()
                .enumerate()
                .all(|(rank, s)| s.p.dist(slot(u, w.specs[u.kind], rank)) < 2.)
    }
    #[test]
    fn bypass_connected_walls_without_cutting_through() {
        for layout in [
            LINE,
            &[(-6., 0., 0.), (6., 0., 0.)],
            &[(-12., 0., 0.3), (0., 0., -0.3), (12., 0., 0.3)],
            &[
                (-13., 0., 0.),
                (0., 0., 0.),
                (8., 6., 1.57),
                (8., 17., 1.57),
            ],
            &[(-6., 8., 0.), (6., 8., 0.), (-6., -8., 0.), (6., -8., 0.)],
        ] {
            for k in [1, 2, 7] {
                let mut w = field();
                place(&mut w, 0, k, 12, at(0., 35.), 1, 0.);
                wall(&mut w, 1, layout);
                let goal = at(0., -35.);
                send(&mut w, 0, goal);
                for _ in 0..2400 {
                    w.move_units();
                    let p = w.units[0].position;
                    for &(x, z, a) in layout {
                        let d = p.sub(at(x, z));
                        assert!(
                            (d.x * a.cos() - d.z * a.sin()).abs() > 6.2
                                || (d.x * a.sin() + d.z * a.cos()).abs() > 3.,
                            "cut through {layout:?} at {p:?}"
                        );
                    }
                    if p.dist(goal) < 0.6 {
                        break;
                    }
                }
                assert!(
                    w.units[0].position.dist(goal) < 0.6,
                    "stuck {k} {layout:?} {:?}",
                    w.units[0].position
                );
            }
        }
    }
    #[test]
    fn simultaneous_crossings() {
        for count in [2, 3, 4] {
            for density in [0, 1] {
                crossing(count, density, false);
            }
        }
    }

    #[test]
    fn four_equal_columns_meet_at_the_center() {
        for density in [0, 1] {
            crossing(4, density, true);
        }
    }

    fn crossing(count: usize, density: usize, synchronized: bool) {
        let mut w = field();
        let z = if synchronized { 19. } else { 24. };
        let starts = [at(0., z), at(0., -z), at(-19., 0.), at(19., 0.)];
        place(&mut w, PER_SIDE, 0, 50, at(215., 120.), 1, 0.);
        w.begin(false);
        for id in 0..count {
            let goal = starts[id ^ 1];
            place(
                &mut w,
                id,
                if synchronized { 7 } else { [7, 1, 2, 0][id] },
                if synchronized { 24 } else { 12 },
                starts[id],
                density,
                facing_to(starts[id], goal),
            );
            send(&mut w, id, goal);
        }
        w.grid.rebuild(&w.soldiers);
        let mut met = false;
        for _ in 0..1500 {
            w.step();
            met |= (0..count).all(|id| w.units[id].position.dist(at(0., 0.)) < 1.);
            if (0..count).all(|id| arrived(&w, id, starts[id ^ 1])) {
                break;
            }
        }
        for id in 0..count {
            assert!(
                arrived(&w, id, starts[id ^ 1]),
                "stuck {count}/{density}/{id} {:?}",
                w.units[id].position
            );
        }
        if synchronized {
            assert!(met);
        }
    }

    #[test]
    fn opposing_closed_columns_pass_on_separate_sides() {
        for kinds in [[7, 7], [1, 1], [7, 1]] {
            let mut w = field();
            let goals = [at(0., -29.), at(0., 29.)];
            for i in 0..2 {
                place(
                    &mut w,
                    i,
                    kinds[i],
                    12,
                    goals[1 - i],
                    2,
                    facing_to(goals[1 - i], goals[i]),
                );
                send(&mut w, i, goals[i]);
            }
            place(&mut w, PER_SIDE, 0, 50, at(215., 120.), 1, 0.);
            w.begin(false);
            w.grid.rebuild(&w.soldiers);
            for _ in 0..2000 {
                w.step();
                assert!(
                    w.units[0].position.dist(w.units[1].position) > 5.,
                    "overlap {kinds:?}"
                );
                if (0..2).all(|i| arrived(&w, i, goals[i])) {
                    break;
                }
            }
            for i in 0..2 {
                assert!(
                    arrived(&w, i, goals[i]),
                    "stuck {kinds:?} {:?}",
                    w.units[i].position
                );
            }
        }
    }
    #[test]
    fn opening_the_middle_shortens_the_detour() {
        let mut w = field();
        wall(&mut w, 1, LINE);
        let goal = at(0., -32.);
        place(&mut w, 0, 7, 8, at(0., 32.), 1, 0.);
        send(&mut w, 0, goal);
        for _ in 0..20 {
            w.move_units();
        }
        assert!(w.units[0].detour.is_some());
        w.set_density(2, 1);
        w.move_units();
        assert!(w.units[0].detour.is_none());
        for _ in 0..900 {
            w.move_units();
            assert!((w.units[0].position.x + 120.).abs() < 3.);
        }
        assert!(w.units[0].position.dist(goal) < 0.6);
    }
    #[test]
    fn three_columns_bypass_the_same_wall() {
        let mut w = field();
        place(&mut w, PER_SIDE, 0, 50, at(215., 120.), 1, 0.);
        wall(&mut w, 3, LINE);
        w.begin(false);
        let goals = [at(0., -32.), at(-13., 32.), at(13., 32.)];
        for i in 0..3 {
            let start = Point {
                x: goals[i].x,
                z: -goals[i].z,
            };
            place(
                &mut w,
                i,
                [1, 7, 2][i],
                12,
                start,
                i % 2,
                facing_to(start, goals[i]),
            );
            send(&mut w, i, goals[i]);
        }
        w.grid.rebuild(&w.soldiers);
        for _ in 0..2400 {
            w.step();
            for u in &w.units[..3] {
                assert!(u.position.z.abs() > 3. || (u.position.x + 120.).abs() > 19.);
            }
            if (0..3).all(|id| arrived(&w, id, goals[id])) {
                break;
            }
        }
        for i in 0..3 {
            assert!(
                arrived(&w, i, goals[i]),
                "stuck {i} {:?}",
                w.units[i].position
            );
        }
    }
    #[test]
    fn staggered_wall_at_map_edge_forces_inland_turn() {
        let mut w = field();
        wall(&mut w, 1, &[(-31., 0., 0.), (-18., 3., 0.), (-5., 0., 0.)]);
        place(&mut w, 0, 1, 12, at(-19., 32.), 1, 0.);
        let goal = at(-19., -32.);
        send(&mut w, 0, goal);
        for _ in 0..1600 {
            w.move_units();
            let p = w.units[0].position;
            assert!(p.x >= -158. && (p.z.abs() > 3. || p.x > -118.));
        }
        assert!(w.units[0].position.dist(goal) < 0.6);
    }

    #[test]
    fn trapped_column_keeps_order_until_exit_opens() {
        let mut w = field();
        wall(
            &mut w,
            1,
            &[
                (0., -10., 0.),
                (0., 10., 0.),
                (-10., 0., 1.57),
                (10., 0., 1.57),
            ],
        );
        place(&mut w, 0, 7, 8, at(0., 0.), 1, 0.);
        place(&mut w, PER_SIDE, 0, 50, at(215., 120.), 1, 0.);
        w.begin(false);
        w.grid.rebuild(&w.soldiers);
        let goal = at(0., -30.);
        send(&mut w, 0, goal);
        for _ in 0..400 {
            w.step();
        }
        assert!(w.units[0].position.dist(at(0., 0.)) < 0.01);
        assert_eq!(w.units[0].fatigue, 0.);
        assert_eq!(w.units[0].control.retries, 0);
        w.set_density(1, 1);
        for _ in 0..650 {
            w.step();
            if arrived(&w, 0, goal) {
                break;
            }
        }
        assert!(arrived(&w, 0, goal));
    }
    #[test]
    fn new_wall_blocks_a_cached_turn() {
        let mut w = field();
        wall(&mut w, 1, &[(0., 0., 0.)]);
        place(&mut w, 0, 7, 12, at(0., 32.), 1, 0.);
        let goal = at(0., -32.);
        send(&mut w, 0, goal);
        w.move_units();
        let right = w.units[0].position.x > -120.;
        let x = if right { 13. } else { -13. };
        wall(&mut w, 2, &[(x, 0., 0.)]);
        for _ in 0..1300 {
            w.move_units();
            let p = w.units[0].position;
            if p.z.abs() < 3. {
                assert!((p.x + 120.) * x < 0.);
            }
        }
        assert!(w.units[0].position.dist(goal) < 0.6);
    }

    fn gates(gap: f32) -> World {
        let mut w = field();
        let half = spacing(
            &{
                let mut u = w.units[1].clone();
                u.density = 2;
                u
            },
            w.specs[0],
        ) * 4.5
            + w.specs[0].radius;
        let x = half + gap * 0.5;
        wall(&mut w, 2, &[(-x, 0., 0.), (x, 0., 0.)]);
        place(&mut w, PER_SIDE, 0, 50, at(215., 120.), 1, 0.);
        w.begin(false);
        w
    }
    fn transit(kind: usize, n: usize, density: usize, gap: f32, files: usize, run: bool) {
        let mut w = gates(gap);
        let goal = at(0., -33.);
        place(&mut w, 0, kind, n, at(0., 33.), density, 0.);
        w.set_running(0, run);
        send(&mut w, 0, goal);
        w.grid.rebuild(&w.soldiers);
        let mut seen = vec![false; n];
        let mut entered = false;
        for _ in 0..2600 {
            w.step();
            if let Some(c) = &w.units[0].crossing {
                assert_eq!(c.files, files, "kind {kind} gap {gap}");
                entered = true;
            } else if entered {
                assert!(seen.iter().all(|v| *v), "early reformation");
            }
            for (i, s) in w.soldiers[..n].iter().enumerate() {
                if s.p.z.abs() < 3. {
                    assert!(
                        (s.p.x + 120.).abs() + s.radius <= gap * 0.5 + 0.01,
                        "outside gap {kind}/{n}/{gap} {i} {:?}",
                        s.p
                    );
                    seen[i] = true;
                }
            }
            if arrived(&w, 0, goal) {
                break;
            }
        }
        assert!(
            entered && seen.iter().all(|v| *v) && arrived(&w, 0, goal),
            "stuck {kind}/{n}/{gap} {:?} crossed {} of {n}",
            w.units[0].position,
            seen.iter().filter(|v| **v).count()
        );
        assert_eq!(w.units[0].columns, 10);
        assert!(w.units[0].crossing.is_none());
        assert_eq!(w.units[0].density, density);
    }
    #[test]
    fn narrow_infantry() {
        transit(7, 20, 1, 5.5, 3, false);
    }
    #[test]
    fn narrow_single_file() {
        transit(7, 20, 1, 2., 1, false);
    }
    #[test]
    fn narrow_cavalry() {
        transit(1, 30, 1, 5., 2, true);
    }
    #[test]
    fn narrow_full_strength() {
        transit(0, 100, 1, 7., 4, true);
    }
    #[test]
    fn narrow_loose_archers() {
        transit(2, 30, 0, 6., 2, true);
    }
    #[test]
    fn narrow_close_pikes() {
        transit(6, 30, 2, 5., 3, false);
    }

    #[test]
    fn narrow_off_center_and_reverse() {
        for sign in [-1., 1.] {
            let mut w = gates(5.5);
            let start = at(2., 33. * sign);
            let goal = at(2., -33. * sign);
            place(&mut w, 0, 7, 24, start, 1, facing_to(start, goal));
            send(&mut w, 0, goal);
            w.grid.rebuild(&w.soldiers);
            let mut passed = [false; 24];
            for _ in 0..1800 {
                w.step();
                for (i, s) in w.soldiers[..24].iter().enumerate() {
                    if s.p.z.abs() < 2. {
                        assert!((s.p.x + 120.).abs() < 2.2);
                        passed[i] = true;
                    }
                }
                if arrived(&w, 0, goal) {
                    break;
                }
            }
            assert!(passed.iter().all(|v| *v) && arrived(&w, 0, goal));
        }
    }
    #[test]
    fn narrow_opposing_orders_share_one_passage() {
        let mut w = gates(4.);
        let goals = [at(0., -33.), at(0., 33.)];
        for i in 0..2 {
            place(
                &mut w,
                i,
                7,
                20,
                goals[1 - i],
                1,
                facing_to(goals[1 - i], goals[i]),
            );
            send(&mut w, i, goals[i]);
        }
        w.grid.rebuild(&w.soldiers);
        let mut used = [false; 2];
        for _ in 0..2500 {
            w.step();
            assert!(w.units[0].crossing.is_none() || w.units[1].crossing.is_none());
            for i in 0..2 {
                used[i] |= w.units[i].crossing.is_some();
            }
            if (0..2).all(|i| arrived(&w, i, goals[i])) {
                break;
            }
        }
        assert_eq!(used, [true, true]);
        for i in 0..2 {
            assert!(
                arrived(&w, i, goals[i]),
                "stuck {i} {:?}",
                w.units[i].position
            );
        }
    }
    #[test]
    fn narrow_refuse_undersized_and_unnecessary_gaps() {
        for gap in [1., 28.] {
            let mut w = gates(gap);
            place(&mut w, 0, 7, 20, at(0., 33.), 1, 0.);
            let goal = at(0., -33.);
            send(&mut w, 0, goal);
            let mut lateral = 0f32;
            for _ in 0..1600 {
                w.move_units();
                assert!(w.units[0].crossing.is_none());
                lateral = lateral.max((w.units[0].position.x + 120.).abs());
            }
            assert_eq!(lateral > 12., gap < 2.);
            assert!(w.units[0].position.dist(goal) < 0.6);
        }
    }
    #[test]
    fn narrow_new_orders_and_rout_cancel_transit() {
        for action in 0..3 {
            let mut w = gates(5.);
            place(&mut w, 0, 7, 20, at(0., 33.), 1, 0.);
            send(&mut w, 0, at(0., -33.));
            w.move_units();
            assert!(w.units[0].crossing.is_some());
            match action {
                0 => w.hold(0),
                1 => send(&mut w, 0, at(8., 40.)),
                _ => w.units[0].break_ranks(w.ticks),
            }
            assert!(w.units[0].crossing.is_none());
            assert_eq!(w.units[0].columns, 10);
        }
    }
    #[test]
    fn narrow_closing_gap_forces_a_new_route() {
        let mut w = gates(5.);
        place(&mut w, 0, 7, 20, at(0., 33.), 1, 0.);
        let goal = at(0., -33.);
        send(&mut w, 0, goal);
        w.move_units();
        assert!(w.units[0].crossing.is_some());
        place(&mut w, 4, 0, 4, at(0., 0.), 2, 0.);
        for _ in 0..1800 {
            w.move_units();
            assert!(w.units[0].crossing.is_none());
            let p = w.units[0].position;
            assert!(p.z.abs() > 3. || (p.x + 120.).abs() > 15.);
        }
        assert!(w.units[0].position.dist(goal) < 0.6);
    }
    #[test]
    fn narrow_snapshot_reports_width_and_restores_it() {
        let mut w = gates(5.5);
        place(&mut w, 0, 7, 21, at(0., 33.), 1, 0.);
        let goal = at(0., -33.);
        w.command(0, goal.x, goal.z, 0., 7);
        w.grid.rebuild(&w.soldiers);
        let mut frame = vec![0.; SNAPSHOT_FLOATS];
        w.step();
        w.snapshot(&mut frame);
        assert_eq!(frame[UNIT_OFFSET + 3], 3.);
        w.soldiers[3].hp = 0.;
        for _ in 0..1800 {
            w.step();
            if w.units[0].position.dist(goal) < 0.6 {
                break;
            }
        }
        w.snapshot(&mut frame);
        assert_eq!(frame[UNIT_OFFSET + 3], 7.);
        assert_eq!(w.units[0].alive, 20);
        assert!(w.units[0].position.dist(goal) < 0.6);
    }

    #[test]
    fn narrow_all_roster_widths_fit() {
        let mut w = gates(5.5);
        for k in 0..w.specs.len() {
            for density in 0..=2 {
                place(&mut w, 0, k, 20, at(0., 33.), 1, 0.);
                w.set_melee_mode(0, true);
                w.set_density(0, density);
                let u = &w.units[0];
                let s = w.specs[k];
                let c =
                    columns::Crossing::find(w.map, 0, u, s, at(0., -33.), &passage::barriers(&w))
                        .unwrap();
                let span = (c.files - 1) as f32 * spacing(u, s) + 2. * s.radius;
                assert!(span <= 5.5 && span + spacing(u, s) + 0.44 > 5.5);
            }
        }
    }
    #[test]
    fn narrow_angled_passage_and_ordered_final_facing() {
        let mut w = gates(5.5);
        let angle = 0.45f32;
        let axis = front(angle);
        let right = Point {
            x: -axis.z,
            z: axis.x,
        };
        let center = at(0., 0.);
        for i in [2, 3] {
            let offset = w.units[i].position.x + 120.;
            place(&mut w, i, 0, 50, center.add(right.mul(offset)), 2, angle);
        }
        let goal = center.add(axis.mul(32.));
        place(&mut w, 0, 7, 20, center.sub(axis.mul(32.)), 1, angle);
        w.command(0, goal.x, goal.z, 1.3, 10);
        w.grid.rebuild(&w.soldiers);
        let mut seen = [false; 20];
        for _ in 0..1800 {
            w.step();
            for (i, s) in w.soldiers[..20].iter().enumerate() {
                let d = s.p.sub(center);
                if d.dot(axis).abs() < 2. {
                    assert!(d.dot(right).abs() < 2.2);
                    seen[i] = true;
                }
            }
            if arrived(&w, 0, goal) && (w.units[0].angle - 1.3).abs() < 0.01 {
                break;
            }
        }
        assert!(seen.iter().all(|v| *v) && arrived(&w, 0, goal));
        assert!((w.units[0].angle - 1.3).abs() < 0.01);
    }
    #[test]
    fn narrow_two_successive_passages() {
        let mut w = gates(5.5);
        for i in [2, 3] {
            let x = w.units[i].position.x;
            place(&mut w, i, 0, 50, Point { x, z: 15. }, 2, 0.);
            place(&mut w, i + 2, 0, 50, Point { x, z: -15. }, 2, 0.);
        }
        let goal = at(0., -42.);
        place(&mut w, 0, 7, 20, at(0., 42.), 1, 0.);
        send(&mut w, 0, goal);
        w.grid.rebuild(&w.soldiers);
        let mut walls = vec![];
        for _ in 0..2000 {
            w.step();
            if let Some(c) = &w.units[0].crossing {
                if walls.last() != Some(&c.walls) {
                    walls.push(c.walls);
                }
            }
            if arrived(&w, 0, goal) {
                break;
            }
        }
        assert_eq!(walls, [[2, 3], [4, 5]]);
        assert!(arrived(&w, 0, goal));
    }
}

#[test]
fn hollow_square_positions_are_unique() {
    for n in 12..=100 {
        let mut slots = std::collections::HashSet::new();
        for i in 0..n {
            let p = contact::square_slot(i, n);
            assert!(p.length() > 0.);
            assert!(slots.insert(((2. * p.x) as i32, (2. * p.z) as i32)));
        }
    }
}
#[test]
fn square_needs_set_bayonets() {
    let mut w = field();
    deploy(&mut w, 0, 3, 40, 38.);
    let key = arsenal::weapon_id("flintlock-musket", 3, false).unwrap();
    let bayonet = arsenal::weapon_id("socket-bayonet", 3, true).unwrap();
    let s = w.specs[3];
    w.units[0].kit = arsenal::resolve(&w.specs, 3, [key, bayonet]);
    assert!(!contact::braced(&w.units[0], s));
    w.set_density(0, 2);
    let u = &mut w.units[0];
    assert!(!contact::braced(u, s));
    u.cohesion = 1.;
    u.morale = 65.;
    u.disruption = 0.;
    assert!(contact::braced(u, s));
    u.fatigue = 85.;
    assert!(!contact::braced(u, s));
    u.fatigue = 0.;
    u.morale = 37.;
    assert!(!contact::braced(u, s));
    u.morale = 65.;
    u.disruption = 0.3;
    assert!(!contact::braced(u, s));
    u.disruption = 0.;
    u.routed = true;
    assert!(!contact::braced(u, s));
    u.routed = false;
    u.route.push_back(Point::default());
    assert!(!contact::braced(u, s));
    u.route.clear();
    u.alive = 11;
    assert!(!contact::braced(u, s));
    u.alive = 40;
    u.kit = None;
    assert!(!contact::braced(u, s));
}

#[test]
fn square_assignments_shorten_paths_and_survive_losses() {
    let mut w = field();
    for n in [12, 24, 40, 80, 100] {
        deploy(&mut w, 0, 3, n, 38.);
        w.set_density(0, 2);
        let u = &w.units[0];
        let files: Vec<_> = (0..n).map(|i| u.square_file(i)).collect();
        let mut sorted = files.clone();
        sorted.sort_unstable();
        assert_eq!(sorted, (0..n).collect::<Vec<_>>());
        let cost = |i: usize, file: usize| {
            let d = w.soldiers[i].p.sub(slot(u, w.specs[3], file));
            d.dot(d)
        };
        let before: f32 = (0..n).map(|i| cost(i, i)).sum();
        let after: f32 = (0..n).map(|i| cost(i, files[i])).sum();
        assert!(after < before);
        w.soldiers[0].hp = 0.;
        w.units[0].alive -= 1;
        w.update_cohesion();
        for i in 1..n {
            assert_eq!(w.units[0].square_file(i), files[i]);
        }
    }
}

#[test]
fn trees_slow_riders_and_cancel_dense_forest_charge() {
    for (kind, speed, density) in [(0, 0.35, 1.), (1, 0.55, 0.5)] {
        let patch = terrain::patches(0).find(|p| p.kind == kind).unwrap();
        let p = Point {
            x: patch.x,
            z: patch.z,
        };
        assert_eq!(terrain::trees(0, p), density);
        assert_eq!(tactics::travel_speed(0, p, true), speed);
        assert!(tactics::travel_speed(0, p, false) > speed);
        let mut w = field();
        deploy(&mut w, 0, 1, 24, p.z);
        w.units[0].position = p;
        w.units[0].charge = 2.;
        w.units[0].runup = 10.;
        w.units[0].running = true;
        w.move_units();
        assert_eq!(w.units[0].charge == 0., kind == 0);
        if kind == 0 {
            assert_eq!(w.units[0].runup, 0.);
        }
    }
}

fn armed_square(n: usize, angle: f32) -> World {
    let mut w = field();
    w.map = usize::MAX;
    deploy(&mut w, 0, 3, n, 0.);
    let keys = [
        arsenal::weapon_id("flintlock-musket", 3, false).unwrap(),
        arsenal::weapon_id("socket-bayonet", 3, true).unwrap(),
    ];
    let u = &mut w.units[0];
    u.kit = arsenal::resolve(&w.specs, 3, keys);
    u.position = Point::default();
    u.angle = angle;
    u.facing = angle;
    u.reload = 0.;
    u.morale = 70.;
    u.fire = true;
    w.set_density(0, 2);
    w.units[0].cohesion = 1.;
    w.units[0].target = Some(PER_SIDE);
    for i in 0..n {
        let u = &w.units[0];
        w.soldiers[i].p = slot(u, w.specs[3], u.square_file(i));
        w.soldiers[i].cooldown = 0.;
    }
    for face in 0..4 {
        let j = PER_SIDE + face;
        deploy(&mut w, j, 0, 1, 0.);
        let dest = front(angle - face as f32 * std::f32::consts::FRAC_PI_2).mul(32.);
        w.units[j].enemy_visible = true;
        w.units[j].position = dest;
        w.soldiers[j * PER_UNIT].p = dest;
    }
    w.grid.rebuild(&w.soldiers);
    w
}
#[test]
fn outward_volley_keeps_perimeter_braced() {
    for n in [12, 25, 40, 80, 100] {
        for angle in [0., 1.1, 3.8] {
            let mut w = armed_square(n, angle);
            let ammo = w.units[0].ammo;
            assert_eq!(
                (0..n).filter(|&i| w.units[0].perimeter(i)).count(),
                4 * (n.div_ceil(8) + 1)
            );
            w.shoot();
            assert_eq!(w.projectiles.len(), n);
            assert_eq!(w.units[0].ammo, ammo - 1);
            assert_eq!(w.contact_status(0) & 1, 1);
            for face in 0..4 {
                assert!(w
                    .projectiles
                    .iter()
                    .any(|p| w.units[0].sector(p.velocity) == face));
            }
            for p in &w.projectiles {
                assert!(p.p.dot(p.velocity) > 0.);
            }
        }
    }
}
#[test]
fn bayonet_contact_leaves_other_faces_free_to_reload_and_fire() {
    let mut w = armed_square(40, 0.);
    let close = Point { x: 0., z: -4. };
    w.units[PER_SIDE].position = close;
    w.soldiers[PER_SIDE * PER_UNIT].p = close;
    w.grid.rebuild(&w.soldiers);
    w.melee();
    assert!(w.soldiers[..40].iter().any(|s| s.cooldown > 0.));
    w.shoot();
    assert_eq!(w.units[0].shots, 1);
    assert!(w.projectiles.len() > 10);
    assert!(w
        .projectiles
        .iter()
        .all(|p| w.units[0].sector(p.velocity) != 0));
    for _ in 0..600 {
        w.ticks += 1;
        w.shoot();
        if w.units[0].shots >= 2 {
            break;
        }
    }
    assert_eq!(w.units[0].shots, 2);
    assert_eq!(w.contact_status(0) & 1, 1);
    assert!(!w.units[0].gun_fire.is_empty());
    let ammo = w.units[0].ammo;
    let reload = w.units[0].reload;
    w.set_melee_mode(0, true);
    assert!(w.units[0].gun_fire.is_empty());
    assert_eq!(w.active_spec(0).weapon, Weapon::Spear);
    assert_eq!(w.active_spec(0).range, 0.);
    assert_eq!(w.units[0].reload, reload);
    w.set_melee_mode(0, false);
    assert!(w.units[0].square() && w.active_spec(0).range > 0.);
    assert_eq!(w.units[0].ammo, ammo);
    assert_eq!(w.units[0].reload, reload);
    assert_eq!(w.contact_status(0) & 1, 1);
}
#[test]
fn square_obeys_fire_orders_and_visibility() {
    let mut w = armed_square(40, 0.);
    w.units[PER_SIDE + 1].enemy_visible = false;
    w.units[PER_SIDE + 2].routed = true;
    w.units[PER_SIDE + 3].withdrawn = true;
    w.shoot();
    assert_eq!(w.projectiles.len(), 10);
    w.fire_at_will(0, false);
    w.units[0].reload = 0.;
    w.shoot();
    assert_eq!(w.units[0].shots, 1);
    let mut w = armed_square(40, 0.);
    w.units[0].fire = false;
    w.shoot();
    assert_eq!(w.projectiles.len(), 10);
}
