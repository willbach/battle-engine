# Fieldwork browser engine

Serve this directory over localhost or HTTPS. Open its index page for a 2D AI battle. The example uses Canvas. The engine requires no renderer, server API or shared memory. The host and worker must use the same origin. Keep the WASM files next to worker.js.

## Embed a battle

Copy the built `dist/engine` folder into your static site. Run this code from a module on the host page.

```js
import { createBattle } from "./engine/fieldwork.js";

const battle = createBattle({
  size: 10000,
  onFrame({ tick, meta, soldiers, formations, stepMs, dropped }) {
    // All four Float32Array views expire on return. Draw or copy selected data now.
    if (tick % 30 === 0) console.log(meta[3], meta[4], stepMs, dropped);
  },
  onEvent(event) { console.log(event); }
});
const layout = await battle.ready;
const ids = Array.from({ length: layout.formations }, (_, i) => i);
battle.send({type:"configure", ids, kind:0});
battle.send({type:"begin", ai:true, both:true});
battle.send({type:"speed", value:1});
window.addEventListener("pagehide", () => battle.close(), {once:true});
```

Each call creates one worker. Start with 2,000, 4,000, 10,000 or 25,000 slots. The worker starts paused. Await `ready` before sending commands. Formations have up to 100 soldiers. Reduced rosters can leave empty slots. The mixed deployment uses fewer troops than the capacity. The example fills every slot with spearmen. The two sides occupy consecutive halves of the formation array. Formation IDs start at zero.

## Commands

| Purpose | Example object |
| --- | --- |
| Equip armor after unit setup | `{type:"protection",ids:[0],defenses:["gambeson","kettle-hat",null,"pavise",null]}` |
| Equip during deployment | `{type:"configure",ids:[0],kind:2,weaponId:"english-longbow",sidearmId:"sword"}` |
| Configure before combat | `{type:"configure", ids:[0,1], kind:2, count:40}` |
| Draw sidearms | `{type:"melee", ids:[0], enabled:true}` |
| Set spacing | `{type:"density", ids:[0], density:2}` |
| Walk | `{type:"pace", ids:[0], running:false}` |
| AI opponent with human control of the first army | `{type:"begin", ai:true}` |
| Move | `{type:"move", ids:[0], x:10, z:30, facing:0, columns:10}` |
| Attack | `{type:"attack", ids:[0], target:layout.perSide}` |
| Ambush | `{type:"ambush", ids:[0]}` |
| Hold | `{type:"hold", ids:[0]}` |
| Pause | `{type:"speed", value:0}` |
| Resume | `{type:"speed", value:1}` |
| Restart deployment | `{type:"reset"}` |
| Request replay | `{type:"save-replay"}` |

Omit `count` for full strength. Historical scenarios set their own counts. Use 0 for Loose, 1 for Standard, and 2 for Close. Close forces Walk. Bow and crossbow troops must draw sidearms before they can close ranks. Send `melee` with `enabled:false` to restore ranged fire. The snapshot reports weapon mode in `meleeModes` and initial strength at offset 34 in each formation record.

The ready value includes `types`, `unitStride`, `perSide`, `size` and the protocol version. Use `layout.types` for equipment IDs. See `packages/protocol/index.ts` in the source for the other commands. The client handles buffer recycling. The callback receives notices, errors, route previews and replay files through `onEvent`. The client does not apply fog of war to raw data. Apply visibility rules in the host before showing enemy positions.

## Snapshots

Each snapshot contains views with offsets relative to their own start. Soldier records have eight floats. The fields are X, Z, facing, formation ID, health fraction, equipment ID, action timer and rout flag. Skip records with zero health. Formation records have 40 floats. The first seven are X, Z, facing, columns, movement flag, equipment ID and survivors. See the architecture guide for the rest. The first eight metadata values give phase, winner, projectile count, first and second army survivors, impacts, rally cooldown and tick. Phase 2 means the battle ended.

The worker updates at 30 ticks per simulated second. The browser can receive fewer snapshots than ticks. The callback must finish synchronously. To retain data, copy only the fields you need. Use `battle.close()` when leaving the page. A startup error rejects `ready`. Each battle needs its own memory. Start with one worker on lower-power devices.

## Agincourt

