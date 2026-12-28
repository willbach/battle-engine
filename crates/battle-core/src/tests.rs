use super::*;
#[test]
fn all_types_have_distinct_roles() {
    let w = World::new();
    assert_eq!(w.specs.len(), 33);
    assert!(w.specs[1].speed > w.specs[0].speed);
    assert!(w.specs[2].range > w.specs[3].range);
    assert!(w.specs[4].flight_speed > w.specs[5].flight_speed);
    assert!(w.specs[5].gravity > w.specs[4].gravity);
}
#[test]
fn movement_and_hold() {
    let mut w = World::new();
    w.command(0, -95., 25., 1., 12);
    for _ in 0..1600 {
        w.step()
    }
    assert!(w.units[0].position.dist(Point { x: -95., z: 25. }) < 1.);
    w.hold(0);
    let p = w.units[0].position;
    for _ in 0..10 {
        w.step()
    }
    assert_eq!(p.dist(w.units[0].position), 0.);
}
#[test]
fn invalid_commands_do_not_corrupt_world() {
    let mut w = World::new();
    w.command(0, f32::NAN, 0., 0., 10);
    w.attack(500, 1);
    assert!(!w.configure(0, w.specs.len()));
    w.step();
    assert!(w.soldiers.iter().all(|s| s.p.x.is_finite()));
}
#[test]
fn configuration_locks_at_battle_start() {
    let mut w = World::new();
    assert!(w.configure(0, 1));
    assert_eq!(w.units[0].alive, 60);
    w.begin(false);
    assert!(!w.configure(0, 3));
}
#[test]
fn separation_resolves_coincident_soldiers() {
    let mut w = World::new();
    for s in &mut w.soldiers {
        s.hp = 0.;
    }
    for i in 0..2 {
        w.soldiers[i].hp = 100.;
        w.soldiers[i].p = Point { x: -110., z: 0. };
    }
    for _ in 0..8 {
        w.separate()
    }
    assert!(w.soldiers[0].p.dist(w.soldiers[1].p) >= 1.15);
}
#[test]
fn routes_avoid_rocks() {
    let path = navigation::route(Point { x: -100., z: 0. }, Point { x: 100., z: 0. });
    assert!(!path.is_empty());
    assert!(path.iter().all(|p| !navigation::blocked(*p)));
}
fn duel(a: usize, b: usize, distance: f32) -> World {
    let mut w = World::new();
    for s in &mut w.soldiers {
        s.hp = 0.;
    }
    for id in [0, 10] {
        let kind = if id == 0 { a } else { b };
        w.units[id].position = Point {
            x: -110.,
            z: if id == 0 {
                distance / 2.
            } else {
                -distance / 2.
            },
        };
        w.configure(id, kind);
        w.units[id].reload = 0.;
    }
    w.refresh_counts();
    w.begin(false);
    w.attack(0, 10);
    w.attack(10, 0);
    w
}
#[test]
fn melee_causes_casualties() {
    let mut w = duel(0, 0, 18.);
    for _ in 0..600 {
        w.step()
    }
    assert!(w.units[0].alive < 100);
    assert!(w.units[10].alive < 100);
}
#[test]
fn ranged_ammo_reload_and_projectiles() {
    let mut w = duel(2, 0, 70.);
    w.hold(10);
    for _ in 0..240 {
        w.step()
    }
    assert!(w.fired[2] > 0);
    assert!(w.units[0].ammo < 28);
    assert!(w.impacts > 0);
    assert!(w.units[10].alive < 100);
}
#[test]
fn low_shots_blocked_by_rock_high_shots_clear() {
    let w = World::new();
    let a = Point { x: -78., z: 0. };
    let b = Point { x: -18., z: 0. };
    assert!(!w.clear_shot(0, a, b, w.specs[3]));
    assert!(w.clear_shot(0, a, b, w.specs[5]));
}
#[test]
fn routing_removes_orders_and_ends_battle() {
    let mut w = duel(0, 0, 80.);
    w.units[10].morale = 0.;
    w.units[10].shock = 55.;
    w.morale();
    assert!(w.units[10].routed);
    w.attack(10, 0);
    assert!(w.units[10].target.is_none());
    w.outcome();
    assert_eq!(w.phase, 2);
    assert_eq!(w.winner, 0);
}
#[test]
fn repeated_battles_match() {
    let (mut a, mut b) = (duel(3, 1, 65.), duel(3, 1, 65.));
    for _ in 0..200 {
        a.step();
        b.step()
    }
    let (mut x, mut y) = (vec![0.; SNAPSHOT_FLOATS], vec![0.; SNAPSHOT_FLOATS]);
    a.snapshot(&mut x);
    b.snapshot(&mut y);
    assert_eq!(x, y);
}
#[test]
fn cavalry_charge_is_reduced_by_frontal_spear_brace() {
    fn trial(brace: bool) -> f32 {
        let mut w = duel(1, 0, 1.);
        for s in &mut w.soldiers {
            s.hp = 0.;
        }
        w.soldiers[0].hp = 150.;
        w.soldiers[0].p = Point { x: -110., z: 1. };
        w.soldiers[1000].hp = 100.;
        w.soldiers[1000].p = Point { x: -110., z: 0. };
        w.units[10].hold = brace;
        w.units[10].route.clear();
        w.units[0].charge = 2.;
        w.units[0].charge_epoch = 1;
        w.grid.rebuild(&w.soldiers);
        let mut total = 0.;
        for _ in 0..60 {
            w.soldiers[0].cooldown = 0.;
            w.soldiers[0].charge_epoch = 0;
            w.soldiers[1000].p = Point { x: -110., z: 0. };
            w.units[10].disruption = 0.;
            w.grid.rebuild(&w.soldiers);
            w.melee();
            total += w.damage[1000];
        }
        total
    }
    assert!(trial(true) < trial(false) * 0.65);
}
#[test]
fn ammunition_and_reload_prevent_unlimited_fire() {
    let mut w = duel(3, 0, 65.);
    w.units[0].ammo = 1;
    w.units[0].hold = true;
    w.units[0].route.clear();
    w.units[10].hold = true;
    w.units[10].route.clear();
    for _ in 0..400 {
        w.step()
    }
    assert_eq!(w.units[0].ammo, 0);
    assert_eq!(w.units[0].shots, 1);
}
#[test]
fn cannon_and_catapult_use_different_ballistic_arcs() {
    let mut low = duel(4, 0, 80.);
    let mut high = duel(5, 0, 80.);
    for w in [&mut low, &mut high] {
        w.units[0].hold = true;
        w.units[0].route.clear();
        w.shoot();
        assert!(!w.projectiles.is_empty());
    }
    let a = &low.projectiles[0];
    let b = &high.projectiles[0];
    assert!(b.life > a.life * 2.);
    assert!(b.vy > a.vy);
    assert!(b.blast > a.blast);
}
#[test]
fn projectile_can_hit_friendly_troops() {
    let mut w = World::new();
    for s in &mut w.soldiers {
        s.hp = 0.;
    }
    let at = Point { x: -110., z: 4. };
    w.soldiers[100].hp = 100.;
    w.soldiers[100].p = at;
    w.grid.rebuild(&w.soldiers);
    w.projectiles.push(Projectile {
        distance: 0.,
        p: Point { x: -110., z: 0. },
        y: terrain_height(at) + 1.,
        velocity: Point { x: 0., z: 240. },
        vy: 0.,
        gravity: 0.,
        age: 0.,
        life: 1.,
        kind: 3,
        source: 0,
        damage: 120.,
        penetration: 1.,
        blast: 0.,
        shock: 3.,
    });
    w.fly();
    w.apply_damage();
    assert_eq!(w.soldiers[100].hp, 0.);
}
#[test]
fn empty_armies_draw_and_result_stops_simulation() {
    let mut w = World::new();
    for s in &mut w.soldiers {
        s.hp = 0.;
    }
    w.begin(false);
    w.step();
    assert_eq!(w.winner, 2);
    let tick = w.ticks;
    w.step();
    assert_eq!(w.ticks, tick);
}
#[test]
fn rally_has_range_safety_and_cooldown() {
    let mut w = World::new();
    w.begin(false);
    w.units[1].position = w.units[0].position.add(Point { x: 10., z: 0. });
    w.units[1].routed = true;
    w.units[1].morale = 10.;
    assert!(w.rally(0));
    assert!(!w.units[1].routed);
    assert!(!w.rally(0));
}
#[test]
fn route_can_exit_inflated_obstacle_clearance() {
    let path = navigation::route(Point { x: 0., z: 70. }, Point { x: 0., z: -60. });
    assert!(!path.is_empty());
    assert!(path.iter().all(|p| !navigation::blocked(*p)));
}
#[test]
fn depleted_melee_units_close_the_last_gap() {
    let mut w = duel(0, 0, 13.);
    for s in &mut w.soldiers {
        s.hp = 0.;
    }
    for id in [0, 1000] {
        w.soldiers[id].hp = 100.;
        w.soldiers[id].p = w.units[id / 100].position;
    }
    w.refresh_counts();
    w.specs[0].count = 1;
    w.grid.rebuild(&w.soldiers);
    for _ in 0..900 {
        w.step();
        if w.phase == 2 {
            break;
        }
    }
    assert_eq!(w.phase, 2);
}
#[test]
fn turning_off_fire_at_will_clears_automatic_target() {
    let mut w = duel(2, 0, 70.);
    w.fire_at_will(0, false);
    w.orders();
    assert!(w.units[0].target.is_none());
    w.shoot();
    assert_eq!(w.fired[2], 0);
}
#[test]
fn moving_soldiers_do_not_pass_through_each_other() {
    let mut w = World::new();
    for s in &mut w.soldiers {
        s.hp = 0.;
    }
    for (id, x) in [(0, -120.), (1, -100.)] {
        w.units[id].position = Point { x, z: -40. };
        w.units[id].goal = Point {
            x: if id == 0 { -100. } else { -120. },
            z: -40.,
        };
        w.units[id].route = VecDeque::from([w.units[id].goal]);
        w.soldiers[id * 100].p = w.units[id].position;
        w.soldiers[id * 100].hp = 100.;
    }
    w.refresh_counts();
    w.grid.rebuild(&w.soldiers);
    let mut minimum: f32 = 100.;
    for _ in 0..180 {
        w.step();
        minimum = minimum.min(w.soldiers[0].p.dist(w.soldiers[100].p));
    }
    assert!(minimum > 1.1, "minimum separation was {minimum}");
    assert!(w.units[0].position.x > -112.);
}

