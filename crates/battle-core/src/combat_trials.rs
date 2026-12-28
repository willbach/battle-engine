use super::*;
use std::f32::consts::PI;

fn battle(a: usize, b: usize, n: usize, distance: f32, rear: bool, seed: u32) -> World {
    let mut w = World::new();
    for s in &mut w.soldiers {
        s.hp = 0.;
    }
    for u in &mut w.units {
        u.alive = 0;
        u.withdrawn = true;
    }
    for (id, k, z, angle) in [
        (0, a, distance / 2., 0.),
        (PER_SIDE, b, -distance / 2., if rear { 0. } else { PI }),
    ] {
        w.units[id].withdrawn = false;
        w.units[id].position = Point { x: -120., z };
        w.units[id].angle = angle;
        w.units[id].facing = angle;
        assert!(w.configure_size(id, k, n));
        w.units[id].reload = 0.;
        w.units[id].running = false;
        for i in 0..n {
            w.soldiers[id * PER_UNIT + i].cooldown = (i % 11) as f32 * 0.04;
        }
    }
    w.leaders = [0, PER_SIDE];
    w.grid.rebuild(&w.soldiers);
    w.set_seed(seed);
    w.begin(false);
    w.set_running(0, true);
    w.attack(0, PER_SIDE);
    w.hold(PER_SIDE);
    w
}

#[test]
#[ignore = "run in release mode for repeated combat trials"]
fn matchups() {
    for (name, a, b, rear, tired) in [
        ("swords mirror", 7, 7, false, false),
        ("tired swords", 7, 7, false, true),
        ("cavalry vs spears", 1, 0, false, false),
        ("cavalry behind spears", 1, 0, true, false),
        ("cavalry vs bows", 1, 2, false, false),
        ("swords vs bows", 7, 2, false, false),
        ("swords vs pikes", 7, 6, false, false),
        ("axes vs swords", 8, 7, false, false),
        ("swords vs close pikes", 7, 6, false, false),
        ("cavalry vs close pikes", 1, 6, false, false),
        ("swords behind close pikes", 7, 6, true, false),
        ("swords vs distant bows", 7, 2, false, false),
        ("militia vs swords", 18, 7, false, false),
        ("elite vs swords", 29, 7, false, false),
    ] {
        let mut wins = [0; 3];
        let mut losses = [0; 2];
        let mut time = 0;
        for seed in 1..=24 {
            let mut w = battle(
                a,
                b,
                20,
                if name.contains("distant") { 112. } else { 36. },
                rear,
                seed * 73939,
            );
            if name.contains("close") {
                w.set_density(PER_SIDE, 2);
                w.units[PER_SIDE].cohesion = 1.;
                for i in 0..20 {
                    w.soldiers[PER_SIDE * PER_UNIT + i].p = slot(&w.units[PER_SIDE], w.specs[b], i);
                }
                w.grid.rebuild(&w.soldiers);
            }
            if tired {
                w.units[0].fatigue = 85.;
            }
            for _ in 0..1800 {
                w.step();
                if w.phase == 2 {
                    break;
                }
            }
            wins[if w.phase == 2 { w.winner as usize } else { 2 }] += 1;
            losses[0] += 20 - w.units[0].alive;
            losses[1] += 20 - w.units[PER_SIDE].alive;
            time += w.ticks;
        }
        assert!(wins[2] <= 2, "too many unresolved battles in {name}");
        match name {
            "cavalry vs spears"
            | "swords vs close pikes"
            | "cavalry vs close pikes"
            | "tired swords"
            | "militia vs swords" => assert!(wins[1] > wins[0], "{name}"),
            "cavalry behind spears"
            | "swords behind close pikes"
            | "elite vs swords"
            | "cavalry vs bows" => assert!(wins[0] > wins[1], "{name}"),
            _ => {}
        }
        println!(
            "{name}: {wins:?} losses {losses:?} mean duration {:.1}s",
            time as f32 / 720.
        );
    }
}

