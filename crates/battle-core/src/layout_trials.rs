use super::*;
type Line = [usize; 10];
const D5: Line = [3, 7, 3, 6, 3, 7, 3, 6, 3, 7];
const C4: Line = [7, 7, 6, 6, 7, 7, 3, 3, 3, 3];
const C5: Line = [7, 7, 6, 6, 7, 3, 3, 3, 3, 3];
const D4: Line = [3, 7, 3, 6, 7, 7, 3, 6, 3, 7];
const MATCH: Line = [3, 7, 6, 6, 3, 7, 3, 7, 3, 7];
const CENTER: Line = [7, 7, 6, 3, 3, 3, 3, 6, 7, 7];
const CASES: &[(&str, &Line, &Line, [usize; 2])] = &[
    ("original", &D5, &C4, [0, 0]),
    ("five", &D5, &C5, [0, 0]),
    ("four", &D4, &C4, [0, 0]),
    ("reverse-command", &D5, &C5, [1, 5]),
    ("guns-command", &D5, &C5, [0, 5]),
    ("five-pikes", &D5, &C5, [3, 3]),
    ("four-pikes", &D4, &C4, [3, 3]),
    ("matched", &MATCH, &C4, [2, 2]),
    ("center", &D4, &CENTER, [7, 7]),
    ("mirror", &D5, &D5, [3, 3]),
    ("matched-five", &[3, 7, 6, 6, 3, 7, 3, 7, 3, 3], &C5, [2, 2]),
    (
        "matched-center",
        &[3, 6, 3, 7, 3, 7, 3, 7, 6, 7],
        &[7, 6, 7, 3, 3, 3, 3, 7, 6, 7],
        [1, 1],
    ),
    (
        "matched-left",
        &[3, 7, 3, 7, 3, 7, 6, 6, 7, 3],
        &[3, 3, 3, 3, 7, 7, 6, 6, 7, 7],
        [7, 7],
    ),
];
#[derive(Default, Clone, Copy)]
struct Stats {
    first: u32,
    lead_break: u32,
    blocked: u32,
    shooters: u32,
    shots: u32,
    focus: u32,
    losses: usize,
    damage: f32,
    walk: f32,
}
fn play(case: usize, seed: u32, side: usize, flip: usize) -> String {
    let duel = std::env::var_os("LAYOUT_AI_DUEL").is_some();
    let (name, d, c, leader) = if duel && CASES[case].0 == "five" {
        ("cluster", &C5, &C5, [3, 3])
    } else {
        CASES[case]
    };
    let rows = [d, c];
    if case != 0 {
        for k in [3, 6, 7] {
            assert_eq!(
                d.iter().filter(|&&kind| kind == k).count(),
                c.iter().filter(|&&kind| kind == k).count()
            );
        }
    }
    let field = Case("snow", rows[side], rows[1 - side], 60, 1, 3, 100.);
    let map = match std::env::var("LAYOUT_MAP").as_deref() {
        Ok("flat") => usize::MAX,
        Ok(id) => id.parse().unwrap(),
        Err(_) => 2,
    };
    let mut w = deploy_on(&field, seed, flip, map, 0);
    let idx = |s: usize| s ^ side ^ flip;
    if std::env::var_os("ARMY_PLAN").is_some() {
        if duel {
            w.local_only[idx(1)] = true;
        }
    } else {
        w.local_only = [true; 2];
    }
    if duel && std::env::var_os("ARMY_PLAN").is_none() {
        w.legacy_fire_ai[idx(1)] = true;
    } else if std::env::var_os("LAYOUT_AI_BASELINE").is_some() {
        w.legacy_fire_ai = [true; 2];
    }
    let mut stats = [Stats::default(); 2];
    for s in 0..2 {
        w.leaders[idx(s)] = idx(s) * PER_SIDE + leader[s];
    }
    for tick in 1..=14400 {
        let last = w.gun_events.len();
        let prev: [_; FORMATIONS] = std::array::from_fn(|i| w.units[i].position);
        w.step();
        for &(_, i, _, n) in &w.gun_events[last..] {
            let a = &mut stats[idx(i / PER_SIDE)];
            if a.first == 0 {
                a.first = tick;
            }
            if tick <= 1800 {
                a.shots += n;
            }
        }
        for s in 0..2 {
            let a = &mut stats[s];
            let l = &w.units[w.leaders[idx(s)]];
            if a.lead_break == 0 && (l.alive == 0 || l.withdrawn || l.routed) {
                a.lead_break = tick;
            }
            if tick > 1800 {
                continue;
            }
            let mut assigned = [0; PER_SIDE];
            let mut losses = 0;
            let mut damage = 0.;
            for k in 0..10 {
                let i = idx(s) * PER_SIDE + k;
                let u = &w.units[i];
                losses += 60 - u.alive;
                if u.kind != 3 {
                    continue;
                }
                damage += u.control.damage;
                if u.routed || u.withdrawn || u.alive == 0 {
                    continue;
                }
                a.walk += prev[i].dist(u.position);
                if tick % 30 == 0 {
                    if let Some(t) = u.target {
                        let enemy = w.units[t].position;
                        let spec = w.active_spec(i);
                        assigned[t % PER_SIDE] += 1;
                        if u.position.dist(enemy) <= spec.range {
                            a.shooters += 1;
                            if !w.clear_shot(i, u.position, enemy, spec) {
                                a.blocked += 1;
                            }
                        }
                    }
                }
            }
            a.focus += *assigned.iter().max().unwrap();
            a.losses = losses;
            a.damage = damage;
        }
        if w.phase == 2 {
            break;
        }
    }
    let mut out = String::new();
    for (s, a) in stats.iter().enumerate() {
        let winner = if w.phase != 2 {
            "limit"
        } else if w.winner == 2 {
            "draw"
        } else if w.winner == idx(0) as i32 {
            "A"
        } else {
            "B"
        };
        writeln!(
            out,
            "{name},{seed},{side},{flip},{winner},{},{},{},{},{},{},{},{},{},{:.0},{:.1}",
            w.ticks,
            s,
            a.first,
            a.lead_break,
            a.shots,
            a.shooters,
            a.blocked,
            a.focus,
            a.losses,
            a.damage,
            a.walk
        )
        .unwrap();
    }
    out
}
#[test]
#[ignore = "matched gun deployment trials"]
fn layouts() {
    let n = std::env::var("SEEDS")
        .unwrap_or("4".into())
        .parse::<u32>()
        .unwrap();
    let start = std::env::var("FIRST")
        .unwrap_or("101".into())
        .parse::<u32>()
        .unwrap();
    let check = std::env::var_os("FLIP").is_some();
    let seeds: Vec<_> = if std::env::var_os("ALL_LAYOUT_SEEDS").is_some() {
        (101..107).chain(301..307).collect()
    } else {
        (start..start + n).collect()
    };
    let mut csv=String::from("case,seed,side,flip,winner,ticks,army,first,leaderBreak,bullets60,inRange,blocked,focus,loss60,gunDamage60,travel60\n");
    let duel = std::env::var_os("LAYOUT_AI_DUEL").is_some();
    let tasks: Vec<_> = seeds
        .iter()
        .flat_map(|&seed| {
            (0..CASES.len())
                .filter(|&case| !duel || matches!(CASES[case].0, "mirror" | "five"))
                .map(move |case| (case, seed))
        })
        .collect();
    std::thread::scope(|scope| {
        let jobs: Vec<_> = tasks
            .chunks(tasks.len().div_ceil(8))
            .map(|chunk| {
                scope.spawn(move || {
                    let mut rows = String::new();
                    for &(case, seed) in chunk {
                        for side in 0..2 {
                            let normal = play(case, seed * 93827, side, 0);
                            if check && seed == start {
                                let swapped = play(case, seed * 93827, side, 1);
                                for (a, b) in normal.lines().zip(swapped.lines()) {
                                    assert!(
                                        a.split(',').skip(4).eq(b.split(',').skip(4)),
                                        "{a} vs {b}"
                                    );
                                }
                                rows.push_str(&swapped);
                            }
                            rows.push_str(&normal);
                        }
                    }
                    rows
                })
            })
            .collect();
        for j in jobs {
            csv.push_str(&j.join().unwrap())
        }
    });
    if let Ok(path) = std::env::var("REPORT") {
        std::fs::write(path, csv).unwrap();
    }
}