#[test]
fn stamina_capacity_controls_exhaustion_and_rest() {
    let mut normal = World::new();
    let mut enduring = World::new();
    enduring.specs[0].stamina *= 2.;
    for w in [&mut normal, &mut enduring] {
        w.command(0, -95., 25., 1., 12);
        for _ in 0..60 {
            w.move_units();
        }
    }
    assert!(normal.units[0].fatigue > 0.);
    assert!((normal.units[0].fatigue - enduring.units[0].fatigue * 2.).abs() < 0.001);
    normal.hold(0);
    let spent = normal.units[0].fatigue;
    normal.move_units();
    assert!(normal.units[0].fatigue < spent);
    for _ in 0..600 {
        normal.move_units();
    }
    assert_eq!(normal.units[0].fatigue, 0.);
}

#[test]
fn melee_consumes_stamina() {
    let mut w = duel(0, 0, 1.);
    w.grid.rebuild(&w.soldiers);
    w.melee();
    assert!(w.units[0].fatigue > 0.);
    for soldier in &mut w.soldiers {
        soldier.cooldown = 10.;
    }
    w.units[0].state = 0;
    w.melee();
    assert_eq!(
        w.units[0].state, 2,
        "Contact blocks recovery between attacks"
    );
    w.units[0].fatigue = 100.;
    w.units[0].route.clear();
    w.units[0].state = 2;
    w.move_units();
    assert_eq!(w.units[0].fatigue, 100.);
}