#[test]
fn brace_requires_cohesion_resolve_and_rest() {
    let mut w = battle(1, 0, 10, 35., false, 1);
    let id = PER_SIDE;
    assert_eq!(w.contact_status(id), 1);
    for condition in 0..6 {
        let saved = w.units[id].clone();
        let u = &mut w.units[id];
        match condition {
            0 => u.cohesion = 0.69,
            1 => u.disruption = 0.25,
            2 => u.fatigue = 85.,
            3 => u.morale = 37.,
            4 => u.routed = true,
            _ => u.hold = false,
        }
        assert_eq!(w.contact_status(id), 0);
        w.units[id] = saved;
    }
    w.command(id, -120., -30., 0., 10);
    assert_eq!(w.contact_status(id), 0);
}

#[test]
fn set_pike_checks_only_the_forward_approach() {
    let w = battle(7, 6, 10, 35., false, 1);
    let u = &w.units[PER_SIDE];
    let factor = |x, z| contact::advance_factor(u, w.specs[6], Point { x, z }, 1.8);
    assert!(factor(0., 4.) < 0.2);
    for (x, z) in [(0., 1.5), (0., 5.3), (0., -4.), (4., 0.)] {
        assert_eq!(factor(x, z), 1.);
    }
}

#[test]
fn holding_preserves_exposed_rear_but_attack_turns() {
    let mut w = battle(1, 0, 10, 18., true, 1);
    w.ticks = 1;
    w.orders();
    assert_eq!(w.units[PER_SIDE].facing, 0.);
    w.attack(PER_SIDE, 0);
    w.orders();
    assert!((w.units[PER_SIDE].facing.abs() - PI).abs() < 0.01);
}

#[test]
fn charge_requires_a_forward_run_and_hold_cancels_it() {
    for k in [1, 2, 10] {
        let mut w = battle(k, 7, 10, 12., false, 1);
        w.ticks = 1;
        w.orders();
        assert_eq!(w.contact_status(0) & 2, 0);
        w.units[0].runup = 10.;
        w.units[0].angle = PI;
        w.orders();
        assert_eq!(w.contact_status(0) & 2, 0);
        w.units[0].angle = 0.;
        w.orders();
        assert_eq!(w.contact_status(0) & 2, if k == 1 { 2 } else { 0 });
        w.hold(0);
        assert_eq!(w.contact_status(0) & 2, 0);
    }
}

#[test]
fn guard_wears_down_locally_and_recovers_more_slowly_when_tired() {
    let mut w = battle(9, 7, 2, 1.3, false, 7);
    let j = PER_SIDE * PER_UNIT;
    w.soldiers[0].hp = 0.;
    w.grid.rebuild(&w.soldiers);
    let intact = w.soldiers[j].guard(&w.units[PER_SIDE]);
    for _ in 0..60 {
        w.soldiers[1].cooldown = 0.;
        w.melee();
        if w.soldiers[j].strain >= 0.5 {
            break;
        }
    }
    assert!(w.soldiers[j].guard(&w.units[PER_SIDE]) < intact);
    assert_eq!(w.soldiers[j + 1].strain, 0.);
    assert_eq!(w.contact_status(PER_SIDE) >> 8, 1);
    let mut tired = w.soldiers[j];
    for _ in 0..60 {
        tired.recover_guard(90.);
        w.soldiers[j].recover_guard(0.);
    }
    assert!(tired.strain > w.soldiers[j].strain);
    for _ in 0..240 {
        w.soldiers[j].recover_guard(0.);
    }
    assert_eq!(w.soldiers[j].strain, 0.);
    w.units[PER_SIDE].routed = true;
    assert_eq!(w.soldiers[j].guard(&w.units[PER_SIDE]), 0.);
}

#[test]
fn simultaneous_lethal_hits_allow_both_units_to_fall() {
    let mut w = battle(9, 9, 1, 1.4, false, 37);
    let j = PER_SIDE * PER_UNIT;
    for _ in 0..100 {
        w.soldiers[0].cooldown = 0.;
        w.soldiers[j].cooldown = 0.;
        w.melee();
        if w.damage[0] > 0. && w.damage[j] > 0. {
            break;
        }
    }
    w.soldiers[0].hp = 1.;
    w.soldiers[j].hp = 1.;
    w.apply_damage();
    w.outcome();
    assert_eq!(w.phase, 2);
    assert_eq!(w.winner, 2);
    for i in [0, PER_SIDE] {
        assert_eq!(w.units[i].alive, 0);
        assert_eq!(w.units[i].kills, 1);
    }
}

