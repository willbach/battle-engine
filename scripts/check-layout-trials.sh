#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/toolchain.sh
unset FLIP LAYOUT_AI_BASELINE LAYOUT_MAP ALL_LAYOUT_SEEDS LAYOUT_AI_DUEL
run_layouts() {
  FIRST="$1" SEEDS=6 REPORT="$PWD/reports/layouts/$2.csv" \
    cargo test --release -p battle-core layout_trials::layouts -- --ignored --nocapture
}
FLIP=1 run_layouts 101 after
run_layouts 301 fresh-after
python3 scripts/report-layouts.py
