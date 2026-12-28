import test from "node:test";
import assert from "node:assert/strict";
import {
  districtMap,
  emplacement,
  profiles,
} from "../packages/browser/district.js";
import { validate } from "../packages/browser/terrain.js";
import fs from "node:fs";
const battle = JSON.parse(fs.readFileSync("content/agincourt.json"));
const wasm = await WebAssembly.compile(
  fs.readFileSync("apps/web/public/battle-32000.wasm"),
);
const run = async (kind, weapon = 3) => {
  const w = (await WebAssembly.instantiate(wasm)).exports;
  const g = (side, z) => ({
    side,
    kind: weapon,
    count: 1,
    columns: 20,
    size: 20,
    layout: [1, 0, z, 0, 0],
    ammo: 50,
  });
  const scene = {
    ...battle,
    heights: Array(6561).fill(0),
    ground: Array(321).fill("g".repeat(321)),
    groups: weapon === 0 ? [g(0, 0.8), g(1, -0.8)] : [g(0, 2), g(1, -60)],
    fortifications: kind ? [{ kind, a: [-22, 0], b: [22, 0] }] : [],
  };
  const bytes = new TextEncoder().encode(JSON.stringify(scene));
  const p = w.scenario_buffer(bytes.length);
  new Uint8Array(w.memory.buffer, p, bytes.length).set(bytes);
  if (!w.load_scenario()) throw Error("bad");
  w.begin(0);
  w.hold(0);
  w.hold(160);
  for (let i = 0; i < (weapon === 0 ? 900 : 850); i++) w.step();
  const addr = w.snapshot();
  let f = new Float32Array(w.memory.buffer, addr + 4 * 256000, 320 * 40);

  return [0, 6400].map((o) => ({
    z: f[o + 1],
    alive: f[o + 6],
    shots: f[o + 13],
  }));
};
test("firing steps allow reciprocal fire with directional protection", async () => {
  const losses = [];
  for (const k of [null, "barricade", "loophole"]) {
    const [d, a] = await run(k);
    assert.ok(d.shots > 0 && a.shots > 0);
    assert.equal(d.z, 2);
    losses.push(20 - d.alive);
  }
  assert.ok(losses[0] > losses[1] && losses[1] > losses[2], losses.join(","));
});
test("a solid wall blocks both lines", async () => {
  for (const unit of await run("curtain")) {
    assert.equal(unit.alive, 20);
    assert.equal(unit.shots, 0);
  }
});
test("all authored templates load, malformed faces fail before rendering", () => {
  for (const k of [...Object.keys(profiles), "bastion", "gateway", "redoubt"]) {
    validate({ ...battle, fortifications: emplacement(k) });
  }
  const [f] = emplacement("gate");
  for (const bad of [
    [null],
    [{ ...f, kind: "unknown" }],
    [{ ...f, height: 1 }],
    [{ ...f, kind: "railFence", height: 0 }],
    [{ ...f, kind: "lowWall", height: 3.1 }],
    [{ ...f, a: f.b }],
    [{ ...f, b: [161, 0] }],
    Array(513).fill(f),
  ]) {
    assert.throws(
      () => validate({ ...battle, fortifications: bad }),
      /Invalid fortification/,
    );
  }
});
test("spearmen can stab over a parapet but not through a gate", async () => {
  const [d, a] = await run("parapet", 0);
  assert.ok(d.alive > a.alive, JSON.stringify([d, a]));
  for (const soldier of await run("gate", 0)) assert.equal(soldier.alive, 20);
});

async function cross(kind, height, half = 160) {
  const w = (await WebAssembly.instantiate(wasm)).exports;
  const group = (side, x, z) => ({
    side,
    kind,
    count: 1,
    columns: 5,
    size: 5,
    layout: [1, x, z, 0, 0],
    ammo: 0,
  });
  const scene = {
    ...battle,
    heights: Array(6561).fill(0),
    ground: Array(321).fill("g".repeat(321)),
    groups: [group(0, 0, 12), group(1, 110, -115)],
    fortifications: [
      { kind: "railFence", height, a: [-half, 0.22], b: [half, 0.22] },
    ],
  };
  const bytes = new TextEncoder().encode(JSON.stringify(scene));
  const p = w.scenario_buffer(bytes.length);
  new Uint8Array(w.memory.buffer, p, bytes.length).set(bytes);
  assert.ok(w.load_scenario());
  w.begin(0);
  w.hold(160);
  const preview = w.route_preview(0, 0, -12);
  const count = new Float32Array(w.memory.buffer, preview, 1)[0];
  w.command(0, 0, -12, Math.PI, 5);
  for (let i = 0; i < 230; i++) w.step();
  const ptr = w.snapshot();
  const f = new Float32Array(w.memory.buffer, ptr, w.snapshot_len());
  return {
    count,
    z: f[256001],
    men: Array.from({ length: 5 }, (_, i) => f[i * 8 + 1]),
  };
}
test("boundary heights govern cavalry and infantry routes and actual movement", async () => {
  for (const [kind, h, pass] of [
    [1, 0.9144, true],
    [1, 0.9145, false],
    [0, 1.8287, true],
    [0, 1.8288, false],
  ]) {
    const r = await cross(kind, h);
    assert.equal(r.count, pass ? 1 : 0);
    assert.equal(r.z < 0, pass);
    assert.ok(r.men.every((z) => z < 0 === pass));
  }
  const detour = await cross(1, 1.2, 8);
  assert.ok(detour.count > 1);
  assert.ok(detour.z < 0);
  assert.ok(
    detour.men.every((z) => z < 0),
    JSON.stringify(detour),
  );
});

test("parcel fences follow the generated layer and preserve selected wall heights", () => {
  const geography = {
    battle: "pfuenz",
    version: "v1",
    widthM: 320,
    latitude: 49,
    centerM: 380,
  };
  const relief = { geography, heights: Array(6561).fill(0) };
  const model = {
    ...geography,
    model: "test",
    origin: [0, 0],
    structures: [
      {
        kind: "church",
        certainty: "site",
        id: "a",
        x: 40,
        z: 40,
        length: 10,
        width: 5,
        angle: 0,
      },
    ],
    routes: [
      {
        id: "field",
        kind: "boundary",
        profile: "railFence",
        certainty: "generated",
        points: [
          [10, 10],
          [40, 10],
          [40, 18],
        ],
      },
    ],
  };
  for (const generated of [true, false]) {
    const data = districtMap(relief, model, generated, "fieldWall", "6");
    assert.equal(data.fortifications[0].height, 1.8288);
    assert.equal(
      data.fortifications.filter((f) => f.parcel === "field").length,
      generated ? 2 : 0,
    );
  }
});