#[test]
fn walking_saves_stamina_running_is_faster_and_rest_recovers_slowly() {
    for kind in 0..11 {
        let mut walk = World::new();
        walk.configure(0, kind);
        walk.set_running(0, false);
        let mut run = World::new();
        run.configure(0, kind);
        let start = walk.units[0].position;
        for w in [&mut walk, &mut run] {
            w.units[0].fatigue = 20.;
            w.units[0].route = VecDeque::from([start.add(Point { x: 0., z: -60. })]);
            for _ in 0..30 {
                w.move_units();
            }
        }
        assert_eq!(walk.units[0].fatigue, 20.);
        assert!(run.units[0].fatigue > 20.);
        assert!(run.units[0].position.dist(start) > walk.units[0].position.dist(start) * 1.7);
        assert_eq!(walk.units[0].runup, 0.);
        let spent = run.units[0].fatigue;
        run.hold(0);
        for _ in 0..30 {
            run.move_units();
        }
        let restored = (spent - run.units[0].fatigue) * run.specs[kind].stamina / 100.;
        assert!((restored - 0.3).abs() < 0.001);
        run.units[0].fatigue = 100.;
        run.move_units();
        assert!(!run.units[0].running);
        run.units[0].fatigue = 100.;
        run.set_running(0, true);
        assert!(!run.units[0].running);
        run.units[0].fatigue = 50.;
        run.set_running(0, true);
        assert!(run.units[0].running);
    }
}

