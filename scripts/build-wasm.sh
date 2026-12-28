#!/usr/bin/env bash
set -e
source "$(dirname "$0")/toolchain.sh"
# The browser engine uses four-wide collision and avoidance checks.
export RUSTFLAGS="${RUSTFLAGS:-} -Ctarget-feature=+simd128"
mkdir -p apps/web/public
for capacity in 2000 4000 10000 25000 32000; do
  BATTLE_FORMATIONS_PER_SIDE=$((capacity / 200)) cargo build --release --target wasm32-unknown-unknown -p battle-wasm
  suffix="-$capacity"
  if [ "$capacity" = 2000 ]; then suffix=""; fi
  cp target/wasm32-unknown-unknown/release/battle_wasm.wasm "apps/web/public/battle$suffix.wasm"
done
