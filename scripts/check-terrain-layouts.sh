#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/toolchain.sh
unset FLIP LAYOUT_AI_DUEL
mkdir -p reports/terrain-layouts
for field in flat 0 1 2 3 4 5; do
  echo "Running field $field"
  LAYOUT_AI_BASELINE=1 LAYOUT_MAP="$field" ALL_LAYOUT_SEEDS=1 REPORT="$PWD/reports/terrain-layouts/$field.csv" \
    cargo test --release -p battle-core layout_trials::layouts -- --ignored --nocapture
done
python3 scripts/report-terrain-layouts.py
