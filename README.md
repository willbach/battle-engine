# Fieldwork · Browser battle engine

Command an army or watch two AI commanders fight at **Agincourt**. A Rust simulation runs in a Web Worker through WebAssembly. Three.js draws the battle in 3D. A 2D map gives you a view of the whole field.

**[Play Agincourt in 3D](https://willbach.github.io/battle-engine/)** · [Open the 2D map](https://willbach.github.io/battle-engine/agincourt.html?flat=1)

Play in your browser without installing anything. Choose **Watch battle** to see both armies fight, or pick England or France and press **Start** to take command.

## Your first battle

Select **Follow action** to track the fighting in 3D. Use **Reset** to switch sides or restart the battle.

| Army | Demo strength | Try this |
| --- | ---: | --- |
| England | 7,050 | Hold the line behind the stakes. Keep clear firing lanes for your longbows. |
| France | 14,500 | Move infantry toward the objective. Keep mounted troops clear of stakes and avoid crowding the approach. |

France must hold the objective alone for 10 consecutive seconds within 150 seconds of simulation time. The troop counts and deployments are scenario estimates. The demo uses modern [IGN elevation samples](https://geoservices.ign.fr/rgealti) and schematic woodland, mud and defenses.

| Control | Action |
| --- | --- |
| Select a group, then **Move** or **Attack** | Click a destination or target on the field. Orders can take time to arrive. |
| **View group** / **Overview** | Inspect a formation or return to the whole field. |
| W A S D or arrow keys | Pan. Hold Shift to move faster. |
| Q / E, R / F, Z / X | Orbit, tilt and zoom. The wheel also zooms. |
| **Pause** / **Resume** | Stop or continue the simulation. |

## Defend against cavalry

In a firearm scenario, select a group and choose **Square** under spacing. Use **Hold** and allow time for the ranks to form. Each formation needs at least 12 soldiers. The menu shows whether the group carries bayonets. Only the soldiers facing the target can fire from the square.

The outer rank on each of the four faces braces with fixed bayonets. The second rank supports the front. Each face can fire outward. Soldiers in close combat skip the shot. Each formation shares a reload timer and an ammunition count. Use **Bayonets only** to stop shooting and **Resume fire** to use muskets again. Both orders keep the square intact.

To deploy a prepared square, set `kind: 3`, `weaponId: "flintlock-musket"`, `sidearmId: "socket-bayonet"` and `square: true` on a scenario group. Omit `square` to start in line. The adaptive AI can order a square when it sees cavalry approach.

A steady bayonet square can stop a charge from any direction. Movement, disorder, low morale or exhaustion remove this protection. A line with bayonets can still use them in melee.

Dense forest cancels a mounted charge and resets the approach distance. Riders need a new run in clear ground. Groves halve the charge bonus. The standard maps use 35% mounted speed in dense forest and 55% in groves. Each rider uses the terrain under the horse. Trees also reduce mounted melee accuracy, damage and defence. Seasonal leaf cover affects visibility separately.

## Run locally

Install **Node.js 22.12 or newer** with npm. Use a recent desktop browser. The repository includes the compiled simulation, equipment tables, models, textures and demo scenario. You can run it without Rust, a database, API keys or a Fight Every Battle checkout.

```sh
git clone https://github.com/willbach/battle-engine.git
cd battle-engine
npm ci
npm run demo
```

The first build opens [Agincourt in 3D](http://127.0.0.1:4173/engine/agincourt.html). If the browser stays closed, open the address in the terminal and append `/engine/agincourt.html`. Use the [2D map](http://127.0.0.1:4173/engine/agincourt.html?flat=1) on slower devices. Stop the server with Ctrl+C. Run `npm run preview` to serve the same build again.

## Other ways to run Fieldwork

After a build, open these paths on the preview server.

| Path | View |
| --- | --- |
| `/` | Mixed armies. Change formations, weather and equipment before starting. |
| `/drill.html` | Inspect individual movement and attack animations. |
| `/engine/` | A small Canvas example that drives the simulation directly. |
| `/engine/agincourt.html` | The playable scenario, random terrain and JSON import/export. |

## Make a scenario

Use **Export** in the demo. Edit the JSON and use **Load JSON** to try it. Start with one change, such as a group's ammunition. The [bundled scenario](content/agincourt.json) includes the armies, formations, signals, height grid, terrain and victory conditions.

To embed a battle in a site, copy the built `dist/engine/` directory and follow the [browser API guide](packages/browser/README.md). Serve the files over localhost or HTTPS. Keep the worker, WebAssembly modules and assets on the same origin. Opening HTML directly from disk will block the worker.

### Adaptive orders

The scenario engine accepts an optional pair of doctrine names in army order. For example, add `"doctrines": ["Shield line", "Mounted wings"]` to the scenario JSON. Use `null` for a side that should keep its existing orders. Omit the field to keep both sides unchanged.

The supported names are Shield line, Deep ranks, Successive lines, Missile screen, Mounted wings, Shock charge, Pike blocks, Volley line, Column assault, Dispersed advance and Assault waves.

An AI commander checks visible threats, losses, fatigue and the objective every 45 ticks. Each side can redirect up to four formations per check. A formation waits at least 180 ticks between adaptive orders. The engine keeps manual orders, scheduled reserves, crossings and wall assignments under their existing controllers. Doctrine changes movement orders and running pace. It gives no damage or morale bonus.

In the scenario WASM module, `reaction_count(id)` counts adaptive orders since reset. `reaction_kind(id)` returns the last order. The codes are 0 for none, 1 for falling back, 2 for support, 3 for flanking, 4 for advancing and 5 for moving to a new firing position.

### Run a small scenario benchmark

For short scenarios, you can compile the same controller with fewer formation slots. The module reports its capacity through `formations_per_side()`. The loader rejects armies that exceed it. Keep this test module separate from the browser assets.

```sh
RUSTFLAGS="-Ctarget-feature=+simd128" BATTLE_FORMATIONS_PER_SIDE=10 cargo build --release --target wasm32-unknown-unknown -p battle-wasm --features battle-core/scenario-benchmark
```

This build supports ten formations per army. Use the same seeds, orders, terrain and rosters when you compare runs. Formation IDs on the second side start at the reported capacity. The standard scenario build starts the second side at 160.

## Development

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the sandbox with live reload at http://127.0.0.1:5173. |
| `npm run build` | Type-check the project and build the static site in `dist/`. |
| `npm test` | Test the bundled simulation and equipment catalogs in Node. |
| `npx playwright install chromium` | Install the browser for the smoke test once. |
| `npm run test:demo` | Test the built demo in 3D and 2D with external requests blocked. Run the build first. |

The default build uses only repository files and npm dependencies. Set `BATTLE_ATLAS` to a separate Atlas directory only when you intend to include its battlefield data in the output.

### Test dense combat

Use a browser with WebAssembly SIMD and WebGL 2. Run the tests one at a time. The camera test uses desktop Chrome by default.

```sh
npm run bundle:engine
BATTLE_CAMERA=dense node scripts/agincourt-camera.mjs test-results/dense
node scripts/bench-dense.mjs
```

Both tests start with 10,500 English and 14,500 French soldiers. Both armies use AI. Casualties reduce the count during play. The test changes the deployment in memory and leaves the public scenario unchanged.

The browser test follows close combat for 17 seconds. It counts visible WebGL draws once per refresh and reads completed simulation ticks separately. The test requires at least 30 frames in each full second and a 30 Hz simulation over the sample, rounded down to whole ticks. At least 80% of frames must show dense combat. The test saves frame times, tick reports and camera samples in `sample.json`.

The Node test reports mean simulation time in milliseconds per tick for each 300-tick window. It also reports a cumulative checksum of snapshots taken every 30 ticks. Pass a different WebAssembly file as the first argument to compare builds. Set `BATTLE_EXPECT_HASH` to a baseline checksum to check the final result.

The simulation checks four candidate positions at a time. It applies the corrections in the original order. The worker keeps a fixed 30 Hz clock. When ticks take too long, the 3D view reduces detail and limits interpolation to 40 FPS. A slow device can still fall behind.

### Changing the Rust simulation

Use Bash and Rust with the `wasm32-unknown-unknown` target. Run `npm run setup:rust` to install a toolchain under `.tools/`, or add the target to an existing installation with `rustup target add wasm32-unknown-unknown`.

- `npm run build:source` compiles all five soldier capacities and rebuilds the site.
- `npm run test:source` recompiles WebAssembly and runs the Rust and WebAssembly tests.

Rebuild the modules after changing Rust or the tables embedded by Rust. Commit the updated files under `apps/web/public/` with the source changes.

## Licensing

The original code uses the [MIT license](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.txt) for the model, motion, terrain and dependency credits.
