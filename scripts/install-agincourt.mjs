import { copyFile, mkdir, cp } from "node:fs/promises";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
const dir = resolve(
  process.argv[2] || "../atlas",
  "fieldwork",
);
await mkdir(dir, { recursive: true });
for (const f of [
  "landscape.html",
  "landscape.js",
  "sites.json",
  "landscapes.json",
  "agincourt.html",
  "agincourt.js",
  "terrain.js",
  "season.js",
  "district.js",
  "fields.mjs",
  "compile-field.mjs",
  "layout.mjs",
  "archetypes.json",
  "field-worker.mjs",

  "fortifications.json",
  "siege.json",
  "siege.html",
  "assault.html",
  "assault.js",
  "siege.js",
  "siege-scene.js",
  "view3d.js",
  "siege3d.js",
  ...(!existsSync("dist/engine/agincourt.json") ||
  existsSync(resolve(dir, "../history/scenarios/agincourt.json"))
    ? []
    : ["agincourt.json"]),
  "fieldwork.js",
  "worker.js",
  "battle-32000.wasm",
  "LICENSE",
  "THIRD_PARTY_NOTICES.txt",
])
  await copyFile("dist/engine/" + f, dir + "/" + f);

if (existsSync("dist/engine/specs"))
  await cp("dist/engine/specs", dir + "/specs", { recursive: true });
