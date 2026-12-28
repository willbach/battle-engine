#!/usr/bin/env bash
# Run from the engine repository. Defaults to an isolated report directory.
set -euo pipefail
source "$(dirname "$0")/toolchain.sh"
directory="${1:-target/agincourt-audit}"
mkdir -p "$directory"
BATTLE_FORMATIONS_PER_SIDE=160 cargo build --release --example agincourt_audit --features audit
run_batch() {
  local name="$1"
  shift
  target/release/examples/agincourt_audit "$@" > "$directory/$name.tmp"
  node scripts/summarize-agincourt.mjs "$directory/$name.tmp"
  mv "$directory/$name.tmp" "$directory/$name.jsonl"
}
run_batch reserves {1..12}
node scripts/compare-reserves.mjs reports/agincourt/march.jsonl "$directory/reserves.jsonl"
run_batch reserves-validation 1415 104729 20261223 123456789
run_batch reserves-fresh 3119 4729 6833 7757 9043 9851
# A replay of one validation seed supplies group diagnostics. Do not double-count it.
target/release/examples/agincourt_audit --trace 123456789 > "$directory/replay.tmp" 2> "$directory/trace.tmp"
grep -Fxq -f "$directory/replay.tmp" "$directory/reserves-validation.jsonl"
mv "$directory/trace.tmp" "$directory/reserves-trace.csv"
rm "$directory/replay.tmp"
