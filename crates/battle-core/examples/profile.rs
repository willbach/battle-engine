use battle_core::*;
fn main() {
    let agincourt = std::env::args().any(|a| a == "--agincourt");
    if agincourt {
        let mut data: serde_json::Value =
            serde_json::from_slice(include_bytes!("../../../content/agincourt.json")).unwrap();
        for group in data["groups"].as_array_mut().unwrap() {
            if group["side"] == 0 {
                group["size"] = if group["kind"] == 2 {
                    75.into()
                } else {
                    51.into()
                };
            }
        }
        assert!(scenario::load(&serde_json::to_vec(&data).unwrap()));
    }
    let mut w = World::new();
    if !agincourt {
        let roster = [0, 6, 7, 8, 9, 0, 6, 7, 2, 3];
        for id in 0..FORMATIONS {
            w.configure(id, roster[id % 10]);
        }
        w.set_weather(3, 3, 3, 3, 1);
    }
    w.begin(true);
    w.player_ai = true;
    if agincourt {
        for _ in 0..600 {
            w.step();
        }
        w.profile.fill(0.);
    }
    let ticks = if agincourt { 300 } else { 1200 };
    for _ in 0..ticks {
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
        println!("{name},{:.4}", w.profile[i] * 1000. / ticks as f64);
    }
}
