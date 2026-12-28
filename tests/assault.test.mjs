import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { assaultScene, deploy } from "../packages/browser/siege-scene.js";
const module = await WebAssembly.compile(
  fs.readFileSync("apps/web/public/battle-32000.wasm"),
);
function step(w, n) {
  for (let i = 0; i < n; i++) w.step();
}
function unit(w, id) {
  const p = w.snapshot();
  return Array.from(
    new Float32Array(w.memory.buffer, p + 4 * (256000 + 40 * id), 15),
  );
}
test("stair access and walking along a connected wall, then down into the court", async () => {
  const w = await deploy(module, assaultScene());
  assert.equal(w.wall_order(0, 0, 0), 1);
  step(w, 70);
  assert.ok(w.wall_height(0) > 0 && w.wall_height(0) < 6);
  step(w, 135);
  assert.equal(w.wall_state(0, 7), 10);
  assert.equal(w.wall_order(0, 1, 4), 1);
  step(w, 410);
  assert.equal(w.wall_state(0, 2), 1);
  assert.ok(unit(w, 0)[0] < -7);
  assert.equal(w.wall_order(0, 1, 3), 1);
  step(w, 180);
  assert.equal(w.wall_height(0), 0);
  assert.ok(unit(w, 0)[1] > 0);
});
test("wall archers fire at a distant target and ground troops cannot strike them", async () => {
  const data = assaultScene();
  data.groups[2].layout[2] = -50;
  const w = await deploy(module, data);
  w.wall_order(0, 0, 0);
  w.fire_at_will(0, 1);
  step(w, 640);
  const u = unit(w, 0);
  assert.ok(u[13] > 0, JSON.stringify(u));
  assert.equal(u[6], 10);
});
test("ladders expose the first climber before the last and towers deliver a faster wave", async () => {
  for (const mode of [1, 2]) {
    const w = await deploy(module, assaultScene({}, 12));
    assert.equal(w.wall_order(161, 0, mode), 1);
    step(w, 150);
    if (mode === 1) {
      assert.ok(w.wall_height(16100) > 0);
      assert.equal(w.wall_height(16111), 0);
    } else assert.equal(w.wall_height(16100), 0);
    step(w, 290);
    assert.equal(w.wall_state(161, 2), mode === 2 ? 1 : 0);
    step(w, 240);
    assert.equal(w.wall_state(161, 7), 12);
    assert.equal(w.wall_order(161, 0, 3), 1);
    step(w, 200);
    assert.ok(unit(w, 161)[1] > 0);
  }
});
test("assault restrictions cover height, side, capacity, unit type and distance", async () => {
  for (const [section, size, k, mode] of [
    [{ height: 10 }, 8, 0, 1],
    [{ height: 15 }, 8, 0, 2],
    [{}, 15, 0, 1],
    [{}, 5, 0, 2],
    [{}, 10, 1, 1],
    [{}, 8, 0, 0],
  ]) {
    const d = assaultScene(section, size);
    d.groups[2].kind = k;
    const w = await deploy(module, d);
    assert.equal(w.wall_order(161, 0, mode), 0);
    assert.equal(w.wall_order(160, 0, 1), 0);
  }
});
test("defenders can repel a ladder but a tower survives two responses", async () => {
  for (const mode of [1, 2]) {
    const w = await deploy(module, assaultScene());
    w.wall_order(0, 0, 0);
    step(w, 200);
    w.wall_order(161, 0, mode);
    assert.equal(w.wall_order(0, 0, 9), 1);
    assert.equal(w.wall_order(0, 0, 9), 0);
    step(w, 181);
    assert.equal(w.wall_order(0, 0, 9), 1);
    step(w, 2);
    assert.equal(w.wall_state(161, 3), mode === 1 ? 0 : 220);
  }
});
test("countermining and water prevent structural damage", async () => {
  for (const [material, mode] of [
    ["stone", 5],
    ["timber", 7],
  ]) {
    const w = await deploy(
      module,
      assaultScene({ material, thickness: 1, strength: 90 }),
    );
    assert.equal(w.wall_order(161, 0, mode), 1);
    assert.equal(w.wall_order(0, 0, mode + 1), 1);
    step(w, 600);
    assert.equal(w.fort_state(0, 0), 90);
    const v = await deploy(
      module,
      assaultScene({ material, thickness: 1, strength: 90 }),
    );
    v.wall_order(161, 0, mode);
    step(v, 600);
    assert.equal(v.fort_state(0, 0), 0);
  }
});
test("a collapsed wall drops occupants and stops providing cover", async () => {
  const w = await deploy(module, assaultScene({ strength: 40 }));
  w.wall_order(0, 0, 0);
  step(w, 200);
  w.siege_order(160, 0);
  step(w, 30);
  assert.equal(w.fort_state(0, 5), 3);
  assert.equal(w.wall_height(0), 0);
  assert.equal(w.wall_state(0, 0), 0);
});
test("siege AI directs fire at the weakest wall and sends infantry in", async () => {
  const w = await deploy(module, assaultScene({ strength: 40 }));
  assert.equal(w.siege_ai(160, 161), 1);
  step(w, 100);
  assert.equal(w.fort_state(0, 0), 0);
  assert.ok(w.fort_state(1, 0) > 0);
  step(w, 410);
  assert.ok(unit(w, 161)[1] > 0, JSON.stringify(unit(w, 161)));
});
test("the drawbridge and portcullis independently block the moat route", async () => {
  const { gateScene } = await import("../packages/browser/siege-scene.js");
  const w = await deploy(module, gateScene());
  const move = (goal = 9) => {
    w.command(161, 0, goal, 0, 5);
    step(w, 510);
    return unit(w, 161)[1];
  };
  assert.ok(move() < -11);
  assert.equal(w.gate(0, 3, 1), 1);
  assert.ok(move() <= 0);
  const inner = move(-3);
  assert.ok(inner > -12 && inner <= 0, String(inner));
  assert.equal(w.gate(0, 0, 1), 1);
  assert.ok(move() > 0);
});
test("a water gap prevents deploying a tower from the opposite bank", async () => {
  const d = assaultScene();
  d.ground[156] = "w".repeat(321);
  const w = await deploy(module, d);
  assert.equal(w.wall_order(161, 0, 2), 0);
});
test("a simultaneous boarding action turns into melee above the ground", async () => {
  const d = assaultScene();
  d.groups[0].kind = 0;
  d.groups[0].ammo = 0;
  const w = await deploy(module, d);
  w.wall_order(0, 0, 0);
  step(w, 205);
  assert.equal(w.wall_state(0, 7), 10);
  w.wall_order(161, 0, 2);
  step(w, 260);
  assert.equal(unit(w, 0)[6] + unit(w, 161)[6], 20);
  step(w, 560);
  assert.ok(unit(w, 0)[6] + unit(w, 161)[6] < 20);
});
test("two batteries focus on a common breach before releasing infantry", async () => {
  const data = assaultScene({ strength: 145 });
  const second = structuredClone(data.groups[1]);
  second.layout[1] = 20;
  data.groups.push(second);
  const w = await deploy(module, data);
  assert.equal(w.siege_ai(160, 161), 1);
  assert.equal(w.siege_ai(162, 161), 1);
  step(w, 1);
  for (const id of [160, 162]) assert.equal(w.siege_state(id, 4), 1);
  step(w, 24);
  assert.equal(w.fort_state(0, 0), 0);
  assert.equal(w.fort_state(1, 0), w.fort_state(1, 1));
});
test("fire pots ignite timber only and keep burning after cease fire", async () => {
  for (const material of ["timber", "stone"]) {
    const d = assaultScene({ material }, 10, "firepot");
    const w = await deploy(module, d);
    assert.equal(w.siege_order(160, 0), 1);
    step(w, 72);
    w.siege_order(160, 0xffffffff);
    const hp = w.fort_state(0, 0);
    assert.equal(w.fort_state(0, 3) > 0, material === "timber");
    step(w, 90);
    assert.equal(w.fort_state(0, 0) < hp, material === "timber");
  }
});
test("occupied gate cannot open, adjacent wall must be connected and near level", async () => {
  const data = assaultScene({ kind: "gate" });
  data.fortifications[1].height = 12;
  data.fortifications[2].a = [8, 0];
  const w = await deploy(module, data);
  assert.equal(w.wall_order(0, 0, 0), 1);
  step(w, 220);
  assert.equal(w.gate(0, 0, 1), 0);
  for (const face of [1, 2]) assert.equal(w.wall_order(0, face, 4), 0);
  assert.equal(w.wall_order(0, 0, 3), 1);
  step(w, 180);
  assert.equal(w.gate(0, 0, 1), 1);
});
test("a moving tower rolls with its crew, deploys, and only then boards", async () => {
  const data = assaultScene();
  data.groups[2].layout[2] = -21;
  const w = await deploy(module, data);
  assert.equal(w.wall_order(161, 0, 2), 1);
  step(w, 120);
  assert.equal(w.wall_state(161, 8), 1);
  assert.equal(w.wall_height(16100), 0);
  assert.ok(unit(w, 161)[1] > -17 && unit(w, 161)[1] < -13);
  step(w, 240);
  assert.equal(w.wall_state(161, 8), 0);
  assert.equal(w.wall_height(16100), 0);
  step(w, 430);
  assert.equal(w.wall_state(161, 7), 10);
});
test("a tower detours around an obstacle and refuses a continuous moat", async () => {
  const d = assaultScene();
  d.groups[2].layout[2] = -24;
  for (const z of [-14, -15])
    d.ground[160 + z] = "g".repeat(155) + "w".repeat(11) + "g".repeat(155);
  const w = await deploy(module, d);
  assert.equal(w.wall_order(161, 0, 2), 1);
  let lateral = 0;
  for (let i = 0; i < 28; i++) {
    step(w, 25);
    lateral = Math.max(lateral, Math.abs(unit(w, 161)[0]));
  }
  assert.ok(lateral > 7);
  assert.equal(w.wall_state(161, 8), 0);
  d.ground[146] = "w".repeat(321);
  assert.equal((await deploy(module, d)).wall_order(161, 0, 2), 0);
});
test("one AI order takes three enclosures in sequence", async () => {
  const { ringsScene } = await import("../packages/browser/siege-scene.js");
  const w = await deploy(module, ringsScene());
  assert.equal(w.siege_ai(160, 161), 1);
  const rings = new Set();
  for (let i = 0; i < 75; i++) {
    step(w, 30);
    const r = w.siege_ring(160);
    rings.add(r);
    if (r > 1) assert.ok(unit(w, 161)[1] > (r - 2) * 20);
    if (!r) break;
  }
  assert.deepEqual([...rings], [1, 2, 3, 0]);
  assert.ok(unit(w, 161)[1] > 42);
  for (const id of [0, 6, 12]) assert.equal(w.fort_state(id, 0), 0);
});
test("AI moves its cannon through a breach when the next gate is masked", async () => {
  const { ringsScene } = await import("../packages/browser/siege-scene.js");
  const d = ringsScene(2);
  for (let i = 6; i < 12; i++) {
    const f = d.fortifications[i];
    f.a = [f.a[0] + 15, f.a[1]];
    f.b = [f.b[0] + 15, f.b[1]];
  }
  const w = await deploy(module, d);
  assert.equal(w.siege_ai(160, 161), 1);
  for (let i = 0; i < 80 && w.siege_ring(160); i++) step(w, 30);
  assert.equal(
    w.siege_ring(160),
    0,
    JSON.stringify([unit(w, 160), unit(w, 161), w.fort_state(6, 0)]),
  );
  assert.ok(unit(w, 160)[1] > -6);
  assert.ok(unit(w, 161)[1] > 22);
  assert.equal(w.fort_state(6, 0), 0);
});
test("a move order releases the tower crew without teleporting them", async () => {
  const d = assaultScene();
  d.groups[2].layout[2] = -26;
  const w = await deploy(module, d);
  w.wall_order(161, 0, 2);
  step(w, 30);
  w.command(161, 8, -30, 0, 5);
  step(w, 2);
  assert.equal(w.wall_state(161, 0), 0);
  assert.ok(unit(w, 161)[1] < -20);
});