#[test]
fn density_changes_actual_spacing_and_requires_time_to_form() {
    let mut w = World::new();
    w.configure(0, 7);
    let standard = slot(&w.units[0], w.specs[7], 0).dist(slot(&w.units[0], w.specs[7], 1));
    w.set_density(0, 2);
    let close = slot(&w.units[0], w.specs[7], 0).dist(slot(&w.units[0], w.specs[7], 1));
    assert!(close < standard);
    assert!(close >= w.specs[7].radius * 2.);
    assert!(!w.formation_ready(0));
    for _ in 0..500 {
        w.step();
    }
    assert!(w.formation_ready(0), "cohesion {}", w.units[0].cohesion);
    w.set_density(0, 0);
    assert!(spacing(&w.units[0], w.specs[7]) > standard);
    assert!(!w.formation_ready(0));
    w.set_density(0, 99);
    assert_eq!(w.units[0].density, 0);
}
fn formed(kind: usize) -> World {
    let mut w = World::new();
    w.configure(0, kind);
    w.set_density(0, 2);
    w.units[0].cohesion = 1.;
    for i in 0..100 {
        w.soldiers[i].p = slot(&w.units[0], w.specs[kind], i);
    }
    w.grid.rebuild(&w.soldiers);
    w
}
#[test]
fn shield_wall_needs_neighbors_and_front_facing_and_axes_reduce_it() {
    let mut w = formed(7);
    let forward = front(w.units[0].angle);
    let wall = w.shield_block(5, forward, 0.);
    assert!(wall > w.specs[7].shield);
    assert_eq!(w.shield_block(5, forward.mul(-1.), 0.), 0.);
    assert!(w.shield_block(5, forward, w.specs[8].shield_break) < wall * 0.4);
    assert!(w.shield_block(5, forward, 0.95) < wall * 0.1);
    for i in 0..100 {
        if i != 5 {
            w.soldiers[i].hp = 0.;
        }
    }
    w.grid.rebuild(&w.soldiers);
    assert_eq!(w.shield_block(5, forward, 0.), w.specs[7].shield);
    let axes = formed(9);
    assert_eq!(axes.shield_block(5, forward, 0.), 0.);
}
#[test]
fn pikes_attack_from_three_ranks_but_not_rear_or_fourth_rank() {
    let mut w = formed(6);
    let target = w.soldiers[5].p.add(front(w.units[0].angle).mul(2.3));
    for i in [5, 15, 25] {
        assert!(w.pike_attack(i, target));
        assert!(w.soldiers[i].p.dist(target) < w.specs[6].reach);
    }
    assert!(!w.pike_attack(35, target));
    assert!(!w.pike_attack(5, w.soldiers[5].p.add(front(w.units[0].angle).mul(-3.))));
    w.units[0].cohesion = 0.;
    assert!(!w.pike_attack(15, target));
    assert!(w.pike_attack(15, w.soldiers[15].p.add(Point { x: 1., z: 0. })));
}
#[test]
fn running_turning_and_charge_disruption_remove_formation_protection() {
    let mut w = formed(7);
    assert!(w.formation_ready(0));
    w.units[0].facing += 1.;
    w.update_cohesion();
    assert!(!w.formation_ready(0));
    w.units[0].facing = w.units[0].angle;
    w.units[0].disruption = 0.6;
    assert!(!w.formation_ready(0));
    w.units[0].disruption = 0.;
    w.command(0, -80., 20., 0., 10);
    assert!(!w.formation_ready(0));
    assert!(!w.units[0].running);
    w.set_density(0, 1);
    w.set_running(0, true);
    w.units[0].cohesion = 1.;
    for _ in 0..40 {
        w.update_cohesion();
    }
    assert!(w.units[0].cohesion < 0.1);
}
#[test]
fn matchup_bonuses_use_category_and_equipment_with_caps() {
    let w = World::new();
    assert!(matchup(w.specs[0], w.specs[1]).attack > 0.);
    assert_eq!(matchup(w.specs[0], w.specs[7]).attack, 0.);
    assert!(matchup(w.specs[8], w.specs[7]).attack > 0.);
    assert_eq!(matchup(w.specs[8], w.specs[9]).attack, 0.);
    let mut a = w.specs[8];
    a.matchup_bonuses.infantry = Bonus {
        attack: 100.,
        damage: 100.,
    };
    let b = matchup(a, w.specs[7]);
    assert_eq!(b.attack, 30.);
    assert_eq!(b.damage, 20.);
}
#[test]
fn pike_sidearm_deals_less_damage_inside_minimum_reach() {
    fn trial(distance: f32) -> f32 {
        let mut w = formed(6);
        for s in &mut w.soldiers {
            s.hp = 0.;
        }
        w.soldiers[0].hp = 100.;
        w.soldiers[1000].hp = 100.;
        w.soldiers[0].p = Point { x: -110., z: 0. };
        w.soldiers[1000].p = Point {
            x: -110.,
            z: -distance,
        };
        w.units[0].angle = 0.;
        w.units[0].facing = 0.;
        w.units[10].kind = 9;
        w.refresh_counts();
        w.grid.rebuild(&w.soldiers);
        let mut damage = 0.;
        let start = w.soldiers[1000].p;
        for _ in 0..120 {
            // Compare fixed distances even after a pike thrust pushes the target away.
            w.soldiers[1000].p = start;
            w.soldiers[0].cooldown = 0.;
            w.melee();
            damage += w.damage[1000];
        }
        damage
    }
    assert!(trial(1.5) < trial(3.) * 0.7);
}

