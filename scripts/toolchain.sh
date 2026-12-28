#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
BATTLE_ROOT="$(pwd -P)"
if [ -x "$BATTLE_ROOT/.tools/cargo/bin/cargo" ]; then
  export CARGO_HOME="$BATTLE_ROOT/.tools/cargo"
  export RUSTUP_HOME="$BATTLE_ROOT/.tools/rustup"
  export PATH="$CARGO_HOME/bin:$PATH"
fi
