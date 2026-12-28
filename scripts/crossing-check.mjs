import fs from "node:fs";
import assert from "node:assert/strict";
import { districtMap } from "../packages/browser/district.js";
import { generate, validate } from "../packages/browser/terrain.js";
const json = (p) => JSON.parse(fs.readFileSync("dist/engine/" + p + ".json"));
const wasm = await WebAssembly.compile(
  fs.readFileSync("apps/web/public/battle-32000.wasm"),
);
const district = districtMap(
  json("relief/pfuenz"),
  json("urban").pfuenz.bridge,
);
for (const [field, a, b] of [
  [district, [51, 42], [-51, -42]],
  ...["1415", "Alder", "Spring"].flatMap((seed) =>
    [-74, 0].map((x) => [generate(seed, 1), [x, 85], [x, -50]]),
  ),
]) {
  const w = new WebAssembly.Instance(wasm).exports;
  const group = (side, x, z) => ({
    side,
    kind: 0,
    count: 1,
    columns: 20,
    size: 40,
    layout: [1, x, z, 0, 0],
    ammo: 0,
  });
  const scene = {
    ...json("agincourt"),
    ...field,
    groups: [group(0, ...a), group(1, -125, -135)],
  };
  const bytes = new TextEncoder().encode(JSON.stringify(validate(scene)));
  const ptr = w.scenario_buffer(bytes.length);
  new Uint8Array(w.memory.buffer, ptr, bytes.length).set(bytes);
  if (!w.load_scenario()) throw Error("bad");
  w.begin(0);
  w.hold(160);
  const preview = w.route_preview(0, ...b);
  const r = new Float32Array(w.memory.buffer, preview, 129);
  const route = Array.from(r.slice(0, 1 + r[0] * 2)).map(Math.round);
  w.command(0, ...b, 0, 20);
  w.set_running(0, 1);
  let min = 20,
    near = 0,
    cols = 0;
  for (let t = 0; t < 2200; t++) {
    w.step();
    if (t % 30) continue;
    const addr = w.snapshot();
    const f = new Float32Array(w.memory.buffer, addr, w.snapshot_len());
    cols = f[256003];
    min = Math.min(min, cols);
    near = 0;
    for (let i = 0; i < 40; i++)
      if (Math.hypot(f[i * 8] - b[0], f[i * 8 + 1] - b[1]) < 20) near++;
    if (near === 40) break;
  }
  console.log(field.seed.slice(0, 8), a, route.join(","), min, near);
  assert.equal(route[0], 3);
  assert.ok(min < 20);
  assert.equal(near, 40);
  assert.equal(cols, 20);
}