#[test]
fn close_sword_lines_reach_melee_contact() {
    let mut w = duel(7, 7, 25.);
    for id in [0, 10] {
        w.set_density(id, 2);
        w.set_running(id, false);
    }
    for _ in 0..900 {
        w.step();
    }
    assert!(w.units[0].alive + w.units[10].alive < 200);
}
#[test]
fn charge_impact_pushes_and_disrupts_an_unbraced_target() {
    let mut w = duel(1, 9, 1.);
    for s in &mut w.soldiers {
        s.hp = 0.;
    }
    w.soldiers[0].hp = 150.;
    w.soldiers[1000].hp = 100.;
    w.soldiers[0].p = Point { x: -110., z: 1. };
    let start = Point { x: -110., z: 0. };
    w.soldiers[1000].p = start;
    w.units[0].charge = 2.;
    w.units[0].charge_epoch = 1;
    w.grid.rebuild(&w.soldiers);
    for _ in 0..20 {
        w.soldiers[0].cooldown = 0.;
        w.soldiers[0].charge_epoch = 0;
        w.melee();
    }
    assert!(w.units[10].disruption > 0.);
    assert!(w.soldiers[1000].p.dist(start) > 0.);
}

#[test]
fn dense_ranks_expose_more_soldiers_to_the_same_blast() {
    fn exposed(density: usize) -> usize {
        let mut w = formed(7);
        w.units[0].density = density;
        for i in 0..100 {
            w.soldiers[i].p = slot(&w.units[0], w.specs[7], i);
        }
        w.grid.rebuild(&w.soldiers);
        let p = w.units[0].position;
        w.projectiles.push(Projectile {
            distance: 0.,
            p,
            y: terrain_height(p),
            velocity: Point::default(),
            vy: 0.,
            gravity: 0.,
            age: 0.,
            life: 1.,
            kind: 5,
            source: 10,
            damage: 100.,
            penetration: 0.65,
            blast: 5.,
            shock: 1.,
        });
        w.fly();
        w.damage[..100].iter().filter(|&&d| d > 0.).count()
    }
    assert!(exposed(2) > exposed(0) * 2);
}