#[test]
fn a_set_pike_hit_pushes_and_checks_the_approach() {
    let mut w = battle(7, 6, 1, 3., false, 8);
    let initial = w.soldiers[0].p;
    for _ in 0..50 {
        w.soldiers[PER_SIDE * PER_UNIT].cooldown = 0.;
        w.melee();
        if w.damage[0] > 0. {
            break;
        }
    }
    assert!(w.soldiers[0].checked > 0.);
    assert!(w.soldiers[0].p.z > initial.z);
    assert!(w.soldiers[0].p.dist(initial) <= 0.801);
}

// Move the paired formations onto the southern edge of the thick forest.
// The target stands outside cover and holds its original facing.
fn forest_pair(kind: usize, angle: f32, distance: f32) -> World {
    let mut w = battle(kind, 7, 20, distance, true, 44);
    for id in [0, PER_SIDE] {
        let u = &mut w.units[id];
        u.angle = if id == 0 { 0. } else { angle };
        u.facing = u.angle;
        u.position = Point {
            x: -85.,
            z: if id == 0 { -28. } else { -28. - distance },
        };
        u.goal = u.position;
        for i in 0..20 {
            w.soldiers[id * PER_UNIT + i].p = slot(u, w.specs[u.kind], i);
        }
    }
    w.grid.rebuild(&w.soldiers);
    w.ambush(0);
    w.hold(PER_SIDE);
    for _ in 0..90 {
        w.step();
    }
    assert!(w.units[0].prepared(), "{:?}", w.units[0]);
    assert!(w.projectiles.is_empty());
    assert_eq!(w.contact_status(0) & 4, 4);
    w
}

#[test]
fn ambush_volley_uses_victim_facing_and_breaks_weak_rear() {
    for (angle, loss) in [(PI, 18.), (PI / 2., 30.), (0., 42.)] {
        let mut w = forest_pair(2, angle, 48.);
        w.units[PER_SIDE].morale = 62.;
        w.attack(0, PER_SIDE);
        w.step();
        assert!(!w.projectiles.is_empty());
        assert_eq!(w.units[PER_SIDE].morale, 62. - loss);
        assert!(w.units[0].enemy_visible);
        assert!(!w.units[0].ambush);
        assert_eq!(w.units[0].ambush_cooldown, 30.);
        w.morale();
        assert_eq!(w.units[PER_SIDE].routed, angle == 0.);
    }
}

#[test]
fn ambush_charge_can_reach_contact_after_detection() {
    let mut w = forest_pair(7, 0., 24.);
    w.set_running(0, true);
    w.attack(0, PER_SIDE);
    for _ in 0..180 {
        w.step();
        if w.units[PER_SIDE].ambushed > 0. {
            break;
        }
    }
    assert_eq!(
        w.units[PER_SIDE].ambush_loss, 42.,
        "attacker {:?}, defender {:?}",
        w.units[0], w.units[PER_SIDE]
    );
}

#[test]
fn ambush_expires_on_delay_and_cancellation_restores_fire() {
    let mut w = forest_pair(7, PI, 24.);
    w.attack(0, PER_SIDE);
    w.units[0].motion = true;
    w.update_concealment();
    assert!(w.units[0].rush.is_some());
    w.ticks += 150;
    w.trigger_ambush(0, PER_SIDE, true);
    assert_eq!(w.units[PER_SIDE].ambushed, 0.);
    let mut w = forest_pair(2, 0., 48.);
    w.hold(0);
    assert!(!w.units[0].ambush && w.units[0].fire);
    w.reveal_unit(0);
    w.attack(0, PER_SIDE);
    w.step();
    assert!(!w.projectiles.is_empty());
    assert_eq!(w.units[PER_SIDE].ambushed, 0.);
}

#[test]
fn ambush_simultaneous_attacks_use_strongest_once_in_either_order() {
    for order in [[0, 1], [1, 0]] {
        let mut w = World::new();
        w.units[PER_SIDE].position = Point::default();
        w.units[PER_SIDE].angle = 0.;
        w.units[PER_SIDE].morale = 80.;
        for id in order {
            let a = &mut w.units[id];
            a.position = Point {
                x: 0.,
                z: if id == 0 { -20. } else { 20. },
            };
            a.concealed = true;
            a.enemy_visible = false;
            a.ambush_ready = 90;
            w.trigger_ambush(id, PER_SIDE, false);
            w.trigger_ambush(id, PER_SIDE, false);
        }
        assert_eq!(w.units[PER_SIDE].morale, 38.);
    }
}

