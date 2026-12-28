//! Side-swapped tests against a visible-target, nearest-enemy baseline.
use battle_core::*;
fn main() {
    println!("scenario,seed,ai_side,winner,seconds,ai_alive,baseline_alive");
    for (name, roster) in [
        ("mixed", [0, 7, 1, 2, 8, 10, 3, 6, 4, 5]),
        ("pike_support", [6, 6, 7, 0, 8, 2, 10, 2, 3, 7]),
    ] {
        for seed in [17, 101, 997] {
            for ai_side in 0..2 {
                let mut w = World::new();
                w.setup(0, 2, 0);
                w.set_seed(seed);
                for id in 0..FORMATIONS {
                    if !w.configure(id, roster[id % 10]) {
                        assert!(w.configure(id, 0));
                    }
                }
                // Both runs use the same deployment and roster. Only the AI side changes.
                w.begin(ai_side == 1);
                w.player_ai = ai_side == 0;
                let baseline = 1 - ai_side;
                for tick in 0..5400 {
                    if tick % 30 == 0 {
                        for id in baseline * PER_SIDE..(baseline + 1) * PER_SIDE {
                            if w.units[id].routed || w.units[id].alive == 0 {
                                continue;
                            }
                            let target = (ai_side * PER_SIDE..(ai_side + 1) * PER_SIDE)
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
                                if w.units[id].target != Some(t) {
                                    w.attack(id, t);
                                }
                            } else if w.units[id].route.is_empty() {
                                w.search(id);
                            }
                        }
                    }
                    w.step();
                    if w.phase == 2 {
                        break;
                    }
                }
                let alive = |side: usize| {
                    w.units[side * PER_SIDE..(side + 1) * PER_SIDE]
                        .iter()
                        .filter(|u| !u.withdrawn)
                        .map(|u| u.alive)
                        .sum::<usize>()
                };
                println!(
                    "{name},{seed},{ai_side},{},{:.1},{},{}",
                    w.winner,
                    w.combat_ticks as f32 / 30.,
                    alive(ai_side),
                    alive(baseline)
                );
            }
        }
    }
}
