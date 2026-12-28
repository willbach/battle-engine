#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/toolchain.sh
unset FIRST LAYOUT_AI_BASELINE
mkdir -p reports/terrain-ai
for field in flat 0 1 2 3 4 5; do
  echo "AI comparison on $field"
  LAYOUT_MAP="$field" ALL_LAYOUT_SEEDS=1 LAYOUT_AI_DUEL=1 FLIP=1 \
    REPORT="$PWD/reports/terrain-ai/duel-$field.csv" \
    cargo test --release -p battle-core layout_trials::layouts -- --ignored --nocapture
done
unset ALL_LAYOUT_SEEDS
LAYOUT_MAP=5 SEEDS=12 FIRST=401 LAYOUT_AI_DUEL=1 FLIP=1 \
  REPORT="$PWD/reports/terrain-ai/ridge-fresh.csv" \
  cargo test --release -p battle-core layout_trials::layouts -- --ignored --nocapture
