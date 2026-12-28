#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/toolchain.sh
unset FLIP LAYOUT_AI_BASELINE LAYOUT_AI_DUEL
mkdir -p reports/terrain-ai
for field in 1 5 flat 0 2 3 4; do
  echo "Running field $field"
  LAYOUT_MAP="$field" ALL_LAYOUT_SEEDS=1 REPORT="$PWD/reports/terrain-ai/$field.csv" \
    cargo test --release -p battle-core layout_trials::layouts -- --ignored --nocapture
done
scripts/check-terrain-duels.sh
python3 scripts/report-terrain-ai.py