Select **Watch battle** to let the simulation control both armies. In 3D, **Follow action** tracks an individual soldier and looks for a new subject every five simulation seconds. **View group** frames the selected group. **Overview** returns to the full field. Pause the battle to inspect the soldiers. Drag to orbit and scroll to zoom.

The near view uses shared geometry for up to 1,500 visible articulated figures. The renderer uses the distance each soldier travels to animate steps. It uses combat events for strikes, blocks and bow releases. It estimates the direction of a strike from nearby opponents. The renderer uses simpler figures beyond 22 field units from the camera target. The equipment illustrates the Agincourt roster. Other rosters can reuse these models.

Open `agincourt.html` for 3D or `agincourt.html?flat=1` for 2D. Use `createBattle({ scenario: "agincourt", onFrame })` for a custom view. The preset has 160 formation slots per side. It uses 156 English and 158 French formations. Count active soldiers from the snapshot. The 32,000 storage slots include unused space. The scenario fixes the roster. Set `ai: true` in the begin command for a French advance. The second line moves after 12 seconds. English units hold and fire automatically.

The bundled content/agincourt.json supplies the eight groups, ammunition, signal parameters, ground and objective. The importer samples the tactical map at one engine unit per cell. It stretches the field to fit ranks. The exact ranks, troop types, combat ratings and deployment offsets are game settings. The Agincourt view uses modern IGN RGE ALTI elevation samples bundled with the scenario. The site covers a 1,200 m square. Each map unit represents 3.75 m. The game retains its original combat distances and schematic troop positions. The simulation samples the same heights for visibility and projectile flight. Mud slows movement and increases fatigue. Stakes stop mounted formation centers and cancel charges. Soldiers at the front can extend beyond the center. The simulation tests control at formation centers. Snapshot metadata field 17 gives consecutive seconds of French control.

The page sends orders after a delay in simulation time. Select a group and a signal. Move and Attack require a map click. Attack targets the nearest visible enemy formation to that point. Retreat moves the group toward its own edge. A courier always arrives. Signal range and melee affect other orders. The page uses a repeatable sequence for delivery checks. It models clear weather and omits the atlas standard and relay rules. Direct SDK commands take effect immediately.

Run `node scripts/import-agincourt.mjs [path-to-atlas-command-directory]` in the source repo to refresh the data. The build uses the checked-in JSON. Run `npm run build` and then `node scripts/install-agincourt.mjs` to update the sibling atlas. Serve the atlas over localhost or HTTPS.

## Load a battle

Use Export for an example file. The loader accepts a JSON object and creates a new worker. It sends the scenario to Rust before the first snapshot. Reset keeps that scenario. A different scenario needs a new worker. No Rust build is necessary for new battle files.

```js
import { createBattle } from "./fieldwork.js";
import { generate, validate } from "./terrain.js";
const source = await (await fetch("./agincourt.json")).json();
const scenario = validate({ ...source, ...generate("spring", 1) });
const session = createBattle({ scenario, onFrame(frame) {} });
await session.ready;
session.send({ type: "begin", ai: true });
session.send({ type: "speed", value: 1 });
```

- The view uses title, armies, hq and signals. The worker uses groups, objective, ground and heights. The terrain library supplies movement speeds. Each view reads snapshots from the same API.
- Each group has a label, side (0 or 1), kind (unit type ID), count of formations, size per formation, ammunition and columns. Type 11 is reserved. Groups of one type can have different sizes. They share the ammunition setting. Each side can have 160 formations of up to 100 soldiers. The viewer has simplified models for archers, riders and foot soldiers.
- The layout array contains lane count, center x, first z, lane interval and row interval. The field extends from −160 to 160 on both axes. Positive z points toward the defender. An optional advance on side 1 gives a tick, dx and dz for an automatic order.
- This version supports one objective. The attacker must occupy a zone alone for hold seconds before the limit expires. Objective and headquarters coordinates use the atlas grid. Convert them to the map with x = 2.5 × (atlas y − 70) and z = 1.1 × (125 − atlas x).
- Ground contains 321 rows of 321 surface codes. Heights contains 81 × 81 samples in row order at four-unit intervals. Both start at the minimum x and z. See terrain.js for the code table. The engine detects straight and curved bridges and fords. Each bridge must have two ends and no branches. Place junctions on land. Friendly units reserve all crossings along an island chain together. They move in single file on curves and island chains. They form ranks again on the far bank. Separate crossings can carry traffic at the same time.
- The generator accepts a seed and region index. The nine land presets keep space for the Agincourt deployment. The open sea preset is for viewing only. Generated examples use landscape keywords and procedural relief. The atlas can also supply modern elevation grids through separate relief files. They cannot establish historical geography.

