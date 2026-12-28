use super::*;
use std::f32::consts::PI;
use std::fmt::Write;

// Name, unit kinds on each side, soldiers per unit, difficulty,
// weather preset and distance in yards.
struct Case(
    &'static str,
    &'static [usize],
    &'static [usize],
    usize,
    usize,
    usize,
    f32,
);
const CASES: &[Case] = &[
    Case("reserve", &[3, 3, 6, 7], &[7, 6, 7, 3], 40, 1, 0, 90.),
    Case(
        "flanks",
        &[1, 3, 0, 7, 3, 1],
        &[1, 7, 3, 6, 2, 1],
        40,
        2,
        0,
        84.,
    ),
    Case("rain", &[3, 3, 3, 3, 3], &[3, 3, 3, 3, 3], 60, 1, 1, 78.),
    Case("fog", &[2, 7, 3, 6, 7], &[3, 3, 7, 0, 7], 40, 2, 2, 136.),
    Case(
        "lines",
        &[3, 6, 3, 7, 3, 6, 3, 7],
        &[7, 3, 6, 3, 7, 3, 6, 3],
        80,
        1,
        0,
        80.,
    ),
    Case(
        "assault",
        &[7, 7, 0, 7, 6, 7],
        &[3, 3, 3, 3, 3, 3],
        60,
        0,
        0,
        84.,
    ),
];
const EXTRA: &[Case] = &[
    Case(
        "control",
        &[7, 3, 6, 3, 2, 7, 3, 0],
        &[3, 3, 3, 3, 6, 6, 7, 7],
        100,
        2,
        0,
        94.,
    ),
    Case(
        "snow",
        &[3, 7, 3, 6, 3, 7, 3, 6, 3, 7],
        &[7, 7, 6, 6, 7, 7, 3, 3, 3, 3],
        60,
        1,
        3,
        100.,
    ),
    Case(
        "battery",
        &[3, 3, 3, 3, 3, 3],
        &[3, 3, 3, 3, 3, 3],
        80,
        2,
        0,
        80.,
    ),
    Case(
        "uneven",
        &[3, 3, 3, 3, 6],
        &[7, 7, 7, 2, 3, 7, 6],
        60,
        2,
        0,
        74.,
    ),
];
fn deploy(c: &Case, seed: u32, flip: usize) -> World {
    let (map, objective) = match c.0 {
        "control" => (1, 1),
        "snow" => (2, 0),
        "battery" => (3, 0),
        "uneven" => (4, 0),
        _ => (0, 0),
    };
    deploy_on(c, seed, flip, map, objective)
}
fn deploy_on(c: &Case, seed: u32, flip: usize, map: usize, objective: usize) -> World {
    let mut w = World::new();
    if flat_control(map) {
        assert_eq!(objective, 0);
        w.setup(0, c.4, objective);
        w.map = map;
    } else {
        w.setup(map, c.4, objective);
        assert_eq!(w.map, map);
    }
    for s in &mut w.soldiers {
        s.hp = 0.;
    }
    for u in &mut w.units {
        u.withdrawn = true;
        u.alive = 0;
        u.last_seen = -1;
    }
    for (side, row) in [c.1, c.2].into_iter().enumerate() {
        let sign = if side == 0 { 1. } else { -1. };
        for (k, &kind) in row.iter().enumerate() {
            let id = (side ^ flip) * PER_SIDE + k;
            let u = &mut w.units[id];
            u.position = Point {
                x: (k as f32 - (row.len() - 1) as f32 / 2.) * 32.,
                z: sign * c.6 / 2.,
            };
            u.angle = if side == 0 { 0. } else { PI };
            u.facing = u.angle;
            u.withdrawn = false;
            assert!(w.configure_size(id, kind, c.3), "{} {k} {kind}", c.0);
        }
    }
    for u in &mut w.units {
        u.last_seen = -1;
        u.last_known = Point::default();
    }
    w.leaders = [0, PER_SIDE];
    w.grid.rebuild(&w.soldiers);
    if c.5 == 1 {
        w.set_weather(2, 1, 0, 0, 1);
    }
    if c.5 == 2 {
        w.set_weather(0, 0, 3, 0, 0);
    }
    if c.5 == 3 {
        w.set_weather(0, 2, 0, 2, 1);
    }
    w.update_concealment();
    w.player_ai = true;
    w.set_seed(seed);
    w.begin(true);
    assert!((0..FORMATIONS)
        .filter(|&i| w.units[i].alive > 0)
        .all(|i| w.automated(i)));
    w
}
fn swap(id: usize) -> usize {
    (id + PER_SIDE) % FORMATIONS
}
fn compare(a: &World, b: &World) -> Option<String> {
    for i in 0..FORMATIONS {
        let x = &a.units[i];
        let y = &b.units[swap(i)];
        if x.withdrawn && y.withdrawn && x.alive == 0 && y.alive == 0 {
            continue;
        }
        macro_rules! check {($($f:ident),*)=>{$(if x.$f!=y.$f{return Some(format!("{}-{}",i,stringify!($f)));})*}}
        check!(
            alive, routed, withdrawn, role, shots, ammo, reload, angle, facing, morale, fatigue,
            hold, running, cohesion
        );
        if x.target != y.target.map(swap) {
            return Some(format!("{i}-target"));
        }
        if x.goal.dist(y.goal) > 0. {
            return Some(format!("{i}-goal"));
        }
        if x.position.dist(y.position) > 0. {
            return Some(format!("{i}-position"));
        }
    }
    if a.control[0] != b.control[1] || a.control[1] != b.control[0] {
        return Some("objective".into());
    }
    if a.rng != b.rng {
        return Some("rng".into());
    }
    None
}
fn pair(c: &Case, seed: u32, limit: u32) -> String {
    let mut a = deploy(c, seed, 0);
    let mut b = deploy(c, seed, 1);
    let mut diff = None;
    let mut switched = [0; 2];
    for tick in 1..=limit {
        for (flip, w) in [&a, &b].into_iter().enumerate() {
            if w.phase == 1 {
                for u in &w.units {
                    if let Some(&(_, _, target)) = u.gun_fire.front() {
                        if u.target.is_some()
                            && u.target != Some(target)
                            && w.units[target].alive > 0
                            && !w.units[target].routed
                            && !u.routed
                            && u.route.is_empty()
                        {
                            switched[flip] += 1;
                        }
                    }
                }
            }
        }
        if a.phase == 1 {
            a.step();
        }
        if b.phase == 1 {
            b.step();
        }
        if diff.is_none() {
            diff = compare(&a, &b).map(|d| format!("{tick}-{d}"));
        }
        if a.phase == 2 && b.phase == 2 {
            break;
        }
    }
    assert_eq!(a.phase, b.phase, "{} {}", c.0, seed);
    if a.phase == 2 {
        assert_eq!(a.winner, if b.winner == 2 { 2 } else { 1 - b.winner });
    }
    let mut out = String::new();
    let same = a
        .gun_events
        .iter()
        .copied()
        .eq(b.gun_events.iter().map(|&(t, i, v, n)| (t, swap(i), v, n)));
    for (flip, w) in [a, b].iter().enumerate() {
        let alive = |s: usize| {
            w.units
                .iter()
                .enumerate()
                .filter(|(i, _)| i / PER_SIDE == s ^ flip)
                .map(|(_, u)| u.alive)
                .sum::<usize>()
        };
        let winner = if w.phase != 2 {
            "limit"
        } else if w.winner == 2 {
            "draw"
        } else if w.winner == flip as i32 {
            "A"
        } else {
            "B"
        };
        let rounds: u32 = w.gun_events.iter().map(|e| e.3).sum();
        let volleys: u32 = w
            .units
            .iter()
            .filter(|u| u.kind == 3)
            .map(|u| u.shots)
            .sum();
        let mut times = vec![0; limit as usize + 1];
        for &(tick, _, _, n) in &w.gun_events {
            times[tick as usize] += n;
        }
        let peak = times.iter().max().unwrap();
        writeln!(
            out,
            "{},{seed},{flip},{winner},{},{},{},{volleys},{rounds},{peak},{same},{},{}",
            c.0,
            w.ticks,
            alive(0),
            alive(1),
            switched[flip],
            diff.as_deref().unwrap_or("-")
        )
        .unwrap();
    }
    out
}
#[test]
#[ignore = "multi-formation AI simulation"]
fn armies() {
    let seeds = std::env::var("SEEDS")
        .unwrap_or("4".into())
        .parse::<u32>()
        .unwrap();
    let limit = std::env::var("LIMIT")
        .unwrap_or("2700".into())
        .parse()
        .unwrap();
    let mut report=String::from("case,seed,flip,winner,ticks,aliveA,aliveB,volleys,bullets,peak,sameFire,redirectTicks,firstDiff\n");
    std::thread::scope(|scope| {
        let fresh = std::env::var_os("EXTRA").is_some();
        let jobs: Vec<_> = (if fresh { EXTRA } else { CASES })
            .iter()
            .map(|c| {
                scope.spawn(move || {
                    let mut rows = String::new();
                    for n in 1..=seeds {
                        rows.push_str(&pair(c, (n + if fresh { 100 } else { 0 }) * 93827, limit));
                    }
                    rows
                })
            })
            .collect();
        for j in jobs {
            report.push_str(&j.join().unwrap());
        }
    });
    if let Ok(path) = std::env::var("REPORT") {
        std::fs::write(path, &report).unwrap();
    }
    for row in report.lines().skip(1) {
        assert!(row.contains(",true,") && row.ends_with(",-"), "{row}");
    }
}