#[test]
fn attacking_cannon_repositions_when_rock_blocks_its_shot() {
    let mut w = duel(4, 0, 70.);
    w.units[0].position = Point { x: -80., z: 0. };
    w.units[10].position = Point { x: -15., z: 0. };
    w.units[0].blocked_fire = true;
    w.units[0].hold = false;
    w.units[0].route.clear();
    w.ticks = 1;
    w.orders();
    assert!(w.units[0].repositioning);
    assert!(!w.units[0].route.is_empty());
    let goal = w.units[0].goal;
    assert!(w.clear_shot(0, goal, w.units[10].position, w.specs[4]));
    w.ticks = 16;
    w.units[0].blocked_fire = false;
    w.orders();
    assert_eq!(w.units[0].goal.dist(goal), 0.);
    assert!(!w.units[0].route.is_empty());
}

#[test]
fn open_ground_routes_go_straight_to_the_exact_destination() {
    let from = Point { x: -130., z: -120. };
    let to = Point { x: 115., z: -95. };
    let route = navigation::route(from, to);
    assert_eq!(route.len(), 1);
    assert_eq!(route[0].dist(to), 0.);
}
#[test]
fn smoothed_detours_keep_every_segment_clear_of_obstacles() {
    let from = Point { x: -110., z: 0. };
    let to = Point { x: 110., z: 0. };
    assert!(!navigation::clear_segment(from, to));
    let route = navigation::route(from, to);
    assert!(
        route.len() > 1 && route.len() < 12,
        "{} waypoints",
        route.len()
    );
    let mut previous = from;
    for p in &route {
        assert!(navigation::clear_segment(previous, *p));
        previous = *p;
    }
    assert_eq!(route.back().unwrap().dist(to), 0.);
}

