# Performance at 4× — 15 September 2026

The 10,000-soldier browser stress test ran 15.8% faster after this change. It still did not reach the requested 4× speed.

| Measurement | Before | After |
| --- | --- | --- |
| Actual battle speed | 2.63× | 3.05× |
| Simulation ticks in about ten seconds | 792 | 918 |
| Skipped ticks | 403 | 282 |
| Frame time, 95th percentile | 18.1 ms | 18.3 ms |
| WASM step time, mean in the matched test | 9.85 ms | 8.76 ms |

The browser tests used the same renderer, map, infantry preset, close camera, and heavy rain, wind, fog, and snow. The before test loaded the saved old WASM file through a browser request override. Each browser measurement covers about ten seconds after startup. Timing can vary with device load and battle state. The WASM test compares matching ticks instead of matching wall time.

## Changes

- The spatial index stores each army separately. Enemy queries skip allied soldiers.
- The index tracks occupied cells and rows. Rebuilds clear used cells. Queries skip empty cells.
- Collision queries use tighter cell bounds and skip earlier soldier IDs before calling the collision check.
- Axis bounds reject distant candidates before a square-root distance calculation.
- An optional native profiler records time spent in each simulation stage. Normal builds do not include the profiler.

The original profile put most time in soldier movement and collision separation. The optimization keeps the 30 Hz simulation rate, all three collision passes, AI rules, damage, and morale rules. It does not reduce troop count or visual quality.

## Validation

The old and new WASM snapshots matched byte for byte after every tick in three 1,200-tick tests: 2,000 infantry, 2,000 crossbowmen, and 10,000 mixed infantry with heavy weather. See [the matching-state measurements](comparison.json).

The Rust suite passed 92 tests. The WASM suite passed 16 tests. The browser stress test passed. The TypeScript check and production build passed. Browser regression results are in [the test log](browser-regression.log).

## Repeat the checks

```sh
npm run build
bash scripts/test-rust.sh
node --test tests/wasm.test.mjs
LARGE_STRESS=1 BATTLE_AUDIT_DIR=docs/performance-4x-2026-09-15 npx playwright test tests/browser/large-stress.spec.ts
node scripts/compare-performance.mjs /path/to/saved/previous/wasm/files
source scripts/toolchain.sh
BATTLE_FORMATIONS_PER_SIDE=50 cargo run --release -p battle-core --features profile --example profile
```

For a browser comparison, set `BATTLE_BASELINE_DIR` to the saved WASM directory. Set `BATTLE_AUDIT_LABEL` to keep each sample in a separate file. The directory must contain `battle-10000.wasm`. The matching-state script also needs `battle.wasm`.

Full 4× requires 120 simulation steps each second. The matched 10,000-soldier test averaged 8.76 ms per step, above the 8.33 ms budget before snapshot and browser overhead. The next substantial improvement needs less work per soldier or faster processing of collision pairs. Raising the catch-up limit alone does not remove this CPU cost.
