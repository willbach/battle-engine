#!/usr/bin/env bash
source "$(dirname "$0")/toolchain.sh"
rustup component add rustfmt
cargo fmt --all
