#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/toolchain.sh
unset FLIP FIRST SEEDS LAYOUT_AI_DUEL LAYOUT_AI_BASELINE ALL_LAYOUT_SEEDS
export ARMY_PLAN=1
mkdir -p reports/army-plan
trial(){
  echo "Starting $1"
  REPORT="$PWD/reports/army-plan/$1.csv" cargo test --release -p battle-core layout_trials::layouts -- --ignored --nocapture
}
for field in 5 flat 0 1 2 3 4; do
  export LAYOUT_MAP="$field"
  ALL_LAYOUT_SEEDS=1 LAYOUT_AI_DUEL=1 FLIP=1 trial "duel-$field"
  if [[ "$field" == 5 ]]; then
    SEEDS=12 FIRST=401 LAYOUT_AI_DUEL=1 FLIP=1 trial ridge-fresh
  fi
  ALL_LAYOUT_SEEDS=1 trial "$field"
done
scripts/check-army-holdout.sh
python3 scripts/report-army-plan.py