fn passing_column(cover: Point, start: Point, end: Point, kind: usize) -> World {
    let mut w = battle(kind, 7, 20, 90., false, 123);
    w.leaders[0] = 1;
    w.player_ai = true;
    for (id, p, angle) in [
        (0, cover, facing_to(cover, start)),
        (PER_SIDE, start, facing_to(start, end)),
    ] {
        let u = &mut w.units[id];
        u.position = p;
        u.angle = angle;
        u.facing = angle;
        u.goal = p;
        for i in 0..20 {
            w.soldiers[id * PER_UNIT + i].p = slot(u, w.specs[u.kind], i);
        }
        w.hold(id);
    }
    w.grid.rebuild(&w.soldiers);
    w.command(PER_SIDE, end.x, end.z, facing_to(start, end), 10);
    w.set_running(PER_SIDE, false);
    w
}

#[test]
fn ai_archers_move_to_cover_wait_and_hit_the_rear() {
    for (x, z, grass, must_move) in [
        (-85., -20., false, false),
        (-85., 6., false, true),
        (-75., -115., true, false),
        (-75., -140., true, true),
    ] {
        let start = if grass {
            Point { x: -138., z: -75. }
        } else {
            Point { x: -125., z: -90. }
        };
        let end = if grass {
            Point { x: -15., z: -75. }
        } else {
            Point { x: -125., z: 45. }
        };
        let mut w = passing_column(Point { x, z }, start, end, 2);
        let mut staged = false;
        let mut waited = false;
        for _ in 0..1100 {
            w.step();
            let u = &w.units[0];
            staged |= u.role == 6;
            if u.role == 7 && u.prepared() {
                waited = true;
                assert_eq!(u.terrain, if grass { 3 } else { 0 });
                assert!(!u.fire && u.shots == 0 && !u.enemy_visible);
            }
            if u.shots > 0 {
                break;
            }
        }
        assert_eq!(staged, must_move);
        assert!(waited);
        assert_eq!(w.units[PER_SIDE].ambush_loss, 42.);
        assert!(w.units[0].enemy_visible && w.units[0].trap.is_none());
    }
}

#[test]
fn ai_melee_releases_on_the_flank_and_commits_through_contact() {
    let mut w = passing_column(
        Point { x: -85., z: -20. },
        Point { x: -114., z: -90. },
        Point { x: -114., z: 45. },
        7,
    );
    let mut spring = false;
    for _ in 0..800 {
        w.step();
        if !spring && w.units[0].role == 8 {
            let enemy = &w.units[PER_SIDE];
            let angle = front(enemy.angle).dot(w.units[0].position.sub(enemy.position).norm());
            assert!((-0.3..0.45).contains(&angle));
            spring = true;
        }
        if w.units[PER_SIDE].ambushed > 0. {
            break;
        }
    }
    assert!(spring);
    // A defender can turn to face the rush before the first blow.
    assert!(w.units[PER_SIDE].ambush_loss >= 18.);
}

#[test]
fn ai_ambush_requires_a_visible_column_and_respects_manual_control() {
    for case in 0..5 {
        let mut w = passing_column(
            Point { x: -85., z: -20. },
            Point { x: -125., z: -90. },
            Point { x: -125., z: 45. },
            2,
        );
        w.ticks = 1;
        w.update_concealment();
        match case {
            0 => w.units[PER_SIDE].enemy_visible = false,
            1 => w.units[0].control.manual = true,
            2 => w.units[0].fatigue = 90.,
            3 => w.leaders[0] = 0,
            _ => w.units[0].ambush_cooldown = 10.,
        }
        w.update_ambush_ai();
        assert!(w.units[0].trap.is_none());
    }
}

