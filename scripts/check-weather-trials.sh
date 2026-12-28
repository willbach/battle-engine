#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/toolchain.sh
unset ONLY TRACE EXCHANGE_LINES EXTRA
for first in 101 201; do
  name=after
  if [[ "$first" == 201 ]]; then name=fresh-after; fi
  FIRST="$first" REPORT="$PWD/reports/weather/$name.csv" cargo test --release -p battle-core army_trials::weather_replays -- --ignored --nocapture
done
EXCHANGE_LINES=1 ONLY=original FIRST=101 REPORT="$PWD/reports/weather/exchanged.csv" \
  cargo test --release -p battle-core army_trials::weather_replays -- --ignored --nocapture
EXTRA=1 SEEDS=6 LIMIT=18000 REPORT="$PWD/reports/weather/swaps.csv" \
  cargo test --release -p battle-core army_trials::armies -- --ignored --nocapture
python3 scripts/report-weather.py
