#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/toolchain.sh
mkdir -p reports/armies
unset EXTRA
run_armies() {
  REPORT="$PWD/reports/armies/$1.csv" SEEDS="$2" LIMIT="$3" \
    cargo test --release -p battle-core army_trials::armies -- --ignored --nocapture
}
run_armies after 8 5400
run_armies extended 8 10800
EXTRA=1 run_armies new 6 7200
EXTRA=1 run_armies new-long 6 18000
python3 scripts/report-armies.py
