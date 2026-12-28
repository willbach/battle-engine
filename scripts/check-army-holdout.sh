#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/toolchain.sh
unset LAYOUT_AI_BASELINE ALL_LAYOUT_SEEDS
mkdir -p reports/army-plan
ARMY_PLAN=1 LAYOUT_MAP=5 SEEDS=12 FIRST=501 LAYOUT_AI_DUEL=1 FLIP=1 \
  REPORT="$PWD/reports/army-plan/ridge-holdout.csv" \
  cargo test --release -p battle-core layout_trials::layouts -- --ignored --nocapture