#[test]
fn opposing_gunners_search_opposite_flanks_around_a_rock() {
    let c = Case("lanes", &[3], &[3], 20, 1, 0, 76.);
    let mut w = deploy(&c, 1, 0);
    for id in [0, PER_SIDE] {
        let u = &mut w.units[id];
        // East-west alignment keeps the second rock out of both preferred lanes.
        u.position = Point {
            x: -48. + u.position.z,
            z: 0.,
        };
        u.goal = u.position;
        u.hold = false;
        u.target = Some(PER_SIDE - id);
        u.enemy_visible = true;
        for i in 0..20 {
            w.soldiers[id * PER_UNIT + i].p = slot(u, w.specs[u.kind], i);
        }
    }
    w.grid.rebuild(&w.soldiers);
    w.ticks = 1;
    w.orders();
    for id in [0, PER_SIDE] {
        let u = &w.units[id];
        assert!(u.repositioning);
        assert!(w.clear_shot(
            id,
            u.goal,
            w.units[PER_SIDE - id].position,
            w.active_spec(id)
        ));
    }
    assert!(w.units[0].goal.z * w.units[PER_SIDE].goal.z < 0.);
}

#[test]
fn flat_control_removes_cover_height_and_rock_barriers() {
    let c = Case("control", &[3], &[3], 20, 1, 3, 76.);
    let mut w = deploy_on(&c, 1, 0, usize::MAX, 0);
    assert!(obstacles(w.map).is_empty());
    assert!(terrain::patches(w.map).next().is_none());
    for x in -18..=18 {
        for z in -18..=18 {
            let p = Point {
                x: x as f32 * 10.,
                z: z as f32 * 10.,
            };
            assert_eq!(w.elevation(p), 0.);
            assert_eq!(terrain::at_on(w.map, p), None);
        }
    }
    let from = Point { x: -48., z: 38. };
    let to = Point { x: -48., z: -38. };
    for cavalry in [false, true] {
        assert_eq!(navigation::route_on(w.map, from, to, cavalry).len(), 1);
        assert!(navigation::route_on(0, from, to, cavalry).len() > 1);
    }
    assert!(w.clear_shot(0, from, to, w.active_spec(0)));
    w.map = 0;
    assert!(!w.clear_shot(0, from, to, w.active_spec(0)));
}

