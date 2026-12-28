# Seven game updates — 15 September 2026

This pass adds the seven requested improvements to the procedural game.

| Area | Change |
| --- | --- |
| Battle AI | Auto battle runs the same tactical AI on both sides. Direct orders take control of selected formations. Target scoring considers nearby enemy strength, support, shields, and weapon matchups. Each group of ten formations can keep a reserve. Existing flank routes, ranged protection, and withdrawal rules remain active. |
| Combat animation | Melee arm and weapon motion uses each soldier's attack timer. Shield blocks have a separate event and pose. Health loss causes a short hit reaction. Fallen soldiers move through a fall transition. Reduced motion disables recoil and falls. |
| Formation control | Formations turn toward the next route segment before advancing. Close ranks turn slowly. Large group orders use multiple rows. Group positions shift together at field edges. The preview shows individual soldier slots. Existing collision avoidance and route recovery remain active. |
| Morale feedback | The panel reads eight factors from the simulation. It shows training, command support, casualties, fatigue, shock, flank pressure, nearby routs, and recent losses. Wavering units produce a warning. The panel gives recovery advice. |
| Unit variants | Each of the 11 weapon profiles has militia, regular, and elite versions. The 33 choices have different attack, defense, stamina, morale, armor, reload time, and costs. Shield size remains separate. Variant weapons use the correct weather, projectile, and rendering rules. |
| Sound | Procedural footsteps, hoofbeats, volleys, shield impacts, and order cues use Web Audio. The new sound layer has a limit of 12 active voices. Sounds use stereo position. Sound is off until enabled. |
| Larger armies | The build creates capacities of 2,000, 4,000, and 10,000 soldier slots. Formation counts, snapshot offsets, controls, rosters, equipment instances, and projectile buffers use that capacity. The UI has a capacity selector. Changing capacity resets the field. |

## Training rules

Regular units keep their previous values. Militia units have 75% attack and defense, 85% stamina, 10 fewer morale points, two fewer armor points, and 15% longer reload times. Their cost is 70% of the regular cost. Elite units have 125% attack and defense, 120% stamina, 12 more morale points, three more armor points, and 10% shorter reload times. Their cost is 145% of the regular cost. Armor cannot be below zero. Morale cannot exceed 95. Costs round to whole points.

Training does not change range, projectile armor penetration, or default shield size. Shield costs still apply when the player changes shield size. These are initial balance values.

## Results

The full browser suite passed 18 tests. It skipped one optional audit. The native suite passed 91 tests. The WASM suite passed 16 tests. Eight final browser checks also passed after the layout and speed-feedback fixes. The production build passed. The browser capacity checks used Chromium with WebGPU on this machine.

| Soldier slots | Browser frame time, p95 | Skipped ticks at 1× | Slowest WASM scenario, p95 |
| --- | --- | --- | --- |
| 2,000 | 17.5 ms | 0 | 2.3 ms |
| 4,000 | 17.5 ms | 0 | 5.3 ms |
| 10,000 | 17.6 ms | 0 | 15.3 ms |

The browser check measured ten seconds per size. The WASM checks ran up to 60 simulated seconds per scenario. Three steps in the 4,000-slot crossbow check exceeded 33 ms. No steps in the 10,000-slot checks exceeded 33 ms. These samples do not establish a frame-time guarantee.

The 10,000-slot bow check reached 2,127 projectiles in flight. The old 1,024-projectile buffer would be too small for that case. The new 10,000-slot build has space for 5,120 projectiles.

The weather stress check used 10,000 slots, heavy rain, wind, fog, and snow, a close camera, and 4× speed. It found a simulation speed limit. The final sample ran at 2.36× actual speed, with 481 skipped ticks and a 19.4 ms frame time at the 95th percentile. Use 1× for large battles on this device. The UI shows a device-limit message when the simulation cannot maintain the requested speed. See [the stress measurements](large-stress.json).

The AI won 10 of 12 tests against the nearest-visible-target baseline. It won six of six from the north side and four of six from the south side. Both losses used the mixed roster. The tests use two rosters and three seeds. This is a small sample. Map and deployment effects still need wider balance testing. These results do not measure performance against human players or prove an improvement over every earlier AI build.

See [browser measurements](browser-capacity.json), [WASM measurements](wasm-capacity.json), [paired AI results](paired-ai.csv), and [browser tests](browser-tests.log).

## Repeat the checks

```sh
npm run build
bash scripts/test-rust.sh
node --test tests/wasm.test.mjs
LARGE_AUDIT=1 npx playwright test
LARGE_STRESS=1 npx playwright test tests/browser/large-stress.spec.ts
node scripts/audit-seven.mjs
source scripts/toolchain.sh
cargo run --release -p battle-core --example paired_ai
```

The browser capacity check requires actual draw calls. It measures ten seconds after startup. The WASM audit runs up to 60 seconds of simulated combat for infantry, crossbows, and bows at each capacity. The AI audit uses the same map, roster, and seed with the AI on each side in turn. Its opponent selects the nearest visible enemy. These checks do not establish performance on other devices or AI strength against skilled players.

Animation and sound use procedural assets. No recorded voice lines or production character models were added. Battles above 10,000 slots are not supported by this build.
