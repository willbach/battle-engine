import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { validate } from "../packages/browser/terrain.js";

const battle = JSON.parse(fs.readFileSync("content/agincourt.json"));
const wasm = await WebAssembly.compile(
  fs.readFileSync("apps/web/public/battle-32000.wasm"),
);
function fire(
  kind,
  distance,
  drop,
  { fog = 0, attack = false, crest = false, ticks = 150 } = {},
) {
  const group = (side) => ({
    kind,
    side,
    count: 1,
    columns: 10,
    size: 10,
    layout: [1, 0, ((side ? -1 : 1) * distance) / 2, 0, 0],
    ammo: 50,
  });
  const scene = validate({
    ...battle,
    groups: [group(0), group(1)],
    ground: Array(321).fill("g".repeat(321)),
    heights: Array.from({ length: 6561 }, (_, i) => {
      const z = Math.floor(i / 81) * 4 - 160;
      return (z * drop) / distance + (crest && Math.abs(z) < 5 ? 80 : 0);
    }),
  });
  const bytes = new TextEncoder().encode(JSON.stringify(scene)),
    w = new WebAssembly.Instance(wasm).exports;
  const ptr = w.scenario_buffer(bytes.length);
  new Uint8Array(w.memory.buffer, ptr, bytes.length).set(bytes);
  assert.ok(w.load_scenario());
  w.set_weather(0, 0, fog, 0, 0);
  w.begin(0);
  w.hold(160);
  if (attack) w.attack(0, 160);
  else w.hold(0);
  for (let i = 0; i < ticks; i++) w.step();
  const addr = w.snapshot(),
    f = new Float32Array(w.memory.buffer, addr + 4 * 256000, 320 * 40);
  const targets = new Float32Array(
    w.memory.buffer,
    addr + 4 * 160 * 100 * 8,
    80,
  );
  const damaged = Array.from({ length: 10 }, (_, i) => targets[i * 8 + 4]).some(
    (hp) => hp < 1,
  );
  return { damaged, shots: f[13], returnFire: f[6413], z: f[1] };
}
for (const [kind, d] of [
  [2, 140],
  [10, 108],
  [4, 225],
  [5, 197],
]) {
  test(
    "only the higher formation can reach across the gap, kind " + kind,
    () => {
      const flat = fire(kind, d, 0);
      assert.equal(flat.shots, 0);
      const high = fire(kind, d, 20);
      assert.ok(high.shots > 0, JSON.stringify(high));
      assert.equal(high.returnFire, 0);
      const reverse = fire(kind, d, -20);
      assert.equal(reverse.shots, 0);
      assert.ok(reverse.returnFire > 0, JSON.stringify(reverse));
    },
  );
}
test("a manual target order keeps the archers on high ground", () => {
  const r = fire(2, 140, 20, { attack: true });
  assert.ok(r.shots > 0);
  assert.equal(r.z, 70);
});
test("the gain grows with the drop and stops at 20 percent", () => {
  assert.equal(fire(2, 140, 2).shots, 0);
  assert.ok(fire(2, 140, 10).shots > 0);
  assert.equal(fire(2, 151, 60).shots, 0);
});
test("direct fire has no extension", () => {
  assert.equal(fire(3, 105, 20).shots, 0);
  assert.ok(fire(3, 90, 0).shots > 0);
});
test("fog and intervening hills still prevent fire", () => {
  assert.equal(fire(2, 140, 20, { fog: 3 }).shots, 0);
  assert.equal(fire(2, 140, 20, { crest: true }).shots, 0);
});
test("arrows can damage troops beyond nominal range", () => {
  const high = fire(2, 140, 20, { ticks: 750 });
  assert.ok(high.damaged, JSON.stringify(high));
  assert.equal(fire(2, 140, 0, { ticks: 750 }).damaged, false);
});