Run `node --test tests/terrain.test.mjs` and `node scripts/check-terrain.mjs` after the build to check terrain generation, camera controls and scenario loading.

### Morale and rallying

Each frame includes leaders, rallySeconds, resolve and rallyConditions. The first two arrays use the army index. The last two arrays use the formation index. The command `send({ type: "rally", side: 1 })` requests a rally for the second army. The default side is 0.

Resolve codes are 0 for inactive, 1 for steady, 2 for shaken, 3 for wavering, 4 for routing and 5 for shattered. Shaken and wavering formations recover cohesion more slowly. Routing formations discard pending commands and flee. A successful rally stops their flight and puts them on hold. At 5 morale or less, or below 18% strength, the formation cannot return. A routed formation cannot recover morale without its leader.

Rally condition codes are 0 for ineligible, 1 for eligible, 2 for exhaustion, 3 for excessive distance, 4 for enemy pressure and 5 for an unavailable leader. Check the army cooldown separately. The leader travels with the formation closest to the initial headquarters in a loaded scenario. A successful rally adds up to 30 morale and removes up to 25 shock. It consumes 45 seconds of cooldown. A failed rally consumes none.

Agincourt overrides the default rally settings. Its leader has a radius of 72 field units. The cooldown lasts 25 seconds. The AI waits for an eligible formation below 38 morale or in flight. One action still helps all eligible nearby formations. You can set `rally.radius`, `rally.cooldownSeconds` and `rally.aiTrigger` together in a scenario. Omit the rally object to use the original settings.

Run `bash scripts/audit-agincourt.sh` from the engine repository to compare the original rules with the current scenario. See [Agincourt simulation results](../../reports/agincourt/README.md).

## Terrain study

Open `landscape.html` on the same static server. The viewer uses the terrain renderer from the 3D atlas. It does not import character models or run a battle. Choose a map and a camera preset. Drag to orbit, use the wheel to zoom, and press H to hide or restore the toolbar. Inspect surface finds an example of a surface on the current map. Use New seed to regenerate a region. The Agincourt option uses the supplied Agincourt record.

For a reproducible view use `landscape.html?region=2&seed=Alder&view=hill`. Regions 0–9 follow the order in terrain.js. Region 10 opens Agincourt. Use near, hill or map for the view. Add &clean to hide the toolbar.

The central grid uses the original heights and surface codes. Outside it the renderer adds a decorative horizon. The extra ridges, trees, buildings and ground cover are illustrative. No one surveyed their individual positions. These objects do not change pathfinding or collision. The renderer uses camera-facing vegetation, static shadows and sky reflections. The generated coast uses one shoreline per row. The viewer requires WebGL 2.

Run `node scripts/terrain-camera.mjs` from the engine repository after building the portable engine. The script captures each camera preset, checks coverage of the surface codes, and measures a camera pan. It writes the results to reports/terrain by default. Keep the land directory and THIRD_PARTY_NOTICES.txt with the renderer.

## Woodland and lighting

Use **Trees** in the terrain study to see the four views of each species. Each view is a separate generated illustration. The renderer blends adjacent views when you orbit. These are camera-facing images. A close orbit can show changes in the branches. The default broadleaf is English oak. The default conifer is Norway spruce.

The woodland selector changes the visual layer. It does not change cover, collision, elevation or movement. The local mix uses the surface codes. Groves favor Scots pine, field maple and oak. Forests favor Norway spruce, field maple and beech. The generator uses separate blends for wet, alpine, coastal and winter areas. These blends are design choices for illustration. They do not reconstruct historical vegetation.

For comparison use region 8 with the same seed. The query accepts forest=auto, sparse, dense, deciduous and coniferous. The last two select pure oak and pure spruce. A fixed seed generates the same patches, openings and tree orientations. Species mix more often near patch boundaries. The seed for each 22 m cell supplies a dominant species. The renderer varies the height and width of individual trees.

