use battle_core::*;
fn main() {
    let mut w = World::new();
    let roster = [0, 6, 7, 8, 9, 0, 6, 7, 2, 3];
    for id in 0..FORMATIONS {
        w.configure(id, roster[id % 10]);
    }
    w.set_weather(3, 3, 3, 3, 1);
    w.begin(true);
    w.player_ai = true;
    for _ in 0..1200 {
        w.step();
    }
    for (i, name) in [
        "counts",
        "concealment",
        "tactics",
        "controls",
        "orders",
        "formations",
        "soldiers",
        "separation",
        "cohesion",
        "melee",
        "shoot",
        "flight",
        "damage",
        "morale",
        "outcome",
    ]
    .iter()
    .enumerate()
    {
        println!("{name},{:.4}", w.profile[i] * 1000. / 1200.);
    }
}
