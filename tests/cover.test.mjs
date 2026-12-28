import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import battle from "../content/agincourt.json" with { type: "json" };
import { validate, playerView } from "../packages/browser/terrain.js";

const wasm = await WebAssembly.compile(
  await readFile(
    new URL("../apps/web/public/battle-32000.wasm", import.meta.url),
  ),
);
async function deploy(code, forestStyle, season) {
  const data = validate({
    ...battle,
    forestStyle,
    season,
    // Keep both sample formations on the deck, with a bank at each end.
    ground: Array.from({ length: 321 }, (_, z) =>
      (code === "b" && (z < 140 || z > 260) ? "g" : code).repeat(321),
    ),
    heights: Array(6561).fill(0),
  });
  const engine = (await WebAssembly.instantiate(wasm)).exports;
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  const ptr = engine.scenario_buffer(bytes.length);
  new Uint8Array(engine.memory.buffer, ptr, bytes.length).set(bytes);
  assert.equal(engine.load_scenario(), 1);
  const address = engine.snapshot();
  const snapshot = new Float32Array(
    engine.memory.buffer,
    address,
    engine.snapshot_len(),
  );
  return {
    soldiers: snapshot.slice(0, 256000),
    formations: snapshot.slice(256000, 256000 + 12800),
  };
}
test("gambeson archers and plate infantry use actual cover on deployment", async () => {
  for (const [code, style, kind, archers, plate] of [
    ["g", null, -1, 0, 0],
    ["q", null, 3, 1, 0],
    ["o", null, 1, 1, 0],
    ["f", null, 0, 1, 1],
    ["o", "dense", 0, 1, 1],
    ["f", "sparse", 1, 1, 0],
  ]) {
    const { formations: f } = await deploy(code, style);
    assert.equal(f[21], kind, code);
    assert.equal(f[22], archers, code);
    assert.equal(f[53 * 40 + 22], plate, code);
  }
});
test("hidden soldiers vanish for enemies only and reappear on detection", async () => {
  const { soldiers: s, formations: f } = await deploy("f");
  const out = new Float32Array(s.length);
  assert.equal(f[23], 0);
  assert.equal(f[24], 6);
  assert.ok(playerView(out, s, f, 0)[4] > 0);
  assert.equal(playerView(out, s, f, 1)[4], -1);
  assert.deepEqual(playerView(out, s, f, null), s);
  f[23] = 1;
  assert.ok(playerView(out, s, f, 1)[4] > 0);
  f[160 * 40 + 23] = 0;
  assert.equal(playerView(out, s, f, 0)[160 * 800 + 4], -1);
  assert.ok(s[160 * 800 + 4] > 0);
});

test("seasonal concealment uses the scenario grid for both archers and plate infantry", async () => {
  for (const [ground, style, month, kind, archers, plate] of [
    ["f", "sparse", 1, -1, 0, 0],
    ["f", "sparse", 7, 1, 1, 0],
    ["f", "deciduous", 1, 2, 0, 0],
    ["f", "deciduous", 7, 0, 1, 1],
    ["f", "coniferous", 1, 0, 1, 1],
    ["f", "auto", 1, 1, 1, 0],
    ["q", "auto", 1, -1, 0, 0],
    ["q", "auto", 9, 3, 1, 0],
    ["c", "auto", 7, 3, 1, 0],
    ["c", "auto", 10, -1, 0, 0],
    ["e", "auto", 1, -1, 0, 0],
    ["e", "auto", 7, 3, 1, 0],
    ["b", "auto", 1, -1, 0, 0],
  ]) {
    const { formations: f } = await deploy(ground, style, {
      month,
      latitude: 48,
      elevation: 0,
    });
    assert.deepEqual(
      [f[21], f[22], f[53 * 40 + 22]],
      [kind, archers, plate],
      ground + style + month,
    );
  }
});
