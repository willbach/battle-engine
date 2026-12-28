#!/usr/bin/env bash
source "$(dirname "$0")/toolchain.sh"
mkdir -p .tools
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs -o .tools/rustup-init.sh
export CARGO_HOME="$BATTLE_ROOT/.tools/cargo"
export RUSTUP_HOME="$BATTLE_ROOT/.tools/rustup"
sh .tools/rustup-init.sh -y --no-modify-path --profile minimal --default-toolchain stable --target wasm32-unknown-unknown