#[test]
fn reserves_and_scouts_follow_their_deployment() {
    for case in [&CASES[0], &CASES[3]] {
        let mut a = deploy(case, 1, 0);
        let mut b = deploy(case, 1, 1);
        for _ in 0..3 {
            a.step();
            b.step();
            assert_eq!(compare(&a, &b), None);
        }
    }
}

#[test]
fn final_firearm_sections_finish_before_advancing() {
    let mut w = deploy(&CASES[2], 1, 0);
    let id = 0;
    w.units[id].target = Some(PER_SIDE);
    w.units[id].hold = false;
    w.units[id].ammo = 0;
    w.units[id].gun_fire.push_back((10, 0, PER_SIDE));
    w.ticks = 1;
    w.orders();
    assert!(w.units[id].route.is_empty());
    w.units[id].gun_fire.clear();
    w.orders();
    assert!(!w.units[id].route.is_empty());
}

#[test]
fn ai_finishes_a_valid_volley_but_releases_a_routed_target() {
    let mut w = deploy(&CASES[2], 1, 0);
    let far = PER_SIDE + 1;
    w.units[0].target = Some(far);
    w.units[0].gun_fire.push_back((45, 0, far));
    w.ticks = 1;
    w.update_tactics();
    assert_eq!(w.units[0].target, Some(far));
    w.units[far].routed = true;
    w.ticks = 31;
    w.update_tactics();
    assert_ne!(w.units[0].target, Some(far));
}

