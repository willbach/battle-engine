# Gameplay update — 2026-09-15

This update addresses the animation, visibility, morale, and rendering-validation issues from the gameplay audit. The limit remains 20 formations and 2,000 soldier slots.

## Changes

Bodies, limbs, and weapons now use the same interpolated soldier positions. Rotation follows the shortest path across the angle boundary. Limb phase uses interpolated simulation time. Walking animation uses each soldier's displacement. A soldier that stops does not continue the walking cycle because another soldier in the formation is moving.

Weapons use the arm pose and rotate around a shoulder pivot. Horses have animated legs. Cannon recoil and catapult arm movement respond to firing events. Distant and low-quality views retain a simpler leg animation. The renderer submits only active limb and horse-leg instances. Reduced motion remains available.

Close-range banners are smaller. The Compact view button hides secondary panels while keeping army cards, basic orders, and speed controls available. Press it again to restore the full controls.

Missile fear now scales with damage after armor. Zero damage adds no missile fear. The added fear is one quarter of the configured shock multiplied by the damage-to-health fraction, limited to one. Shields reduce damage before this calculation. Flank pressure, casualties, nearby routing, and command support still affect morale.

Startup now requires sustained scene drawing before the loading screen closes. An empty WebGPU renderer falls back to WebGL during startup. A later drawing failure stops the render loop, pauses the simulation, and shows an error. It does not silently restart the battle. The capacity test rejects a renderer with no draw calls. Playwright now uses Chromium's current headless mode. The old headless shell produced a blank WebGPU battlefield on this host.

## Validation

The production build and TypeScript checks passed. All 87 native tests and 16 WASM tests passed after the combat change. Browser tests passed for procedural animation, angle interpolation, compact view, movement, orders, combat, and battle completion. The WebGL smoke test passed during development. The final animation and pose tests passed on the current Chromium test renderer.

Six seeded crossbow battles lasted 51–54 simulated seconds. The losing army retained 720–757 soldiers out of 1,000. All six used the same scripted player orders against the enemy AI. These runs check the early-routing problem. They do not establish equal AI strength or balanced starting positions. See `morale.csv`.

The initial current-Chromium gameplay run competed with a software-rendered test. It recorded skipped ticks. Its screenshot confirms that the battlefield renders, but its timings are not an isolated performance result. The separate capacity run is recorded alongside this document.

## Limits

The animations remain procedural. This update does not add detailed character rigs or motion-capture assets. It does not raise the army limit or establish capacity on other devices. The software-rendered WebGL test path remains slow on this host.

## Final capacity run

The capacity test passed on the current Chromium WebGPU renderer. Screenshots confirm that the battlefield was drawn. The following frame timings are sampled observations, not a guarantee for other hardware.

| Scenario | Frame p95 | Skipped ticks |
| --- | ---: | ---: |
| 480 siege | 17.3 ms | 0 |
| cavalry roster | 17.4 ms | 0 |
| 1536 mixed | 17.6 ms | 0 |
| 2000 infantry | 17.6 ms | 0 |
| 2000 crossbows | 17.5 ms | 0 |
| 2000 infantry heavy weather 4x | 17.3 ms | 0 |
