# Gameplay and capacity audit — 2026-09-15

The game supports 20 formations and 2,000 soldier slots. This audit did not establish a performance limit above that size. Larger battles require changes to the fixed simulation, snapshot, worker, selection, and rendering layouts.

## Test conditions

Host: Apple M4 with 24 GiB of memory. Node.js: 22.12.0. Native tests used a release build. The visible tests used the Codex in-app browser with WebGPU. Automated tests used Chromium through Playwright at 1440 × 1000.

The native sweep used 20 formations with 25, 50, 75, or 100 troops each. It tested movement, melee, and crossbow combat for up to 2,700 updates. Measurements stop when the battle ends. It changed troop counts only inside the test harness. It did not change game balance data. Each timing includes the update and snapshot. These runs shared the host with functional tests. They are local observations, not isolated hardware benchmarks.

The WASM sweep used the current game binary and supported roster changes. Different roster types have different workloads. The cavalry roster contained 1,320 troops because three cavalry conversions were rejected on forbidden ground. It was not a pure cavalry army. Memory figures cover WASM linear memory only.

## Simulation measurements

| WASM roster                               | Starting soldiers | Update + snapshot p95 | Maximum update + snapshot | Samples above 33.3 ms |
| ----------------------------------------- | ----------------: | --------------------: | ------------------------: | --------------------: |
| Siege                                     |               480 |               0.45 ms |                   1.93 ms |                     0 |
| Cavalry request with rejected conversions |             1,320 |               1.51 ms |                   7.89 ms |                     0 |
| Mixed                                     |             1,536 |               2.79 ms |                   7.16 ms |                     0 |
| Infantry                                  |             2,000 |               4.85 ms |                  26.03 ms |                     0 |
| Crossbows                                 |             2,000 |               5.02 ms |                  35.93 ms |                     1 |

At 30 simulation updates per second, an update has a 33.3 ms budget. At 4× speed, the average budget is 8.33 ms per update. The crossbow maximum exceeded the normal budget once. The simulation did not crash or produce nonfinite snapshots. This does not establish a stutter-free guarantee.

In the native sweep, the 2,000-soldier p95 was 2.24 ms for movement, 2.16 ms for melee, and 2.05 ms for crossbows. No native sample exceeded 33.3 ms. Native timings do not measure WASM, rendering, worker transfer, or interface work.

## Visible rendering

A visible 2,000-soldier march showed about 60 FPS, 17.6 ms frame p95, and no skipped ticks. A close melee view showed about 60 FPS with 1,765 survivors and a 3.28 ms displayed simulation time. The screenshots showed troops and terrain. These are short observations on this host.

A visible run with 2,000 infantry, heavy rain, wind, fog, and snow, and 4× speed reached a result after 67 simulated seconds. It reported zero skipped ticks. The result screen showed 1,264 survivors, about 60 FPS, and 18.8 ms frame p95. That final frame sample does not measure the whole battle.

Do not use the headless WebGPU frame times as rendering evidence. Its screenshots show a blank battlefield while the interface reports about 60 FPS and zero draw calls. The simulation and controls still run. The saved `headless-invalid.json` marks these measurements as invalid. The new capacity check requires draw calls before it measures performance. Screenshot review is still required.

## Gaps, in priority order

1. **Rendering test coverage.** The existing functional checks can pass while the battlefield is blank. Capture renderer errors, check visible pixels, and test GPU initialization and fallback. The new draw-call check detects the observed failure. It does not prove that all geometry is correct.
2. **Animation timing.** Bodies interpolate between snapshots. Limbs, horses, and weapons use the latest simulation positions. Limb phase uses whole simulation ticks. Use one interpolated pose and time for each soldier. Interpolate rotation across angle wrap. Keep pause and replay deterministic.
3. **Weapon and horse animation.** Infantry has procedural limb motion for movement, melee, firing, and reloading. The animation test confirms that these poses change. Weapons do not follow the arm pose. Horse legs are fixed geometry. Add attached weapon poses, a horse gait, and distinct reload and siege actions.
4. **Morale balance.** In the visible crossbow-only battle, the player army routed after about 15 seconds with 932 of 1,000 troops alive. The enemy retained 994. This is one observed run, not a statistical balance result. Audit missile shock per hit, command effects, and routing spread before tuning values. Add repeated tests with reversed sides.
5. **Battle visibility.** Large banners cover nearby melee. The lower panels also occupy much of the close view. Reduce banner size at close range, separate overlapping labels, and provide a compact battle interface.
6. **Animation detail and foot sliding.** The default camera distance disables limb detail. Low quality also hides limbs. Movement animation uses formation movement state rather than each soldier's displacement. Use individual speed for gait and keep a cheaper animation at distance.
7. **Scaling architecture.** Rendering allocates for 2,000 soldiers even when armies are smaller. Limbs reserve 8,000 instances. Many loops and team boundaries use fixed counts. Replace these assumptions before testing 4,000 or 10,000 soldiers. Keep active instance lists and add measured distance-based detail.

I recommend keeping the current 2,000-soldier limit while correcting rendering validation, animation timing, and morale behavior. The audit did not find a sustained simulation throughput failure below this limit. It also did not prove smooth rendering on all browsers or devices.

## Validation and changes

Six of the eight initial functional tests passed. Both weather cases failed because the test still expected speed before shield weight. The expected speed was corrected from 4.0 to 3.6. Both weather cases then passed. The animation pose test passed. The new capacity guard failed as intended on the blank headless renderer. Its failure is saved in `render-guard.log`. TypeScript checking passed. No combat rules or production rendering code changed in this audit.

The functional tests cover selection, deployment, movement, width, pause, combat, battle results, weather, setup, groups, search, ambush, crossbow equipment, saved armies, replays, and game tools. They do not prove visible WebGPU rendering.

## Repeat

```bash
source scripts/toolchain.sh
cargo run --release -p battle-core --example capacity
node scripts/benchmark-wasm.mjs
npx playwright test tests/browser/battle.spec.ts tests/browser/crossbows.spec.ts tests/browser/game-tools.spec.ts tests/browser/animation.spec.ts
CAPACITY_AUDIT=1 npx playwright test tests/browser/capacity.spec.ts
```

Run performance tests separately from compilation and other GPU tests. Review the captured battlefield images. Reject measurements if the renderer is blank. Test longer battles and more hardware before setting a general capacity target.
