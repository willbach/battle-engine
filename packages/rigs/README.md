# Close combat assets

The shared renderer loads local data. It makes no requests to model hosts at runtime. The main battlefield can show 160 skinned soldiers near the camera. The Agincourt viewer selects up to 64 and gives a small preference to soldiers that already have a rig. Other soldiers retain their existing equipment and procedural animation. The simulation still controls positions, headings, targets, strikes and losses.

## Archers and surface detail

The [human mesh generator](human-mesh.ts) builds original plate armor, longbow and crossbow meshes on the shared human skeleton. Each side has its own colors. The renderer reuses each mesh across soldiers and keeps the original kit when the soldier draws a sidearm. The bow, string, arrow and crossbow follow procedural hand targets. The human capture data supplies movement. The shooting sequence uses the game reload and release times.

Each human rig has two additional joints for the coat hem. They follow opposite stride phases, rise with the knees and respond to impact. This approximates cloth motion without a cloth solver. Each skin uses one material. The renderer changes the head, torso, hips and weapons during the existing hit interval. These poses do not change damage or control timing.

## Surface textures

[The texture generator](textures.ts) creates three shared 1024 × 512 images at module load. It uses a fixed local seed. It needs no external files or network requests. The images use linear color, tangent-space normals and packed roughness and metalness. The red channel stores ambient occlusion from the material scans. The green channel stores roughness. The blue channel stores metalness. The images use about 8 MiB of GPU memory per renderer with mipmaps.

Each image has eight 256 × 256 tiles. The first row contains quilted cloth, leather, mail and steel. The second row contains horse hair, wood, painted shield boards and a neutral finish. The 12-pixel margins reduce bleeding between tiles. Each soldier keeps the same texture coordinates as the skeleton moves. The mesh generator duplicates the seam vertices and averages their normals. The horse uses a projection along its flank. The main view also maps the bow, blade and shield. The portable viewer uses wood grain on the shield face under the heraldry.

Run `BATTLE_CHANNEL=chrome npx playwright test rigs.spec.ts` to check the skin weights, material assignments, texture sharing, UV bounds and animation curves.

## Daylight and contact shading