#[test]
#[ignore = "matched weather replays"]
fn weather_replays() {
    let conditions = [
        ("clear", 0, 0, 0, 0),
        ("wind", 0, 2, 0, 0),
        ("light", 0, 0, 0, 1),
        ("snow", 0, 0, 0, 2),
        ("heavy", 0, 0, 0, 3),
        ("original", 0, 2, 0, 2),
        ("rain", 2, 0, 0, 0),
        ("fog", 0, 0, 3, 0),
    ];
    let path = std::env::var("REPORT");
    let first: u32 = std::env::var("FIRST")
        .unwrap_or("101".into())
        .parse()
        .unwrap();
    let traces = std::env::var_os("TRACE").is_some();
    let mut report=String::from("weather,seed,winner,seconds,firstHit,longestQuiet,quietFrom,bullets,lossA,lossB,peakFatigue,travel\n");
    std::thread::scope(|scope| {
        let jobs: Vec<_> = (first..first + 6)
            .map(|n| scope.spawn(move || weather_batch(n, conditions, traces)))
            .collect();

        for j in jobs {
            report.push_str(&j.join().unwrap());
        }
    });
    if let Ok(path) = path {
        std::fs::write(path, &report).unwrap();
    }
    assert!(!report.contains(",limit,"));
}

type WeatherCase = (&'static str, usize, usize, usize, usize);
fn weather_batch(n: u32, conditions: [WeatherCase; 8], traces: bool) -> String {
    let mut rows = String::new();
    for (name, rain, wind, fog, snow) in conditions {
        if std::env::var("ONLY").is_ok_and(|v| v != name) {
            continue;
        }
        let seed = n * 93827;
        let c = &EXTRA[1];
        // Exchange physical starting lines while keeping file order and weather.
        let reversed = Case(c.0, c.2, c.1, c.3, c.4, c.5, c.6);
        let case = if std::env::var_os("EXCHANGE_LINES").is_some() {
            &reversed
        } else {
            c
        };
        let mut w = deploy(case, seed, 0);
        w.set_weather(rain, wind, fog, snow, 1);
        w.update_concealment();
        let mut trace = String::new();
        let (mut last, mut first_hit, mut gap, mut from) = (0, 0, 0, 0);
        let (mut peak, mut travel) = (0f32, 0f32);
        let mut prev = 0.;
        for tick in 1..=18000 {
            let pos: [_; FORMATIONS] = std::array::from_fn(|i| w.units[i].position);
            w.step();
            let mut damage = 0.;
            for (i, u) in w.units.iter().enumerate() {
                damage += u.control.received;
                if u.withdrawn || u.alive == 0 || u.routed {
                    continue;
                }
                peak = peak.max(u.fatigue);
                travel += u.position.dist(pos[i]);
                if traces && tick % 300 == 0 {
                    writeln!(trace,"{} {i} k{} {} ({:.0},{:.0}) goal({:.0},{:.0}) r{} t{:?} role{} s{} ammo{} f{:.0} m{:.0} vis{} block{} dmg{:.0}",tick/30,u.kind,u.alive,u.position.x,u.position.z,u.goal.x,u.goal.z,u.route.len(),u.target,u.role,u.state,u.ammo,u.fatigue,u.morale,u.enemy_visible,u.blocked_fire,u.control.received).unwrap();
                }
            }
            if tick - last > gap {
                gap = tick - last;
                from = last;
            }
            if damage > prev {
                last = tick;
                if first_hit == 0 {
                    first_hit = tick;
                }
            }
            prev = damage;
            if w.phase == 2 {
                break;
            }
        }
        let loss = |side: usize| {
            EXTRA[1].1.len() * EXTRA[1].3
                - w.units[side * PER_SIDE..(side + 1) * PER_SIDE]
                    .iter()
                    .map(|u| u.alive)
                    .sum::<usize>()
        };
        let winner = if w.phase != 2 {
            "limit"
        } else if w.winner == 0 {
            "A"
        } else if w.winner == 1 {
            "B"
        } else {
            "draw"
        };
        writeln!(
            rows,
            "{name},{seed},{winner},{:.2},{:.2},{:.2},{:.2},{},{},{},{peak:.1},{travel:.0}",
            w.ticks as f32 / 30.,
            first_hit as f32 / 30.,
            gap as f32 / 30.,
            from as f32 / 30.,
            w.fired[3],
            loss(0),
            loss(1)
        )
        .unwrap();
        if traces {
            std::fs::write(format!("/tmp/wtrace-{name}-{n}"), trace).unwrap();
        }
    }
    rows
}

#[test]
fn gunmen_exchange_fire_but_make_space_for_melee_threats() {
    for kind in [3, 7] {
        let c = Case(
            "duel",
            &[3],
            if kind == 3 { &[3] } else { &[7] },
            20,
            1,
            0,
            25.,
        );
        let mut w = deploy(&c, 1, 0);
        // Keep a clear escape route behind the shooters.
        for id in [0, PER_SIDE] {
            let u = &mut w.units[id];
            u.position.x = -115.;
            u.goal = u.position;
            u.enemy_visible = true;
            for i in 0..20 {
                w.soldiers[id * PER_UNIT + i].p = slot(u, w.specs[u.kind], i);
            }
        }
        w.grid.rebuild(&w.soldiers);
        w.ticks = 1;
        w.update_tactics();
        assert_eq!(w.units[0].repositioning, kind == 7);
        if kind == 3 {
            assert_eq!(w.units[0].target, Some(PER_SIDE));
        }
    }
}

#[test]
fn gunmen_prefer_a_clear_lane_to_a_blocked_target() {
    let c = Case("lanes", &[3], &[7, 7], 20, 1, 0, 70.);
    let mut w = deploy(&c, 1, 0);
    // The rock centered on (-48,0) blocks the nearer target.
    for (id, x, z) in [
        (0, -48., 35.),
        (PER_SIDE, -48., -35.),
        (PER_SIDE + 1, 20., -15.),
    ] {
        let u = &mut w.units[id];
        u.position = Point { x, z };
        u.goal = u.position;
        for i in 0..20 {
            w.soldiers[id * PER_UNIT + i].p = slot(u, w.specs[u.kind], i);
        }
        u.enemy_visible = true;
    }
    w.grid.rebuild(&w.soldiers);
    w.units[0].target = Some(PER_SIDE);
    w.ticks = 1;
    w.update_tactics();
    assert_eq!(w.units[0].target, Some(PER_SIDE + 1));
}

#[test]
fn fog_scouts_leave_the_edge_after_an_enemy_escapes() {
    let mut w = deploy(&EXTRA[1], 1, 0);
    w.set_weather(0, 0, 3, 0, 1);
    let enemy = PER_SIDE;
    w.units[0].position = Point { x: 90., z: -140. };
    w.units[enemy].position = Point { x: 90., z: -159. };
    w.units[enemy].withdrawn = true;
    w.units[enemy].routed = true;
    w.units[enemy].last_known = w.units[enemy].position;
    w.units[enemy].last_seen = 1;
    w.update_concealment();
    assert!(!w.units[enemy].enemy_visible);
    for u in &mut w.units[PER_SIDE..] {
        u.enemy_visible = false;
    }
    w.ticks = 31;
    w.update_tactics();
    assert!(w.units[0].goal.dist(w.units[0].position) > 12.);
    assert_eq!(w.units[enemy].last_seen, 1);
}

#[path = "layout_trials.rs"]
mod layout_trials;
