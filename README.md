# Fieldwork

A browser battle engine with a Rust/WASM simulation and a Three.js renderer. The current build supports infantry, cavalry, archers, crossbowmen, gunmen, artillery, and catapults.

Combat includes soldier collision avoidance, melee, charges, armor, ranged volleys, friendly fire, morale, routing, rallying, and battle results. The default mixed armies have 768 troops each. The March test uses the selected soldier capacity.

The combat design uses Shogun 2 as a reference. Its balance values and formulas are original to this prototype. See `docs/combat-design.md` for the references and rules.

Use **Capacity** to select 2,000, 4,000, 10,000, or 25,000 soldier slots. Changing capacity resets the field. Each weapon type has militia, regular, and elite versions. Shield size remains a separate choice. The default size is 2,000. See the [seven-update report](docs/seven-updates-2026-09-15/README.md) for measured limits.

## Use the standalone engine

The original Fieldwork code uses the [MIT license](LICENSE). See [dependency notices](THIRD_PARTY_NOTICES.txt) for third-party components. The project can run locally without a package registry release.

Run `npm run build` and then `npm run preview`. Open the printed address for the full game. Open `/engine/` on the same server for the standalone 2D monitor. Copy `dist/engine/` into another static site to use the simulation without Three.js. See the [browser API](packages/browser/README.md) and [engine comparison and benchmark](docs/browser-engine.md).

## Agincourt

