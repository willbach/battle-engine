//! Reproducible black-box evaluation against visible-target scripted opponents.
use battle_core::*;
fn main() {
    let args: Vec<String> = std::env::args().collect();
    let strong = args.iter().any(|a| a == "--strong-opponent");
    let outnumbered = args.iter().any(|a| a == "--outnumbered");
    let all_maps = args.iter().any(|a| a == "--all-maps");
    let weather_level: usize = args
        .iter()
        .find_map(|a| a.strip_prefix("--weather="))
        .map(|v| v.parse().expect("weather must be 0 to 3"))
        .unwrap_or(0);
    assert!(weather_level <= 3);
    let reverse = args.iter().any(|a| a == "--reverse");
    let seconds: u32 = args
        .iter()
        .find_map(|a| a.strip_prefix("--seconds="))
        .map(|s| s.parse().expect("seconds must be an integer"))
        .unwrap_or(180);
    assert!(
        (1..=900).contains(&seconds),
        "seconds must be between 1 and 900"
    );
    let stress = std::env::args().any(|a| a == "--stress");
    let trace = std::env::args().any(|a| a == "--trace");
    let full = std::env::args().any(|a| a == "--full");
    println!("scenario,map,seed,result,seconds,ai_alive,opponent_alive,ai_ranged_melee_seconds");
    let cases = if stress {
        vec![
            ("storm_siege", [0, 1, 4, 5], false, 0),
            ("storm_axes", [8, 9, 2, 3], false, 1),
        ]
    } else {
        vec![
            ("mixed_rush", [0, 7, 1, 2], false, 0),
            ("pike_line", [6, 6, 2, 3], true, 0),
            ("ranged_rush", [2, 3, 7, 1], false, 0),
            ("control", [0, 7, 1, 2], false, 1),
        ]
    };
    for (name, roster, hold, objective) in cases {
        if args
            .iter()
            .find_map(|a| a.strip_prefix("--case="))
            .is_some_and(|c| c != name)
        {
            continue;
        }
        for map in 0..if all_maps { 6 } else { 3 } {
            for seed in if full {
                [43, 271, 2027]
            } else {
                [17, 101, 997]
            } {
                if trace
                    && (name != if stress { "storm_siege" } else { "pike_line" }
                        || map != 0
                        || seed != if full { 43 } else { 17 })
                {
                    continue;
                }
                let mut w = World::new();
                for s in &mut w.soldiers {
                    s.hp = 0.;
                }
                for u in &mut w.units {
                    u.alive = 0;
                }
                w.setup(map, 2, objective);
                w.set_seed(seed);
                if weather_level > 0 {
                    w.set_weather(
                        weather_level,
                        weather_level,
                        weather_level,
                        weather_level,
                        map % 4,
                    );
                }
                if stress {
                    w.set_weather(3, 3, 3, 3, map % 4);
                }
                let count = if full { 10 } else { 4 };
                for side in 0..2 {
                    for slot in 0..count {
                        if outnumbered && side == 1 && slot >= count - 2 {
                            continue;
                        }
                        let kind = roster[slot % roster.len()];
                        let id = side * 10 + slot;
                        w.units[id].position = Point {
                            x: if full {
                                -86. + (slot % 5) as f32 * 43.
                            } else {
                                -105. + slot as f32 * 65.
                            },
                            z: (if side == 0 { 1. } else { -1. }) * (90. + (slot / 5) as f32 * 28.),
                        };
                        if reverse {
                            w.units[id].position = w.units[id].position.mul(-1.);
                            w.units[id].angle += std::f32::consts::PI;
                            w.units[id].facing = w.units[id].angle;
                        }
                        if !w.configure(id, kind) {
                            // New cover layouts can require a different cavalry deployment lane.
                            let mut placed = false;
                            for x in [-125., -90., 0., 90., 125.] {
                                w.units[id].position.x = x;
                                if w.configure(id, kind) {
                                    placed = true;
                                    break;
                                }
                            }
                            assert!(placed, "no valid deployment lane");
                        }
                        if strong && side == 0 && w.specs[kind].range == 0. {
                            w.set_density(id, 2);
                        }
                    }
                }
                w.begin(true);
                if hold {
                    for id in 0..count {
                        w.hold(id);
                    }
                }
                let mut exposure = 0.;
                for tick in 0..seconds * 30 {
                    if strong && tick % 30 == 0 {
                        w.rally(0);
                    }
                    if tick % 30 == 0 && !hold {
                        for id in 0..count {
                            if w.units[id].alive == 0 || w.units[id].routed {
                                continue;
                            }
                            let target = (10..10 + count)
                                .filter(|&j| {
                                    w.units[j].alive > 0
                                        && !w.units[j].routed
                                        && w.units[j].enemy_visible
                                })
                                .min_by(|&a, &b| {
                                    w.units[id]
                                        .position
                                        .dist(w.units[a].position)
                                        .total_cmp(&w.units[id].position.dist(w.units[b].position))
                                });
                            if let Some(t) = target {
                                if strong
                                    && w.specs[w.units[id].kind].range > 0.
                                    && w.units[id].ammo > 0
                                    && w.units[id].position.dist(w.units[t].position)
                                        < w.specs[w.units[id].kind].range * 0.95
                                {
                                    w.hold(id);
                                    w.units[id].target = Some(t);
                                    continue;
                                }
                                if w.units[id].target != Some(t) {
                                    w.attack(id, t);
                                }
                            } else if w.units[id].route.is_empty() {
                                w.search(id);
                            }
                        }
                    }
                    w.step();
                    if trace && tick % 900 == 899 {
                        for id in 10..10 + count {
                            let u = &w.units[id];
                            eprintln!("t={} id={} pos={:?} target={:?} ammo={} morale={:.0} blocked={} route={}",tick/30+1,id,u.position,u.target,u.ammo,u.morale,u.blocked_fire,u.route.len());
                        }
                    }
                    for id in 10..10 + count {
                        if w.specs[w.units[id].kind].range > 0. && w.units[id].state == 2 {
                            exposure += 1. / 30.;
                        }
                    }
                    assert!(w
                        .soldiers
                        .iter()
                        .all(|s| s.p.x.is_finite() && s.p.z.is_finite()));
                    if w.phase == 2 {
                        break;
                    }
                }
                if trace {
                    for id in (0..count).chain(10..10 + count) {
                        let u = &w.units[id];
                        eprintln!("{id}: pos {:?} goal {:?} route {} target {:?} alive {} ammo {} morale {} fatigue {} blocked {}",u.position,u.goal,u.route.len(),u.target,u.alive,u.ammo,u.morale,u.fatigue,u.blocked_fire);
                    }
                }
                let result = if w.phase != 2 {
                    "timeout"
                } else if w.winner == 1 {
                    "win"
                } else if w.winner == 0 {
                    "loss"
                } else {
                    "draw"
                };
                println!(
                    "{name},{map},{seed},{result},{:.1},{},{},{exposure:.1}",
                    w.ticks as f32 / 30.,
                    w.units[10..].iter().map(|u| u.alive).sum::<usize>(),
                    w.units[..10].iter().map(|u| u.alive).sum::<usize>()
                );
            }
        }
    }
}