#[test]
fn gun_positions_use_visible_threats_and_support() {
    let c = Case("control", &[3, 7], &[7], 20, 1, 3, 100.);
    let mut w = deploy_on(&c, 1, 0, usize::MAX, 0);
    let p = Point { x: 0., z: 30. };
    w.units[1].withdrawn = true;
    w.units[PER_SIDE].position = Point { x: 0., z: 10. };
    w.units[PER_SIDE].enemy_visible = false;
    let cost = w.firing_position_cost(0, p, 24.);
    w.units[PER_SIDE].enemy_visible = true;
    assert!(w.firing_position_cost(0, p, 24.) > cost);
    w.units[PER_SIDE].routed = true;
    assert_eq!(w.firing_position_cost(0, p, 24.), cost);
    w.units[1].withdrawn = false;
    assert!(w.firing_position_cost(0, p, 24.) < cost);
}

#[test]
fn ai_prefers_a_nearby_crest_and_respects_manual_control() {
    let c = Case("control", &[3], &[3], 20, 1, 3, 100.);
    let mut w = deploy_on(&c, 1, 0, 2, 0);
    let high = Point { x: 0., z: 20. };
    let low = Point { x: 0., z: 80. };
    assert!(w.elevation(high) > w.elevation(low));
    // The direct climb goes through a swamp. Move the entire comparison
    // east to isolate elevation on ground with the same travel speed.
    assert!(w.firing_position_cost(0, high, 30.) > w.firing_position_cost(0, low, 30.));
    w.units[0].position.x = 20.;
    let high = Point { x: 20., ..high };
    let low = Point { x: 20., ..low };
    assert!(w.elevation(high) > w.elevation(low));
    assert!(w.firing_position_cost(0, high, 30.) < w.firing_position_cost(0, low, 30.));
    assert!(w.terrain_fire_ai(0));
    w.units[0].control.manual = true;
    assert!(!w.terrain_fire_ai(0));
    w.units[0].control.manual = false;
    w.difficulty = 0;
    assert!(!w.terrain_fire_ai(0));
}