The near models share a 256 × 128 HDR environment from [Meadow 2](https://polyhaven.com/a/meadow_2) by Sergej Majboroda. The camera sees the battlefield. Reflective surfaces sample a static outdoor panorama. The reflections do not include moving units. The sky is the same in all weather conditions.

The atlas blends procedural details with luminance, normal, ambient occlusion and roughness samples from [Brown Leather](https://polyhaven.com/a/brown_leather) and [Rough Wood](https://polyhaven.com/a/rough_wood) by Rob Tuytel and [Rough Linen](https://polyhaven.com/a/rough_linen) by colormass and Rico Cilliers. These assets and the panorama use [CC0](https://polyhaven.com/license). The game needs no network access to load them.

To rebuild the packed assets, download the 1k JPG maps named Diffuse, nor_gl and arm for each of the three materials. Save each as `<asset_id>_<map>.jpg` using the asset ID from its URL. Save the 1k Radiance panorama as `meadow_2_hdri.hdr`. Put all ten files in the same directory. Run `node scripts/pack-surfaces.mjs /path/to/inputs` with FFmpeg on the path.

The occlusion bake measures sky visibility from 96 directions on the resting meshes. It stores one byte per vertex. The renderer uses these values to darken recesses under helmets, between plates and around tack. This shading moves with the skin. It does not update when two surfaces move apart. Regenerate it after changes to the mesh geometry or vertex order. Run these commands from the engine root.

```sh
npx esbuild scripts/bake-occlusion.ts --bundle --platform=node --outfile=/tmp/fieldwork-occlusion.cjs
node /tmp/fieldwork-occlusion.cjs
```

## Sources and rights

* [Knight by Dawid2K](https://poly.pizza/m/isC73B8SKq) uses [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The conversion changes the bind coordinate system, samples the palette into vertex colors and preserves the weights of 18 deforming bones. The current renderer uses the joint names and rest positions. It builds new geometry and skin weights for the body and equipment.
* [Horse by Quaternius](https://poly.pizza/m/qvTrSG9pZF) uses [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The conversion merges the materials, adds tack and samples the original Idle, Walk and Gallop clips at 32 poses each. These are authored clips. We have no evidence that the author used horse motion capture.
* The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. Bruce Hahne converted the data to BVH. See the [usage terms](https://github.com/una-dinosauria/cmu-mocap/blob/master/READMEFIRST.txt) and [take index](https://github.com/una-dinosauria/cmu-mocap/blob/master/cmu-mocap-index-text.txt). The [source directory](https://github.com/una-dinosauria/cmu-mocap/tree/master/data/002) contains the walk, run and swordplay takes.

The converter removes root travel. It samples hip, torso, ankle and wrist paths from the captures. The renderer blends these paths with foot support, weapon timing and shield targets. It uses two short cuts from the swordplay take. The blades do not use collision detection. Horse and rider poses share a saddle height. The renderer interpolates between precomputed bone matrices. Only nearby soldiers use GPU skinning.

## Rebuild

Save the two GLBs as `isC73B8SKq.glb` and `qvTrSG9pZF.glb`. Save `02_01.bvh`, `02_03.bvh` and `02_07.bvh` as `01.bvh`, `03.bvh` and `07.bvh` in the same directory. Check the files against the hashes below. Run `node scripts/pack-rigs.mjs /path/to/inputs` from the engine directory with FFmpeg on the path. The game build uses the generated JSON files. It does not need the original inputs or FFmpeg.

```
fae7a7ec91e0d6a33554efb896fac9c4e8c632644183bcb8cc962f673d3ce609  qvTrSG9pZF.glb
82f9ec6f1bb72fa084cc1deea892766f9f77d1419507ec40896fe1522e64c242  isC73B8SKq.glb
cf56db43157acc3d200b3d4215523f54d354a8926bea67e1f6c8031bd335ba7e  01.bvh
6f4d38b92b041221030de2e1058903e0f7a8fa08f9c6c9efabf7df9a128011ac  03.bvh
40999e80d85823b2a10f0d1175065d86543d22cd115bad759d3c10ddf712c6de  07.bvh
```

## Ground materials

Download the 1K diffuse and OpenGL normal JPGs from [Sparse Grass](https://polyhaven.com/a/sparse_grass) and [Farm Soil](https://polyhaven.com/a/farm_soil) by Amal Kumar (Poly Haven, CC0). Save them as `sparse_grass_Diffuse.jpg`, `sparse_grass_nor_gl.jpg`, `farm_soil_Diffuse.jpg` and `farm_soil_nor_gl.jpg`. Run `node scripts/pack-ground.mjs <directory>` with FFmpeg on the path. This writes the luminance and two normal components to `ground.json`. Both renderers share these maps. The primary UVs keep the map colors. The second UVs repeat the surface detail every 4.2 units.

The ground cover uses one instance batch with a maximum of 1,600 clumps. The patch follows the camera target in two-unit steps. Each cell has a fixed seed. The renderer hides the batch at a distance of 46 units. Ground cover does not affect the simulation.

## Close figure checks

The renderer selects a uniform from the soldier ID. It shares each uniform across soldiers on the same side. Each kit has four styles. Shield designs and horse colors use separate selections. These details do not change the simulation. The designs are illustrative. They do not identify historical owners.

The horse mesh and the lighting bake use the same bind pose. The generator splits long edges and blends the four strongest bone weights at each new vertex. Run the occlusion bake above after changes to the horse or a uniform. Run `node --test tests/figures.test.mjs` to check vertex counts, weights, bone indices and the lighting data.

### Measure Agincourt with 25,000 soldiers

Run these commands from the repository root with Chrome installed. Run each test separately.

```sh
npm run bundle:engine
node scripts/agincourt-camera.mjs test-results/follow
BATTLE_CAMERA=fixed node scripts/agincourt-camera.mjs test-results/fixed
```

The test changes troop counts only in the test browser. The default camera follows the action. The fixed camera stays at the opening cavalry position. Units can move out of the picture. Set `BATTLE_DIST` to a directory that contains a standalone copy of agincourt.html to compare another build.

Each test saves screenshots and sample.json. The renderedFPS value counts browser refresh intervals with WebGL drawing on the main canvas. It excludes empty callbacks and offscreen passes. It measures application rendering. It cannot detect frames that the display compositor drops. The p95FrameMs value is the 95th percentile of intervals between these frames. The test records simulation ticks and changes to the battle report separately.

### Dense combat benchmark

Run `BATTLE_CAMERA=dense node scripts/agincourt-camera.mjs test-results/dense` after the build. Repeat the test in separate Chrome sessions. The test starts with 25,000 soldiers. Casualties reduce this count during combat.

The camera follows a soldier. Timing starts after tick 605 when the camera is less than 12 m from its target. The test counts live soldiers in the view frustum within 22 m of that target. It requires at least 80 soldiers, at least 10 per side, and at least 20 soldiers from formations in melee. These counts include soldiers behind other soldiers. The test fails if fewer than 80% of frames meet these conditions. It also fails if any full second in the 17-second sample has fewer than 30 rendered frames.

### Rendering in the standalone Agincourt demo

The CPU calculates each pose. A texture stores one row of bone matrices per instance. The GPU applies the bone weights and instance transform. Soldiers with the same geometry share a draw call. Horses share one batch across coat colors. The separate drill viewer still uses individual skins.

The renderer adjusts the number of detailed rigs from 10 to 64. It also adjusts the distance for intermediate models and the square drawing buffer from 576 to 1120 pixels per side. The CSS size stays fixed. The renderer reduces detail after repeated slow frames and waits for 90 fast frames before increasing it.

The simulation uses fixed steps. The worker can send intermediate snapshots during long updates. The display interpolates movement between the last visible pose and confirmed positions. A higher rendering rate does not increase the simulation rate. The battle report and test output record these rates separately.
