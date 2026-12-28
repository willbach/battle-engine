use battle_core::*;
use serde::Serialize;
use std::collections::BTreeSet;

#[derive(Default, Serialize)]
struct Stats {
    melee_count: [usize; 4],
    contact_count: [usize; 4],
    contact_fatigue: [f32; 4],
    exhausted_at_contact: [usize; 4],
    deployed: usize,
    attempts: u32,
    calls: usize,
    boosted: usize,
    routs: usize,
    rallied: usize,
    unique: usize,
    rerouted: usize,
    rerouted_within_5s: usize,
    held_10s: usize,
    shattered: usize,
    withdrawn: usize,
    survivors: usize,
    leader_lost: bool,
    first_rout: f32,
    last_rout: f32,
    ready_once: usize,
    ready_during_cooldown: usize,
    // One observation per routed formation per second, including shattered units.
    conditions: [usize; 6],
    groups: [[usize; 3]; 4],
}
fn group(i: usize) -> usize {
    let k = i % PER_SIDE;
    (if i < PER_SIDE {
        [53, 78, 103]
    } else {
        [13, 79, 145]
    })
    .iter()
    .filter(|&&b| k >= b)
    .count()
}
fn run(seed: u32, cooldown: f32, trace: bool) {
    let mut w = World::new();
    w.set_seed(seed);
    w.begin(true);
    w.player_ai = true;
    let mut stats = [Stats::default(), Stats::default()];
    let mut fought = vec![false; w.units.len()];
    let mut contacted = BTreeSet::new();
    let mut seen = BTreeSet::new();
    let mut ready = BTreeSet::new();
    let mut shattered = BTreeSet::new();
    let mut rallied_at = vec![None; w.units.len()];
    let mut previous = vec![(false, 0.); w.units.len()];
    for (i, u) in w.units.iter().enumerate() {
        if u.alive > 0 {
            stats[i / PER_SIDE].deployed += 1;
        }
        previous[i] = (false, u.morale);
    }
    let detail = std::env::var_os("TRACE_RESERVES").is_some();
    while w.phase == 1 && w.ticks < 30 * 360 + 1 {
        w.step();
        let tick = w.ticks;
        // Measure actual melee on every tick, including misses and blocks.
        for (i, u) in w.units.iter().enumerate() {
            if u.state == 2 && !fought[i] {
                fought[i] = true;
                stats[i / PER_SIDE].melee_count[group(i)] += 1;
            }
        }
        if detail && (tick % 450 == 0 || w.phase == 2) {
            for id in 239..305 {
                let u = &w.units[id];
                let nearest = (0..PER_SIDE)
                    .filter(|&j| {
                        w.units[j].alive > 0 && !w.units[j].routed && !w.units[j].withdrawn
                    })
                    .map(|j| {
                        let p = w.units[j].position;
                        (u.position.x - p.x).hypot(u.position.z - p.z)
                    })
                    .fold(f32::INFINITY, f32::min);
                eprintln!(
                    "{},{id},{:.1},{:.1},{:.1},{:.1},{},{},{:.1},{:.1},{:.1}",
                    tick / 30,
                    u.position.x,
                    u.position.z,
                    u.goal.x,
                    u.goal.z,
                    u.route.len(),
                    u.target.unwrap_or(999),
                    nearest,
                    u.fatigue,
                    u.control.damage
                );
            }
        }
        if trace && (tick % 30 == 0 || w.phase == 2) {
            for side in 0..2 {
                for g in 0..4 {
                    let mut ids = (side * PER_SIDE..(side + 1) * PER_SIDE)
                        .filter(|&i| group(i) == g && w.specs[w.units[i].kind].count > 0);
                    let mut members = 0;
                    let mut kills = 0;
                    let mut live = 0;
                    let mut close = 0;
                    let mut tired = 0;
                    let mut routed = 0;
                    let mut engaged = 0;
                    for i in ids.by_ref() {
                        let u = &w.units[i];
                        members += 1;
                        kills += u.kills;
                        live += u.alive;
                        engaged += usize::from(u.control.damage > 0.);
                        close += usize::from(u.state == 2 && !u.withdrawn);
                        tired += usize::from(u.fatigue >= 85. && !u.withdrawn && u.alive > 0);
                        routed += usize::from(u.routed);
                    }
                    eprintln!("{tick},{side},{g},{members},{live},{kills},{engaged},{close},{tired},{routed}");
                }
            }
        }
        if tick % 15 > 1 {
            continue;
        }
        for side in 0..2 {
            let s = &mut stats[side];
            let called = w.rally_seconds(side) == cooldown;
            if called {
                s.calls += 1;
            }
            for i in side * PER_SIDE..(side + 1) * PER_SIDE {
                let u = &w.units[i];
                let (was, morale) = previous[i];
                let g = group(i);
                if u.control.damage > 0. && contacted.insert(i) {
                    s.contact_count[g] += 1;
                    s.contact_fatigue[g] += u.fatigue;
                    s.exhausted_at_contact[g] += usize::from(u.fatigue >= 85.);
                }
                if called && u.morale > morale {
                    s.boosted += 1;
                }
                if u.routed && !was {
                    s.routs += 1;
                    s.groups[g][0] += 1;
                    if !seen.insert(i) {
                        s.rerouted += 1;
                        if let Some(t) = rallied_at[i] {
                            if tick - t <= 150 {
                                s.rerouted_within_5s += 1;
                            }
                        }
                    } else {
                        s.unique += 1;
                    }
                    s.last_rout = tick as f32 / 30.;
                    if s.routs == 1 {
                        s.first_rout = s.last_rout;
                    }
                }
                if was && !u.routed {
                    s.rallied += 1;
                    rallied_at[i] = Some(tick);
                    s.groups[g][1] += 1;
                }
                if let Some(t) = rallied_at[i] {
                    if tick - t == 300 && !u.routed && u.alive > 0 && !u.withdrawn {
                        s.held_10s += 1;
                    }
                    if u.routed {
                        rallied_at[i] = None;
                    }
                }
                if w.resolve(i) == 5 && shattered.insert(i) {
                    s.shattered += 1;
                    s.groups[g][2] += 1;
                }
                if tick % 30 == 0 && u.routed && !u.withdrawn && u.alive > 0 {
                    let c = w.rally_condition(i) as usize;
                    s.conditions[c] += 1;
                    if c == 1 && ready.insert(i) {
                        s.ready_once += 1;
                        if w.rally_seconds(side) > 0. {
                            s.ready_during_cooldown += 1;
                        }
                    }
                }
                previous[i] = (u.routed, u.morale);
            }
        }
    }
    assert_eq!(w.phase, 2);
    for (side, s) in stats.iter_mut().enumerate() {
        s.attempts = w.attempts[side];
        s.leader_lost = matches!(w.resolve(w.leaders[side]), 0 | 4 | 5);
        for u in &w.units[side * PER_SIDE..(side + 1) * PER_SIDE] {
            s.survivors += u.alive;
            if u.withdrawn && u.routed {
                s.withdrawn += 1;
            }
        }
        assert!(s.calls <= s.attempts as usize && s.boosted >= s.rallied);
        assert!(s.rallied <= s.routs && s.rerouted <= s.rallied);
    }
    println!(
        "{}",
        serde_json::json!({"seed":seed,"winner":w.winner,"seconds":w.ticks as f32/30.,"reason":w.end_reason,"english":stats[0],"french":stats[1]})
    );
}
fn main() {
    let mut data: serde_json::Value =
        serde_json::from_slice(include_bytes!("../../../content/agincourt.json")).unwrap();
    if let Ok(seconds) = std::env::var("AUDIT_SECONDS") {
        let limit: u32 = seconds.parse().unwrap();
        assert!((1..=360).contains(&limit));
        data["objective"]["limit"] = limit.into();
    }
    let mut seeds = Vec::new();
    let mut trace = false;
    for arg in std::env::args().skip(1) {
        if arg == "--trace" {
            trace = true;
        } else if arg == "--baseline" {
            data.as_object_mut().unwrap().remove("rally");
        } else {
            seeds.push(arg.parse::<u32>().expect("Use positive integer seeds"));
        }
    }
    assert!(!seeds.is_empty() && !seeds.contains(&0));
    let cooldown = data["rally"]["cooldownSeconds"].as_u64().unwrap_or(45) as f32;
    assert!(
        scenario::load(&serde_json::to_vec(&data).unwrap()),
        "Build with BATTLE_FORMATIONS_PER_SIDE=160"
    );
    if std::env::var_os("TRACE_RESERVES").is_some() {
        assert!(
            !trace && seeds.len() == 1,
            "Use TRACE_RESERVES with a single seed and without --trace"
        );
        eprintln!(
            "seconds,id,x,z,goal_x,goal_z,waypoints,target_or_999,nearest_enemy,fatigue,damage"
        );
    }
    if trace {
        assert_eq!(seeds.len(), 1);
        eprintln!(
            "tick,side,group,formations,survivors,kills,dealt_damage,melee_now,fatigue_85,routed"
        );
    }
    for batch in seeds.chunks(6) {
        std::thread::scope(|scope| {
            for &seed in batch {
                scope.spawn(move || run(seed, cooldown, trace));
            }
        });
    }
}

