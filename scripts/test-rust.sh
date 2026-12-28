#!/usr/bin/env bash
source "$(dirname "$0")/toolchain.sh"
cargo test -p battle-core