The land directory includes 8 canopy sheets. Each sheet contains two species with four portraits each. The order follows woodland.js. To repack one sheet use node scripts/pack-canopy.mjs 0 input.png from the engine root. The command needs FFmpeg and cwebp. Supply a transparent sheet with four columns and two rows.

The renderer calculates a directional depth map once for buildings and rocks. It projects tree silhouettes into the ground texture. The river, wetland and coast use a separate reflection pass at close range. The pass uses the zero elevation plane of these generated regions. Sky reflections remain at long range. The scene uses a fixed sun direction.

## 3D navigation

Pan with WASD or the arrow keys. Hold Shift to move faster. Use Q/E to orbit, R/F to raise or lower the view and Z/X or +/- to zoom. Drag to orbit, drag with the right mouse button to pan or scroll to zoom. The camera follows the ground and clears large rocks. It can pass through trees and buildings.

In the terrain viewer, press 1 for ground level, 2 for the hillside or 3 for the aerial view. Home returns to the hillside. Press H to toggle the toolbar. Press ? for help and Escape to close it.

## Cover in playable scenarios

The engine checks each active soldier. At least 90% of a formation must qualify. Surface f is thick forest. Surface o is a grove. Surface q is tall grass. Crops and reeds use the tall grass rule. Ordinary grass provides no cover. The scenario validator converts woodland to f or o for explicit dense or sparse forestStyle settings. The terrain study alone runs no simulation.

Light infantry in light armor can walk in suitable cover. Medium troops can hide in groves or tall grass when stationary and can walk in thick forest. Heavy troops must stop in thick forest. Cavalry needs woodland. Artillery cannot hide. The base detection distances are 14 metres in forest, 26 in groves and 38 in tall grass. Multiply by 0.85 for light load or 1.25 for heavy load. Light infantry also uses a factor of 0.75. Cavalry uses 1.35. Weather limits sight. Combat reveals troops for 8 seconds.

Formation fields 22 and 23 report concealment and enemy visibility. Field 24 reports 6 for hidden and 7 for detected in cover. Spectators receive the full view. The browser filters the display buffer locally. The underlying simulation snapshot contains both armies.

## Ambush

Ambush stops movement and holds fire. Select Attack to release it. Hold cancels the order. The atlas permits preparation orders before deployment ends. In battle the order uses a Hold signal and its delivery delay.

All formations prepare automatically after 90 consecutive hidden combat ticks. The first volley must leave cover while the attacker is still hidden. A melee formation can cross the detection radius if it already has a target within 40 metres. It has 5 seconds to reach that same target. Contact or incoming damage removes readiness. A successful ambush starts a 30 second cooldown.

The defender loses 18 morale from the front, 30 from the flank or 42 from the rear. The strongest attack sets the penalty for 6 seconds. Other morale effects still apply. The normal morale check handles routs. Formation fields 29, 30 and 38 report hold fire for ambush, remaining surprise seconds and attacker cooldown seconds. The contactStatus mask 4 indicates readiness.

## AI ambushes

On normal and hard difficulty, the AI checks visible enemy movement twice per second. It uses initial facing until it has two position samples. It searches for infantry positions within 32 metres in thick forest, groves and tall grass. It checks armor, rank spacing, travel time, detection distance and a clear route or firing lane. The planner assigns one formation per five active formations, rounded up, with a maximum of six at once. Leaders and reserves awaiting scripted orders keep their tasks.

The AI waits for concealment and an exposed flank or rear. Shooters prefer to let the enemy pass. A second visible column can present an earlier opening. Melee troops must reach contact before the defender turns to get the full flank or rear penalty. A failed setup releases the formation and restores any previous movement goal. The planner stops waiting after 40 seconds.

To observe the planner, open agincourt.html?region=8 and select Watch battle. Select an army to see its counts. Formation field 36 reports 6 for moving to cover, 7 for waiting and 8 for attacking from ambush. Run node scripts/cover-check.mjs after building the portable engine to check both views.

## Uphill movement

The engine measures the hill angle from horizontal. At the limit or above it, units cannot gain elevation on that face. They can move along the contour or downhill if the surface permits movement. Diagonal movement cannot bypass the limit. These angles are game settings.