#[test]
fn shared_plan_needs_two_eligible_units_and_visible_targets() {
    let c = Case("line", &[3, 3, 7], &[3, 3, 7], 20, 1, 0, 76.);
    let mut w = deploy_on(&c, 1, 0, usize::MAX, 0);
    w.ticks = 1;
    let plan = w.army_plan();
    for id in [0, 1, PER_SIDE, PER_SIDE + 1] {
        let lane = plan[id].unwrap();
        assert_ne!(lane.target / PER_SIDE, id / PER_SIDE);
        assert!(w.clear_shot(
            id,
            lane.station,
            w.units[lane.target].position,
            w.active_spec(id)
        ));
        assert_eq!(lane.station.dist(w.units[id].position), 0.);
    }
    assert!(plan[2].is_none());
    w.units[0].control.manual = true;
    let manual = w.army_plan();
    assert!(manual[..PER_SIDE].iter().all(Option::is_none));
    assert!(manual[PER_SIDE].is_some());
    w.units[0].control.manual = false;
    w.units[1].ammo = 0;
    assert!(w.army_plan()[0].is_none());
    w.units[1].ammo = 5;
    for u in &mut w.units[PER_SIDE..] {
        u.enemy_visible = false;
    }
    assert!(w.army_plan()[0].is_none());
    w.difficulty = 0;
    assert!(w.army_plan().iter().all(Option::is_none));
}

#[test]
fn ridge_plan_reserves_reachable_lanes_and_preserves_a_volley() {
    let c = Case("ridge", &D5, &D5, 60, 1, 3, 100.);
    let mut w = deploy_on(&c, 93827, 0, 5, 0);
    w.ticks = 1;
    let plan = w.army_plan();
    assert!(plan.iter().flatten().count() >= 2);
    for (i, lane) in plan.iter().enumerate() {
        let Some(l) = lane else { continue };
        assert!(w.visible_to(l.target, i / PER_SIDE));
        assert!(w.clear_shot(i, l.station, w.units[l.target].position, w.active_spec(i)));
        if l.station.dist(w.units[i].position) > 0.5 {
            assert!(navigation::clear_segment_on(
                w.map,
                w.units[i].position,
                l.station,
                false
            ));
            assert!(plan.iter().enumerate().all(|(j, other)| j == i
                || j / PER_SIDE != i / PER_SIDE
                || other.map_or(true, |o| o.station.dist(l.station) >= 16.)));
        }
    }
    let c = Case("volley", &[3, 3], &[3, 3], 20, 1, 0, 70.);
    let mut w = deploy_on(&c, 1, 0, usize::MAX, 0);
    w.units[0].gun_fire.push_back((0, 0, PER_SIDE + 1));
    assert_eq!(w.army_plan()[0].unwrap().target, PER_SIDE + 1);
}

#[test]
fn formation_can_leave_a_rock_margin_after_a_detour() {
    let (_, a, b, leaders) = CASES.iter().find(|r| r.0 == "matched-left").unwrap();
    let c = Case("ridge", *a, *b, 60, 1, 3, 100.);
    let mut w = deploy_on(&c, 9476527, 0, 5, 0);
    w.leaders = [leaders[0], PER_SIDE + leaders[1]];
    let spawn = w.units[5].position;
    assert!(navigation::blocked_on(w.map, spawn));
    for _ in 0..900 {
        w.step();
    }
    assert!(w.units[5].position.dist(spawn) > 8.);
}
#[test]
fn margin_exit_cannot_cut_through_rock() {
    let from = Point { x: 19., z: 48. };
    let out = Point { x: 37., z: 40. };
    assert!(navigation::leaves_rock_margin(5, from, out, false));
    assert!(!navigation::leaves_rock_margin(
        5,
        from,
        Point { x: -24., z: 76. },
        false
    ));
    assert!(!navigation::leaves_rock_margin(
        5,
        from,
        Point { x: 20., z: 47. },
        false
    ));
    assert!(!navigation::leaves_rock_margin(5, from, out, true));
}
