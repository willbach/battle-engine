import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import battle from "../content/agincourt.json" with { type: "json" };
import { validate } from "../packages/browser/terrain.js";
const wasm = await WebAssembly.compile(
  await readFile(
    new URL("../apps/web/public/battle-32000.wasm", import.meta.url),
  ),
);
async function setup(surface, manual = false, season) {
  const w = (await WebAssembly.instantiate(wasm)).exports;
  const group = (side, kind, x, z) => ({
    side,
    kind,
    count: 1,
    columns: 10,
    size: 20,
    layout: [1, x, z, 0, 0],
    ammo: kind === 2 ? 24 : 0,
  });
  const terrain = Array.from({ length: 321 }, (_, z) =>
    Array.from({ length: 321 }, (_, x) =>
      Math.hypot(x - 210, z - 160) < 17 ? surface : "g",
    ).join(""),
  );
  const data = validate({
    ...battle,
    ground: terrain,
    season,
    heights: Array(6561).fill(0),
    hq: [
      { x: 70, y: 110 },
      { x: 189, y: 70 },
    ],
    groups: [
      group(0, 7, 100, 60),
      group(0, 2, 24, 0),
      { ...group(1, 7, 0, -70), advance: { tick: 1, dx: 0, dz: 145 } },
    ],
  });
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  const ptr = w.scenario_buffer(bytes.length);
  new Uint8Array(w.memory.buffer, ptr, bytes.length).set(bytes);
  assert.equal(w.load_scenario(), 1);
  w.begin(1);
  w.automate_player(1);
  if (manual) w.manual_control(1);
  const read = () => {
    const addr = w.snapshot();
    const f = new Float32Array(w.memory.buffer, addr + 4 * 256000, 320 * 40);
    return {
      role: f[76],
      hidden: f[64] === 6,
      shots: f[53],
      z: f[160 * 40 + 1],
      surprise: f[160 * 40 + 30],
      morale: f[160 * 40 + 7],
    };
  };
  return { w, read };
}
for (const surface of ["f", "q"])
  test(
    "scenario AI stages a rear ambush in " +
      (surface === "q" ? "tall grass" : "forest"),
    async () => {
      const { w, read } = await setup(surface);
      const seen = new Set();
      let state;
      for (let tick = 0; tick < 1100; tick++) {
        w.step();
        if (tick % 10) continue;
        state = read();
        seen.add(state.role);
        if (state.role === 7 && state.hidden) seen.add("hid");
        if (state.shots) break;
      }
      assert.ok(state.morale < 50);
      assert.ok(seen.has(6) && seen.has(7) && seen.has("hid"));
      assert.ok(state.surprise > 0 && state.z > 0 && state.shots > 0);
    },
  );
test("manual troops and open ground do not get AI ambush orders", async () => {
  for (const [code, manual] of [
    ["g", false],
    ["q", true],
  ]) {
    const { w, read } = await setup(code, manual);
    for (let i = 0; i < 45; i++) {
      w.step();
      assert.ok(read().role < 6);
    }
  }
});

test("AI skips bare winter groves, cut fields and short winter grass", async () => {
  for (const [surface, month] of [
    ["o", 1],
    ["q", 1],
    ["c", 10],
    ["q", 7],
    ["c", 7],
  ]) {
    const { w, read } = await setup(surface, false, {
      month,
      latitude: 48,
      elevation: 0,
    });
    let staged = false;
    for (let i = 0; i < 100; i++) {
      w.step();
      staged ||= read().role === 6 || read().role === 7;
    }
    assert.equal(staged, month === 7, surface + month);
  }
});
