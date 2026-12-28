import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { validate } from "../packages/browser/terrain.js";
const json = (name) => JSON.parse(fs.readFileSync("content/" + name + ".json"));
const battle = json("agincourt"),
  types = json("unit-types");
const wasm = await WebAssembly.compile(
  fs.readFileSync("apps/web/public/battle-32000.wasm"),
);
function hill(
  kind,
  angle,
  {
    reverse = false,
    gap = false,
    bridge = false,
    size = 5,
    defenses,
    relief,
    goal = [0, reverse ? 40 : -40],
  } = {},
) {
  const grade = Math.tan((angle * Math.PI) / 180);
  const group = (side, x, z) => ({
    side,
    kind: side ? 7 : kind,
    count: 1,
    columns: 5,
    size: side ? 5 : size,
    ammo: 0,
    layout: [1, x, z, 0, 0],
    ...(!side && defenses ? { defenses } : {}),
  });
  const sign = reverse ? -1 : 1;
  const scene = validate({
    ...battle,
    groups: [group(0, 0, sign * 40), group(1, 110, -115)],
    ground: Array.from({ length: 321 }, (_, i) =>
      bridge && Math.abs(i - 160) <= 12
        ? "w".repeat(158) + "bbbbb" + "w".repeat(158)
        : "g".repeat(321),
    ),
    heights: Array.from({ length: 6561 }, (_, i) => {
      const x = (i % 81) * 4 - 160,
        z = Math.floor(i / 81) * 4 - 160;
      if (relief) return relief(x, z);
      const run = gap ? Math.min(1, Math.max(0, (x - 8) / 24)) : 0;
      return grade * 8 * Math.min(1, Math.max(0, 0.5 - z / (8 + run * 48)));
    }),
  });
  const bytes = new TextEncoder().encode(JSON.stringify(scene)),
    w = new WebAssembly.Instance(wasm).exports;
  const ptr = w.scenario_buffer(bytes.length);
  new Uint8Array(w.memory.buffer, ptr, bytes.length).set(bytes);
  assert.ok(w.load_scenario());
  w.begin(0);
  w.hold(160);
  const addr = w.route_preview(0, ...goal);
  const count = new Float32Array(w.memory.buffer, addr, 1)[0];
  const path = Array.from(
    new Float32Array(w.memory.buffer, addr + 4, count * 2),
  );
  return {
    path,
    march(ticks) {
      w.command(0, ...goal, reverse ? Math.PI : 0, 5);
      w.set_running(0, 1);
      w.fire_at_will(0, 0);
      for (let i = 0; i < ticks; i++) w.step();
      const base = w.snapshot(),
        f = new Float32Array(w.memory.buffer, base, w.snapshot_len());
      return Array.from({ length: size }, (_, i) => sign * f[i * 8 + 1]);
    },
  };
}
for (const { id, name, category, load } of types) {
  if (id === 11) continue; // Reserved for empty scenario slots.
  const limit =
    category === "siege"
      ? 12
      : category === "cavalry"
        ? 20
        : { light: 45, medium: 40, heavy: 35 }[load];
  test(name + " uphill limit " + limit, () => {
    assert.deepEqual(hill(id, limit - 0.25).path, [0, -40]);
    assert.deepEqual(hill(id, limit).path, []);
    assert.deepEqual(hill(id, limit + 0.25).path, []);
  });
}
for (const kind of [0, 1, 2, 4, 5, 17]) {
  test(types[kind].name + " blocked uphill and clear downhill", () => {
    assert.ok(
      hill(kind, 50)
        .march(360)
        .every((z) => z > 30),
    );
    const down = hill(kind, 50, { reverse: true });
    assert.deepEqual(down.path, [0, 40]);
    const z = down.march(1800);
    assert.ok(
      z.every((v) => v < -30),
      JSON.stringify(z),
    );
  });
  test(types[kind].name + " via gentle pass", () => {
    const detour = hill(kind, 50, { gap: true });
    assert.ok(detour.path.length > 2, JSON.stringify(detour.path));
    const z = detour.march(2100);
    assert.ok(
      z.every((v) => v < -30),
      JSON.stringify([detour.path, z]),
    );
  });
}
test("a bridge also has a directional limit", () => {
  assert.deepEqual(hill(1, 32, { bridge: true }).path, []);
  assert.equal(hill(1, 32, { bridge: true, reverse: true }).path.length, 6);
});
const loads = [
  ["buff-coat", null, null, null, null],
  battle.groups[0].defenses,
  battle.groups[1].defenses,
];
for (const [kind, limits] of [
  [0, [45, 40, 35]],
  [1, [30, 25, 20]],
  [4, [18, 15, 12]],
]) {
  for (const [i, defenses] of loads.entries()) {
    test(types[kind].name + " wearing " + defenses[0], () => {
      const limit = limits[i];
      assert.deepEqual(hill(kind, limit - 0.25, { defenses }).path, [0, -40]);
      assert.deepEqual(hill(kind, limit, { defenses }).path, []);
    });
  }
}
for (const kind of [0, 1, 2])
  test("platoon via gentle pass " + kind, () => {
    const z = hill(kind, 50, { gap: true, size: 25 }).march(2400);
    assert.ok(
      z.every((v) => v < -25),
      JSON.stringify(z),
    );
  });
test("equal endpoint heights cannot hide a steep ridge", () => {
  assert.deepEqual(
    hill(2, 0, { relief: (_, z) => Math.max(0, 16 - 2 * Math.abs(z)) }).path,
    [],
  );
});
test("contour travel is legal but diagonal uphill shortcuts are blocked", () => {
  const relief = (_, z) => -0.8 * z;
  assert.deepEqual(hill(0, 0, { relief, goal: [100, 40] }).path, [100, 40]);
  assert.deepEqual(hill(0, 0, { relief, goal: [100, 20] }).path, []);
});
