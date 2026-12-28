import { publishFields } from "./publish-fields.mjs";
import { build } from "vite";
import {
  copyFile,
  mkdir,
  cp,
  readFile,
  writeFile,
  readdir,
} from "node:fs/promises";
import { resolve } from "node:path";

const outDir = resolve("dist/engine");
await mkdir(outDir, { recursive: true });
await build({
  configFile: false,
  publicDir: false,
  build: {
    outDir,
    emptyOutDir: true,
    target: "es2022",
    rollupOptions: { output: { inlineDynamicImports: true } },
    lib: {
      entry: resolve("apps/web/src/simulation.worker.ts"),
      formats: ["es"],
      fileName: () => "worker.js",
    },
  },
});
for (const f of [
  "landscape.html",
  "fieldwork.js",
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
  "index.html",
  "README.md",
])
  await copyFile("packages/browser/" + f, outDir + "/" + f);
const atlas = process.env.BATTLE_ATLAS
  ? resolve(process.env.BATTLE_ATLAS)
  : null;
const compact = await publishFields(
  atlas && resolve(atlas, "fieldwork/specs"),
  outDir,
);
if (!compact.agincourt)
  await copyFile("content/agincourt.json", outDir + "/agincourt.json");
for (const suffix of ["", "-4000", "-10000", "-25000", "-32000"]) {
  const f = "battle" + suffix + ".wasm";
  await copyFile("apps/web/public/" + f, outDir + "/" + f);
}
for (const f of ["LICENSE", "THIRD_PARTY_NOTICES.txt"]) {
  await copyFile(f, outDir + "/" + f);
  await copyFile(f, "dist/" + f);
}
for (const name of ["view3d.js", "landscape.js", "siege3d.js"])
  await build({
    configFile: false,
    publicDir: false,
    build: {
      outDir,
      emptyOutDir: false,
      target: "es2022",
      lib: {
        entry: resolve("packages/browser/" + name),
        formats: ["es"],
        fileName: () => name,
      },
    },
  });

await cp("packages/browser/land", outDir + "/land", { recursive: true });

// Atlas terrain is optional for standalone engine builds.
const sites = [];
if (!atlas) {
  await writeFile(outDir + "/urban.json", "{}");
  await writeFile(outDir + "/landscapes.json", "{}");
} else {
  try {
    await copyFile(atlas + "/fieldwork/urban.json", outDir + "/urban.json");
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
    await writeFile(outDir + "/urban.json", "{}");
  }
  let reports = {};
  try {
    reports = JSON.parse(
      await readFile(atlas + "/fieldwork/landscapes.json", "utf8"),
    );
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
  await writeFile(outDir + "/landscapes.json", JSON.stringify(reports));
  try {
    const files = new Set(await readdir(atlas + "/fieldwork/relief"));
    const catalog = JSON.parse(
      await readFile(atlas + "/europe/battles.json", "utf8"),
    );
    for (const { id, name, date, domain } of catalog.battles) {
      if ((domain === "Land" && files.has(id + ".json")) || compact[id])
        sites.push({ id, name, date, domain });
    }
    await cp(atlas + "/fieldwork/relief", outDir + "/relief", {
      filter: (path) =>
        !Object.hasOwn(
          compact,
          path
            .split("/")
            .pop()
            .replace(/\.json$/, ""),
        ),
      recursive: true,
    });
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}
await writeFile(outDir + "/sites.json", JSON.stringify(sites));
