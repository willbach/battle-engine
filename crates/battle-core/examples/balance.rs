use battle_core::*;
use std::time::Instant;
fn duel(a: usize, b: usize, brace: bool) -> (usize, usize, u32) {
    let mut w = World::new();
    for s in &mut w.soldiers {
        s.hp = 0.;
    }
    for u in &mut w.units {
        u.alive = 0;
    }
    w.units[0].position = Point { x: -115., z: 35. };
    w.units[10].position = Point { x: -115., z: -35. };
    w.configure(0, a);
    w.configure(10, b);
    w.begin(false);
    w.attack(0, 10);
    w.attack(10, 0);
    if brace {
        w.hold(0);
    }
    for _ in 0..3600 {
        w.step();
        if w.phase == 2 {
            break;
        }
    }
    (w.units[0].alive, w.units[10].alive, w.ticks)
}
fn main() {
    println!("# Balance and performance report\n\nEach duel uses one formation per side, clear weather, and the same random seed. The limit is 120 simulation seconds. Results are a baseline, not a claim that all matchups are balanced.\n\n| Matchup | First alive | Second alive | Seconds |\n| --- | ---: | ---: | ---: |");
    for (name, a, b, brace) in [
        ("Braced spears / cavalry", 0, 1, true),
        ("Swords / cavalry", 7, 1, false),
        ("Axes / swords", 8, 7, false),
        ("Two-handed axes / swords", 9, 7, false),
        ("Pikes / swords", 6, 7, false),
        ("Archers / gunmen", 2, 3, false),
        ("Cannon / catapult", 4, 5, false),
    ] {
        let (a, b, t) = duel(a, b, brace);
        println!("| {name} | {a} | {b} | {:.1} |", t as f32 / 30.);
    }
    println!("\n## Full-capacity battle\n");
    let mut w = World::new();
    for id in 0..20 {
        w.configure(id, 0);
    }
    w.begin(true);
    for id in 0..10 {
        w.attack(id, id + 10);
    }
    let mut times = Vec::new();
    for _ in 0..1800 {
        let start = Instant::now();
        w.step();
        times.push(start.elapsed().as_secs_f64() * 1000.);
        assert!(w
            .soldiers
            .iter()
            .all(|s| s.p.x.is_finite() && s.p.z.is_finite()));
    }
    times.sort_by(|a, b| a.total_cmp(b));
    println!("The test used 2,000 starting troops and 1,800 steps. Native release mean: {:.3} ms. Native release p95: {:.3} ms. Peak projectiles are limited to {}. Browser rendering is measured separately.\n",times.iter().sum::<f64>()/times.len() as f64,times[times.len()*95/100],PROJECTILE_CAP);
}