#[test]
fn weather_levels_have_distinct_monotonic_effects() {
    let mut w = World::new();
    for level in 1..=3 {
        w.set_weather(level, level, level, level, 1);
        assert!(w.weather_speed(w.specs[1]) <= w.weather_speed(w.specs[0]));
        assert!(w.weather_speed(w.specs[4]) <= w.weather_speed(w.specs[1]));
        assert!(w.weather_reload(3) > w.weather_reload(4));
        assert!(w.weather_reload(4) > w.weather_reload(2));
        assert!(w.wind_acceleration(2).length() > w.wind_acceleration(5).length());
        assert!(w.wind_acceleration(5).length() > w.wind_acceleration(3).length());
        let sight = w.sight();
        let speed = w.weather_speed(w.specs[0]);
        w.set_weather(level - 1, level - 1, level - 1, level - 1, 1);
        assert!(sight < w.sight());
        assert!(speed < w.weather_speed(w.specs[0]));
    }
    w.set_weather(0, 0, 0, 0, 1);
    assert_eq!(w.weather_speed(w.specs[0]), 1.);
    assert_eq!(w.weather_reload(3), 1.);
    w.set_weather(9, 0, 0, 0, 1);
    assert_eq!(w.weather.rain, 0);
    w.phase = 2;
    w.set_weather(3, 3, 3, 3, 0);
    assert_eq!(w.weather.rain, 0);
}
#[test]
fn snow_slows_travel_uses_more_stamina_and_slows_rest() {
    let mut clear = World::new();
    let mut snow = World::new();
    snow.set_weather(0, 0, 0, 3, 1);
    let start = clear.units[0].position;
    for w in [&mut clear, &mut snow] {
        w.units[0].route = VecDeque::from([start.add(Point { x: 0., z: -60. })]);
        for _ in 0..30 {
            w.move_units();
        }
    }
    assert!(snow.units[0].position.dist(start) < clear.units[0].position.dist(start));
    assert!(snow.units[0].fatigue > clear.units[0].fatigue);
    for w in [&mut clear, &mut snow] {
        w.hold(0);
        w.units[0].fatigue = 50.;
        w.move_units();
    }
    assert!(snow.units[0].fatigue > clear.units[0].fatigue);
}
#[test]
fn fog_blocks_out_of_sight_shots_and_new_target_acquisition() {
    let mut w = duel(2, 0, 100.);
    w.units[0].route.clear();
    w.units[0].reload = 0.;
    w.set_weather(0, 0, 3, 0, 1);
    w.shoot();
    assert!(w.projectiles.is_empty());
    w.set_weather(0, 0, 0, 0, 1);
    w.shoot();
    assert!(!w.projectiles.is_empty());
    let mut w = World::new();
    w.begin(true);
    w.ticks = 1;
    w.set_weather(0, 0, 3, 0, 1);
    w.orders();
    assert!(w.units[10..].iter().all(|u| u.target.is_none()));
    w.set_weather(0, 0, 0, 0, 1);
    w.orders();
    assert!(w.units[10..].iter().any(|u| u.target.is_some()));
}
#[test]
fn wind_changes_projectile_flight_in_the_selected_direction() {
    fn drift(direction: usize) -> f32 {
        let mut w = World::new();
        w.set_weather(0, 3, 0, 0, direction);
        w.projectiles.push(Projectile {
            distance: 0.,
            p: Point { x: -120., z: -120. },
            y: 40.,
            velocity: Point::default(),
            vy: 0.,
            gravity: 0.,
            age: 0.,
            life: 10.,
            kind: 2,
            source: 0,
            damage: 1.,
            penetration: 0.,
            blast: 0.,
            shock: 0.,
        });
        for _ in 0..60 {
            w.fly();
        }
        w.projectiles[0].p.x + 120.
    }
    assert!(drift(1) > 3.);
    assert!(drift(3) < -3.);
}
#[test]
fn combined_weather_replay_remains_repeatable() {
    let mut a = duel(2, 3, 70.);
    let mut b = duel(2, 3, 70.);
    for w in [&mut a, &mut b] {
        w.set_weather(2, 3, 1, 2, 0);
        for _ in 0..400 {
            w.step();
        }
    }
    let mut sa = vec![0.; SNAPSHOT_FLOATS];
    let mut sb = sa.clone();
    a.snapshot(&mut sa);
    b.snapshot(&mut sb);
    assert_eq!(sa, sb);
}

#[test]
fn crossbows_fire_bolts_with_shorter_range_and_armor_penetration() {
    let mut w = duel(10, 0, 60.);
    assert!(w.specs[10].range < w.specs[2].range);
    assert_eq!(w.specs[10].penetration, 0.85);
    assert!(w.specs[10].reload > w.specs[2].reload);
    for _ in 0..300 {
        w.step();
        if w.fired[10] > 0 {
            break;
        }
    }
    assert!(w.fired[10] > 0);
    assert!(w
        .projectiles
        .iter()
        .any(|p| p.kind == 10 && p.penetration == 0.85 && p.blast == 0.));
}

#[test]
fn training_tiers_preserve_weapons_and_change_combat_stats() {
    let w = World::new();
    for base in 0..11 {
        let regular = w.specs[base];
        let militia = w.specs[base + 11];
        let elite = w.specs[base + 22];
        assert_eq!(regular.base_kind, elite.base_kind);
        assert_eq!(militia.weapon, regular.weapon);
        assert!(militia.attack < regular.attack && elite.attack > regular.attack);
        assert!(militia.stamina < regular.stamina && elite.stamina > regular.stamina);
        assert!(militia.morale < regular.morale && elite.morale > regular.morale);
    }
}
#[test]
fn both_sides_use_ai_and_manual_control_stops_automation() {
    let mut w = World::new();
    w.begin(true);
    w.player_ai = true;
    assert!(w.automated(0) && w.automated(PER_SIDE));
    w.units[0].control.manual = true;
    assert!(!w.automated(0) && w.automated(1));
    for _ in 0..90 {
        w.step();
    }
    assert!(w.units[1..PER_SIDE]
        .iter()
        .any(|u| u.target.is_some() || !u.route.is_empty()));
}
#[test]
fn morale_factors_expose_reasons_without_mutating_state() {
    let mut w = World::new();
    w.units[0].fatigue = 50.;
    w.units[0].shock = 12.;
    let f = w.morale_factors(0);
    assert_eq!(f[3], -8.);
    assert_eq!(f[4], -12.);
    assert_eq!(f[1], 8.);
    assert_eq!(w.units[0].shock, 12.);
}
#[test]
fn close_formations_turn_before_advancing_and_reach_the_goal() {
    let mut w = World::new();
    w.begin(false);
    w.units[0].fire = false;
    w.command(0, -125., 100., std::f32::consts::FRAC_PI_2, 10);
    let original = w.units[0].position;
    w.step();
    let first = w.units[0].position.dist(original);
    assert!(first < w.specs[0].speed * 2. * DT);
    for _ in 0..1500 {
        w.step();
    }
    assert!(w.units[0].position.dist(Point { x: -125., z: 100. }) < 2.);
}

