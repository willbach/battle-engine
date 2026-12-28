import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { validate, generate } from "../packages/browser/terrain.js";
const battle = JSON.parse(fs.readFileSync("content/agincourt.json"));
const wasm = await WebAssembly.compile(
  fs.readFileSync("apps/web/public/battle-32000.wasm"),
);
function field(kind, depth, deck = false) {
  const group = (side, x, z) => ({
    side,
    kind,
    count: 1,
    columns: 5,
    size: 5,
    layout: [1, x, z, 0, 0],
    ammo: 0,
  });
  const ground = Array(321).fill("g".repeat(321));
  const waterDepthFt = [];
  if (depth)
    for (let z = -15; z <= 15; z++) {
      ground[z + 160] = (deck ? "b" : depth > 4 ? "v" : "w").repeat(321);
      waterDepthFt.push([-160, z, 321, depth]);
    }
  return {
    ...battle,
    heights: Array(6561).fill(0),
    ground,
    waterDepthFt,
    groups: [group(0, 0, 30), group(1, 110, -115)],
  };
}
function load(scene) {
  const w = new WebAssembly.Instance(wasm).exports;
  const bytes = new TextEncoder().encode(JSON.stringify(scene));
  const p = w.scenario_buffer(bytes.length);
  new Uint8Array(w.memory.buffer, p, bytes.length).set(bytes);
  return w.load_scenario() ? w : null;
}
function march(kind, depth, run, deck = false) {
  const w = load(field(kind, depth, deck));
  assert.ok(w);
  w.begin(0);
  w.hold(160);
  // The first preview can allocate the slope grid and grow WASM memory.
  const ptr = w.route_preview(0, 0, -35);
  const count = new Float32Array(w.memory.buffer, ptr, 1)[0];
  if (!count) return null;
  w.command(0, 0, -35, Math.PI, 5);
  w.set_running(0, +run);
  let prev = 30,
    soldier = 30;
  const samples = {};
  for (let i = 0; i < 800; i++) {
    w.step();
    if (i % 3 !== 2) continue;
    const addr = w.snapshot();
    const f = new Float32Array(w.memory.buffer, addr, w.snapshot_len());
    const z = f[256001];
    if (z < 24 && !samples.land) samples.land = prev - z;
    if (z < 6 && !samples.river)
      samples.river = [prev - z, soldier - f[17], f[256016], f[256008]];
    if (z < -22) {
      samples.exit = [prev - z, f[256016]];
      break;
    }
    prev = z;
    soldier = f[17];
  }
  return samples;
}

test("infantry walk through four feet and resume their ordered run", () => {
  for (const kind of [0, 2]) {
    const walk = march(kind, 4, false),
      run = march(kind, 4, true);
    assert.equal(run.river[2], 0);
    assert.equal(run.exit[1], 1);
    assert.ok(run.exit[0] > run.river[0] * 1.7);
    for (const d of run.river.slice(0, 2))
      assert.ok(Math.abs(d / walk.river[0] - 1) < 0.02);
    assert.equal(walk.river[3], 0);
  }
});
test("cavalry run at three quarters speed and walk normally", () => {
  for (const run of [false, true]) {
    const m = march(1, 2, run);
    assert.equal(m.river[2], +run);
    for (const d of m.river.slice(0, 2))
      assert.ok(Math.abs(d / m.land - (run ? 0.75 : 1)) < 0.01);
    assert.ok(Math.abs(m.exit[0] / m.land - 1) < 0.03);
  }
});
test("deep water blocks both sides of the movement threshold and bridges bypass depth", () => {
  for (const kind of [0, 1]) {
    assert.equal(march(kind, 4.01, true), null);
    const bridge = march(kind, 9, true, true);
    assert.ok(bridge.river[0] / bridge.land > 0.97);
    assert.equal(bridge.river[2], 1);
  }
});
test("browser and engine reject invalid surveys and classify measured cells", () => {
  const scene = field(0, 4);
  assert.equal(validate(scene).ground[160][160], "v");
  assert.equal(validate(field(0, 4.001)).ground[160][160], "w");
  for (const bad of [
    [0, 0, 1, 0],
    [0, 0, 1, -1],
    [160, 0, 2, 2],
    [0, 0, 0, 1],
    [0, 50, 1, 2],
    [0, 0, 1, 1],
  ]) {
    const input = { ...scene, waterDepthFt: [...scene.waterDepthFt, bad] };
    assert.throws(() => validate(input), /water depth/);
    assert.equal(load(input), null);
  }
});
test("rising water closes the generated ford and leaves the bridge open", () => {
  for (const region of [1, 5]) {
    const low = generate("1415", region, 4),
      high = generate("1415", region, 4.5);
    assert.ok(low.ground.join("").includes("v"));
    assert.deepEqual(
      high.ground,
      low.ground.map((row) => row.replaceAll("v", "w")),
    );
    if (region === 1) assert.ok(high.ground.join("").includes("b"));
  }
});

for (const width of [1, 5])
  for (const shape of ["T", "fork", "spur", "loop", "cross"]) {
    test(`reject ${shape} bridge of width ${width} in both loaders`, () => {
      const scene = field(0, 0);
      const r = (width - 1) / 2;
      const valid = validate(scene);
      scene.ground = scene.ground.map((row, j) =>
        Array.from(row, (_, i) => {
          const x = i - 160,
            z = j - 160;
          if (Math.abs(z) > 15) return "g";
          if (shape === "fork")
            return Math.abs(Math.abs(x) - Math.max(0, z)) <= r ||
              (width === 1 && z > 0 && Math.abs(x) === z - 1)
              ? "b"
              : "w";
          if (Math.abs(x) <= r) return "b";
          if (shape === "loop")
            return x > 0 &&
              x <= 14 + r &&
              Math.abs(z) <= 8 + r &&
              (Math.abs(x - 14) <= r || Math.abs(Math.abs(z) - 8) <= r)
              ? "b"
              : "w";
          if (Math.abs(z) > r || (shape !== "cross" && x < 0)) return "w";
          if (Math.abs(x) <= 16) return "b";
          return shape === "spur" ? "w" : "g";
        }).join(""),
      );
      assert.throws(() => validate(scene), /Invalid bridge/);
      assert.equal(load({ ...valid, ground: scene.ground }), null);
    });
  }
test("generated river bridges have two ends across seeds", () => {
  for (let i = 0; i < 64; i++) generate("bank-" + i, 1);
});