#[test]
fn agincourt_rally_boundaries() {
    assert!(scenario::load(include_bytes!(
        "../../../content/agincourt.json"
    )));
    for rain in [0, 3] {
        let mut w = World::new();
        w.set_weather(rain, 0, 0, 0, 0);
        w.begin(false);
        // Skip the opening target acquisition so archers keep their move orders.
        w.ticks = 1;
        let samples = [
            (0., -100., b'g'),
            (140., 0., b'f'),
            (0., 0., b'm'),
            (0., -40., b'c'),
        ];
        for (i, (x, z, code)) in samples.into_iter().enumerate() {
            let p = Point { x, z };
            assert_eq!(scenario::surface(p), code);
            w.units[i].position = p;
            w.set_running(i, false);
            w.command(i, x, z + 8., 0., 10);
            let speed = w
                .weather
                .speed(w.weather_rules, w.specs[w.units[i].kind], p);
            assert_eq!(speed < 1., code == b'c' && rain > 0);
        }
        w.step();
        for (i, (x, z, code)) in samples.into_iter().enumerate() {
            let u = &w.units[i];
            assert!(
                u.position.x != x || u.position.z != z,
                "stationary on {code}"
            );
            assert_eq!(
                u.fatigue > 0.,
                code == b'm' || (code == b'c' && rain > 0),
                "surface {code}, rain {rain}"
            );
        }
    }
    let mut w = World::new();
    w.begin(true);
    w.step();
    assert!(!w.units[173].running);
    assert!(w.units[239].route.is_empty());
    // A centred file behind a friendly unit must stay centred. Mirror the
    // obstacle to check the avoidance direction without simulating a full battle.
    for offset in [-1., 0., 1.] {
        let mut lane = World::new();
        lane.begin(true);
        lane.ticks = 360;
        let p = lane.units[244].position;
        lane.units[178].position = Point {
            x: p.x + offset,
            z: p.z + 9.,
        };
        lane.step();
        let dx = lane.units[244].position.x - p.x;
        assert!(lane.units[244].position.z > p.z);
        if offset == 0. {
            assert!(dx.abs() < 0.0001);
        } else {
            assert!(dx * offset < 0.);
        }
    }
    w.units[240].control.manual = true;
    w.ticks = 360;
    w.step();
    assert!(!w.units[239].running && !w.units[239].route.is_empty());
    assert!(w.units[240].route.is_empty());
    assert!(w.units[250].route.is_empty());
    w.ticks = 420;
    w.step();
    assert!(!w.units[250].running && !w.units[250].route.is_empty());
    let mut w = World::new();
    w.begin(false);
    let leader = w.leaders[0];
    let id = if leader == 0 { 1 } else { 0 };
    for u in &mut w.units[PER_SIDE..] {
        u.withdrawn = true;
    }
    w.units[leader].position = Point { x: 0., z: 0. };
    w.units[id].position = Point { x: 73., z: 0. };
    w.units[id].morale = 15.;
    w.units[id].routed = true;
    assert!(!w.rally(0));
    w.units[id].position.x = 72.;
    w.units[id].fatigue = 85.;
    assert!(!w.rally(0));
    w.units[id].fatigue = 84.;
    assert!(w.rally(0));
    assert!(!w.units[id].routed);
    assert_eq!(w.rally_seconds(0), 25.);
    assert_eq!(w.rally_seconds(1), 0.);
}
