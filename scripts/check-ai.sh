#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$0")/toolchain.sh"
cargo run --release -p battle-core --example ai_battles -- "$@"
