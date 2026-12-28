use std::{env, fs, path::PathBuf};
fn main() {
    println!("cargo:rerun-if-env-changed=BATTLE_FORMATIONS_PER_SIDE");
    let side: usize = env::var("BATTLE_FORMATIONS_PER_SIDE")
        .unwrap_or("10".into())
        .parse()
        .expect("formation count");
    assert!(
        [10, 20, 50, 125, 160].contains(&side),
        "supported formations per side: 10, 20, 50, 125, 160"
    );
    fs::write(
        PathBuf::from(env::var("OUT_DIR").unwrap()).join("capacity.rs"),
        format!(
            "pub const PER_SIDE: usize = {side};\npub const FORMATIONS: usize = PER_SIDE * 2;\n"
        ),
    )
    .unwrap();
}