#[test]
fn panic_drops_orders_and_rejects_new_ones() {
    let mut w = World::new();
    w.begin(false);
    w.queue_order(1, 10., 10., 0., 10);
    w.queue_order(1, 20., 20., 0., 10);
    w.units[1].morale = 18.;
    w.units[1].shock = 120.;
    w.morale();
    assert_eq!(w.resolve(1), 4);
    let fire = w.units[1].fire;
    w.fire_at_will(1, !fire);
    w.directive(1, 2, 0., 0.);
    w.queue_order(1, 30., 0., 0., 8);
    w.hold(1);
    w.attack(1, 10);
    let u = &w.units[1];
    assert!(u.route.is_empty() && u.waypoints.is_empty() && u.target.is_none() && !u.hold);
    assert_eq!((u.fire, u.control.mode), (fire, 0));
    w.units[1].shock = 0.;
    let before = w.units[1].morale;
    w.morale();
    assert!(w.units[1].morale <= before);
}

#[test]
fn broken_exhausted_and_steady_units_do_not_spend_rally() {
    let mut w = World::new();
    w.begin(false);
    w.units[1].position = w.units[0].position;
    for (morale, band) in [(55., 1), (54., 2), (37., 3)] {
        w.units[1].morale = morale;
        assert_eq!(w.resolve(1), band);
    }
    w.units[1].routed = true;
    w.units[1].morale = 5.;
    assert_eq!(w.resolve(1), 5);
    assert!(!w.rally(0));
    w.morale();
    assert_eq!(w.units[1].morale, 0.);
    w.units[1].morale = 12.;
    w.units[1].fatigue = 85.;
    assert!(!w.rally(0));
    assert_eq!(w.rally_seconds(0), 0.);
    w.units[1].fatigue = 84.9;
    w.units[0].withdrawn = true;
    assert!(!w.rally(0));
    w.units[0].withdrawn = false;
    w.units[10].position = w.units[1].position;
    assert!(!w.rally(0));
    w.units[10].withdrawn = true;
    assert!(w.rally(0));
    assert_eq!(w.resolve(1), 2);
    assert_eq!(w.rally_seconds(0), 45.);
    assert!(w.units[1].hold);
}

#[test]
fn rally_is_local_and_does_not_cancel_unrelated_orders() {
    let mut w = World::new();
    w.begin(false);
    w.leaders[1] = 12;
    w.units[11].morale = 21.;
    w.units[11].routed = true;
    w.units[11].position = w.units[12].position.add(Point { x: 49., z: 0. });
    assert_eq!(w.rally_condition(11), 3);
    w.units[11].position = w.units[12].position;
    w.units[12].fatigue = 85.;
    assert_eq!(w.rally_condition(11), 5);
    w.units[12].fatigue = 0.;
    w.units[10].position = w.units[12].position;
    w.units[10].target = Some(0);
    assert_eq!(w.rally_condition(11), 1);
    assert!(w.rally(1));
    assert_eq!(w.units[10].target, Some(0));
    assert_eq!(w.rally_seconds(0), 0.);
    assert_eq!(w.rally_seconds(1), 45.);
}