Open `/engine/agincourt.html` on the preview server. Choose England or France. Drag to orbit and scroll to zoom. Select a group and use **View group** for a close view. Use **Export** and **Load JSON** for custom scenarios. Each dot represents one soldier. See the [scenario notes](packages/browser/README.md#agincourt) for data sources, controls and limits.

## Inspect unit animations

Open `/drill.html` to play or scrub a drill. Select a formation and press **View ranks** in the main game. The [motion inventory](docs/unit-animations.md) lists the implemented movements, visual limits and proposed animations.

## Start a battle

Choose Spearmen, Pikemen, Swordsmen, Axemen, or Two-handed Axemen in the deployment menu. The original mounted and ranged types remain available. Use **Formation density** to choose Loose, Standard, or Close spacing. The unit panel shows equipment bonuses and formation readiness. See [equipment and formation rules](docs/equipment-and-formations.md).

Select a unit card. Use the type selector and **Set type** to change that formation during deployment. Click **Start battle** to fight the enemy AI. Right-click an enemy to attack it. Use **Auto battle** to make both armies fight while you inspect the simulation.

Select **Walk** to preserve stamina or **Run** to move faster. Running uses stamina. Standing still restores it slowly. Exhausted units switch to walking.

Hold infantry to brace against frontal cavalry charges. Give cavalry room to build speed. Keep a clear lane for gunmen. Select a ranged unit to see its range circle. Cannon shots use a low arc. Catapults use a higher, slower arc.

Use **Weather** to combine rain, wind, fog, and snow at Light, Medium, or Heavy levels. The panel shows active penalties. See [weather rules](docs/weather.md).

## Run locally

Requirements: Node.js 22 or later, npm, and Rust with the `wasm32-unknown-unknown` target.

```sh
npm ci
# Use this command if you need a repository-local Rust installation:
npm run setup:rust
npm run build:wasm
npm run dev
```

Open http://127.0.0.1:5173. Use http://127.0.0.1:5173/?webgl to force the WebGL 2 backend.

The setup script installs Rust under `.tools/`. It does not change shell startup files. If you use an existing Rust installation, run `rustup target add wasm32-unknown-unknown` instead. Rebuild WASM after a Rust source or unit-definition change. Vite updates TypeScript and CSS during development.

## Controls

| Input                                       | Action                                                            |
| ------------------------------------------- | ----------------------------------------------------------------- |
| Click a banner, soldier group, or unit card | Select a formation                                                |
| Drag with the left button                   | Select formations inside the box                                  |
| Hold Shift during selection                 | Add or remove formations                                          |
| Right-click the ground                      | Move selected formations                                          |
| Right-click an enemy                        | Attack the enemy formation                                        |
| Drag with the right button                  | Set the destination line, width, and facing                       |
| Width slider                                | Set the column count for the next order                           |
| WASD                                        | Pan the camera                                                    |
| Mouse wheel                                 | Zoom                                                              |
| Drag with the middle button                 | Orbit the camera                                                  |
| Space                                       | Pause or resume                                                   |
| H                                           | Hold position                                                     |
| Escape                                      | Clear selection                                                   |
| Advance                                     | Move selected formations forward; select all if none are selected |
| Start battle                                | Begin combat against the enemy AI                                 |
| Auto battle                                 | Start combat with tactical AI on both sides               |
| Fire at will                                | Enable or disable automatic ranged targets                        |
| Rally                                       | Rally troops near the command banner when the area is clear       |
| March test                                  | Reset the field and move infantry at the selected capacity  |
| Reset field                                 | Restore the starting positions and normal speed                   |

Click the battlefield to give it keyboard focus. A hidden browser tab pauses the simulation. Use a speed button to resume.

## Checks

```sh
npm run build
npm test
npx playwright install chromium
npm run test:browser
```

`npm test` rebuilds WASM. It checks the native Rust core and the compiled WASM interface. Browser tests check both backend paths, deployment changes, orders, pause, hold, reset, formation width, attacks, casualties, and ammunition display. Playwright saves screenshots under `test-results/`.

The production app is written to `dist/`. Serve that directory over HTTP. Use HTTPS for a remote WebGPU deployment. No server API, database, authentication service, or shared memory is required. Fonts ship with the app.

## Layout

- `crates/battle-core`: simulation, route search, and native tests.
- `crates/battle-wasm`: versioned exports and snapshot storage.
- `packages/protocol`: worker commands and snapshot constants.
- `apps/web/src`: field rendering, input, interface, and worker.
- `tests`: WASM integration tests and browser tests.
- `docs`: architecture, measurements, and next stages.

## Current limits

- The models are simple procedural assets. There is no skeletal animation or synchronized duel system.
- The local collision solver can show brief compression and jitter in dense fighting. It is not a full crowd planner.
- Unit balance is an initial playable model. It is not an exact copy of Shogun 2.
- The enemy AI uses flanks, reserves, formation density, retreat rules, and objective allocation. Held pike lines and severe weather need further balance work. See [current completion checks](docs/completion-checklist.md) and [earlier AI evaluation](docs/ai-iteration-2.md).
- Destructible buildings, siege walls, campaign systems, and multiplayer are not included.
- Same-build deterministic replay is tested. Cross-platform lockstep is not guaranteed.
- Desktop mouse and keyboard are the main controls. Browser test coverage is recorded in [completion checks](docs/completion-checklist.md). Touch controls are not included.

See `docs/combat-design.md`, `docs/architecture.md`, and `docs/performance.md` for the rules and verification results.

## Battle setup and tactics

Use **Battle setup** to choose either army, a battlefield, difficulty, and objective. Use **Search** to check cover. Use **Ambush / hold fire** to prepare a concealed attack. Queue movement with Shift-right-click. Save formation groups with Ctrl+1–5.

See [battle rules](docs/tactics.md) and the [balance and performance baseline](docs/balance-report.md). Run `bash scripts/check-balance.sh` to repeat the baseline.

Run `bash scripts/check-ai.sh` for seeded AI battles. Add `--full` for full armies or `--stress` for severe weather.

## Extended battle tools

**Battle tools** contains attack-move, guard, skirmish, group pace, route and cover previews, replay files, saved rosters, army budgets, weather plans, sound, quality settings, interface size, key settings, and the tutorial. **Battle setup** has six maps and seven objectives. See the [game guide](docs/game-guide.md) for rules and limits.

The [completion checklist](docs/completion-checklist.md) records the implementation and validation for the game-wide improvement pass. Earlier performance and balance documents are dated measurements.
