//! Fixed formation-count capacity audit. Changes troop count only in this harness.
use battle_core::*;
use std::time::Instant;
fn main() {
    println!("scenario,start,end,p50_ms,p95_ms,p99_ms,max_ms,samples,over_33ms,peak_projectiles");
    for scenario in ["march", "melee", "crossbows"] {
        for count in [25, 50, 75, 100] {
            let mut w = World::new();
            let kind = if scenario == "crossbows" { 10 } else { 0 };
            w.specs[kind].count = count;
            for id in 0..FORMATIONS {
                w.configure(id, kind);
            }
            if scenario != "march" {
                w.begin(true);
                for id in 0..10 {
                    w.attack(id, id + 10);
                }
            } else {
                for id in 0..FORMATIONS {
                    w.command(
                        id,
                        (id % 5) as f32 * 43. - 86.,
                        if id < 10 { -65. } else { 65. },
                        if id < 10 { 0. } else { std::f32::consts::PI },
                        10,
                    );
                }
            }
            let mut samples = Vec::new();
            let mut peak = 0;
            let mut snapshot = vec![0.; SNAPSHOT_FLOATS];
            for _ in 0..2700 {
                if w.phase == 2 {
                    break;
                }
                let start = Instant::now();
                w.step();
                w.snapshot(&mut snapshot);
                samples.push(start.elapsed().as_secs_f64() * 1000.);
                peak = peak.max(w.projectiles.len());
                assert!(snapshot.iter().all(|v| v.is_finite()));
            }
            let over = samples.iter().filter(|&&v| v > 33.333).count();
            samples.sort_by(f64::total_cmp);
            let end = w.soldiers.iter().filter(|s| s.hp > 0.).count();
            let n = samples.len();
            println!(
                "{scenario},{},{end},{:.3},{:.3},{:.3},{:.3},{n},{over},{peak}",
                count * 20,
                samples[n / 2],
                samples[n * 95 / 100],
                samples[n * 99 / 100],
                samples[n - 1]
            );
        }
    }
}
