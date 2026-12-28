use battle_core::*;
fn main() {
    println!("seed,seconds,phase,allied_alive,enemy_alive,allied_routed");
    for seed in [1, 7, 17, 43, 99, 2027] {
        let mut w = World::new();
        w.set_seed(seed);
        for id in 0..20 {
            assert!(w.configure(id, 10));
        }
        w.begin(true);
        for id in 0..10 {
            w.attack(id, id + 10);
        }
        for _ in 0..1800 {
            if w.phase == 2 {
                break;
            }
            w.step();
        }
        let alive = |side: usize| {
            w.units[side * 10..side * 10 + 10]
                .iter()
                .map(|u| u.alive)
                .sum::<usize>()
        };
        println!(
            "{seed},{:.1},{},{},{},{}",
            w.combat_ticks as f32 / 30.,
            w.phase,
            alive(0),
            alive(1),
            w.units[..10].iter().filter(|u| u.routed).count()
        );
    }
}
