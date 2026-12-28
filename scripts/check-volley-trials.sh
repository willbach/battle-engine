#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/toolchain.sh
mkdir -p reports/volley
unset VOLLEY EXTRA TRACE_VOLLEY
run_trials() {
  FIRST="$2" TRIALS="$3" REPORT="$PWD/reports/volley/$1.csv" \
    cargo test --release -p battle-core kit_trials::equipment_matrix -- --ignored --nocapture
}
run_trials main 101 10
EXTRA=1 run_trials sizes 101 6
VOLLEY=1 run_trials range 101 10
VOLLEY=1 run_trials fresh 501 20
python3 scripts/report-volleys.py