#[test]
fn ai_ambush_releases_hold_fire_if_enemy_disappears_or_stops() {
    for lost in [false, true] {
        let mut w = passing_column(
            Point { x: -85., z: -20. },
            Point { x: -125., z: -90. },
            Point { x: -125., z: 45. },
            2,
        );
        w.step();
        assert!(w.units[0].ambush);
        if lost {
            w.units[PER_SIDE].enemy_visible = false;
        }
        for _ in 0..12 {
            w.ticks += 15;
            w.update_ambush_ai();
        }
        assert!(w.units[0].trap.is_none() && w.units[0].fire);
    }
}

#[test]
fn ai_ambush_switches_only_to_visible_exposed_targets() {
    let mut w = passing_column(
        Point { x: -85., z: -20. },
        Point { x: -125., z: -90. },
        Point { x: -125., z: 45. },
        2,
    );
    for _ in 0..91 {
        w.step();
    }
    assert!(w.units[0].prepared());
    let alternate = PER_SIDE + 1;
    let u = &mut w.units[alternate];
    u.alive = 20;
    u.withdrawn = false;
    u.position = Point { x: -125., z: 5. };
    u.angle = PI;
    u.enemy_visible = false;
    w.ticks += 15;
    w.update_ambush_ai();
    assert_eq!(w.units[0].target, None);
    w.units[alternate].enemy_visible = true;
    w.ticks += 15;
    w.update_ambush_ai();
    assert_eq!(w.units[0].target, Some(alternate));
    assert!(w.units[0].fire);
}

#[test]
fn ai_ambush_drops_when_scouts_spot_it_before_release() {
    let mut w = passing_column(
        Point { x: -85., z: -20. },
        Point { x: -125., z: -90. },
        Point { x: -125., z: 45. },
        2,
    );
    for _ in 0..91 {
        w.step();
    }
    assert!(w.units[0].prepared());
    w.soldiers[PER_SIDE * PER_UNIT].p = Point { x: -85., z: -14. };
    w.grid.rebuild(&w.soldiers);
    w.update_concealment();
    assert!(w.units[0].enemy_visible);
    w.ticks += 15;
    w.update_ambush_ai();
    assert!(w.units[0].trap.is_none());
    assert!(!w.units[0].ambush && w.units[0].fire);
}

#[test]
fn slope_changes_contact_frequency_without_stacking_charge_damage() {
    // Matched attacks on either side of Ridge Passage and a flat control.
    // Count contact before shield rolls. Reset both soldiers between swings.
    for charging in [false, true] {
        let mut rates = Vec::new();
        let mut damage = None;
        for (map, z) in [(5, 18.5), (5, 4.), (usize::MAX, 0.), (5, -3.), (5, -17.)] {
            let mut w = battle(7, 7, 5, 1.5, false, 1);
            w.map = map;
            let j = PER_SIDE * PER_UNIT;
            for (i, s) in w.soldiers.iter_mut().enumerate() {
                if i != 0 && i != j {
                    s.hp = 0.;
                }
            }
            w.soldiers[0].p = Point { x: 55., z };
            w.soldiers[j].p = Point { x: 55., z: z - 1.5 };
            w.soldiers[j].cooldown = 10.;
            w.units[0].charge = if charging { 1. } else { 0. };
            w.units[0].charge_epoch = 1;
            w.refresh_counts();
            let a = w.soldiers[0];
            let b = w.soldiers[j];
            let angle = ((w.elevation(a.p) - w.elevation(b.p)) / 1.5)
                .atan()
                .to_degrees();
            let mut hits = 0;
            for i in 0..1024 {
                w.soldiers[0] = a;
                w.soldiers[j] = b;
                w.grid.rebuild(&w.soldiers);
                w.units[0].fatigue = 0.;
                w.units[PER_SIDE].disruption = 0.;
                w.rng = 1 + i * 16;
                w.melee();
                hits += usize::from(w.soldiers[j].strain > 0.);
                if w.damage[j] > 0. {
                    assert_eq!(*damage.get_or_insert(w.damage[j]), w.damage[j]);
                }
            }
            println!("charge={charging} downhill={angle:.1} hits={hits}/1024");
            rates.push(hits as f32 / 1024.);
        }
        assert!(damage.is_some());
        assert!(rates.windows(2).all(|pair| pair[0] < pair[1]), "{rates:?}");
        assert!((rates[0] / rates[2] - 0.98).abs() < 0.005);
        assert!((rates[4] / rates[2] - 1.03).abs() < 0.005);
    }
}