| Unit category | Light load | Medium load | Heavy load |
| --- | ---: | ---: | ---: |
| Infantry | 45° | 40° | 35° |
| Cavalry | 30° | 25° | 20° |
| Siege equipment | 18° | 15° | 12° |

The unit type sets the initial load. Custom body armor makes the engine use the combined burden of the equipped defenses. Archers and gunners use the infantry limits. Artillery and catapults use the siege limits.

The engine samples the height difference across each metre of the simulation grid on both axes. It stores the slopes for later use. Route previews and movement orders use the same limits. The planner searches for a gentler route. An empty preview means that the planner found no route. Individual soldiers can follow the path of their formation around steep ground.

Run `node --test tests/slope.test.mjs` after building the scenario WASM file.

## Battlefield elevation

Open `landscape.html?relief=schellenberg` after an atlas build. Use the Region list to change sites. Press 1 for ground level, 2 for a hillside view, or 3 for a north-up aerial view. Move the pointer over the terrain to read the elevation. The Contours button shows the interval in metres. The colour scale and contour interval change with the local elevation range.

Each grid covers a 1.2 km square around an atlas reference point. The grid has 81 samples per side at 15 m intervals. The source resolution can differ from this spacing. The mesh uses the same scale on all axes. The colours show modern elevation. They do not identify water, vegetation, historical features or troop positions.

The engine build reads the atlas from `../atlas` or the directory in `BATTLE_ATLAS`. Standalone builds without the atlas keep the generated landscapes and the Agincourt scenario. Run `node scripts/relief-check.mjs` in the engine repository after an atlas build to verify the grids and capture sample views.

## Seasonal vegetation

Select the month button in the terrain viewer or the battle page. The controls set the month, latitude, elevation, grass type and crop cycle. Applying a change reloads the scene and restarts a battle. The relief viewer uses the first named month of the atlas date. Its panel gives a growth estimate only. A site with no known month defaults to July. The Agincourt scenario uses October. Generated snowfields default to January. Snow and precipitation stay separate from the season.

Scenario authors can set `season` to `{"month":10,"latitude":50.46,"elevation":130,"crop":"winter","grass":"meadow"}`. Use months 1 to 12 and signed latitude in degrees. Elevation is the vertical reference in metres above sea level. The model applies local terrain height and samples growth in 5 m elevation bands. Options for grass are meadow, steppe, alpine and pasture. Options for crops are winter, spring, late and fallow. Winter, spring and late represent grain cycles. A designated mud surface stays mud.

The model shifts southern seasons by six months. High latitudes and high terrain delay spring and shorten summer. The model reduces seasonal change near the equator. It does not simulate regional rainfall, local planting records or individual harvest dates. Late grass and dry reeds retain some height. Larch drops its needles. Bare dense deciduous forest provides brush cover. Dense mixed forest loses one cover level. Dense spruce retains cover. Sparse stands lose concealment below 45% deciduous leaf cover. Tall grass, crops and reeds require 64%, 74% and 65% of the reference height respectively. Ordinary grass never hides a formation.

The browser validator rebuilds the seasonal cover grid at load time. The simulation and ambush planner read the same grid. Movement and wet-soil rules read the original surface. A raw scenario without a season uses the original cover rules. Call validate before direct WASM loads to include the derived seasonCover rows.

### Rivers and fords

Use `generate("spring", 1, 4)` for a river with a 4 ft crossing. Region 5 also supports a crossing. The default crossing depth is 3 ft. Other channel cells in the river preset use 8 ft. These depths are illustrative.

The optional `waterDepthFt` array contains eastward runs. For example, `[[-12, 8, 24, 3.5]]` sets 24 cells at z = 8, from x = −12 to x = 11, to a depth of 3.5 ft. Use positive depths and non-overlapping runs on water, ford or bridge cells. Cells without measurements retain their surface codes.

Water up to 4 ft deep is a ford. Deeper water blocks travel. Bridges stay open. Infantry walk through a ford and resume their ordered pace on exit. Cavalry walk normally or run at 75% of their usual running speed. The engine compiles the depth data into surface codes when it loads the scenario.

Run `node --test tests/ford.test.mjs` and `node scripts/ford-check.mjs` after the build.
