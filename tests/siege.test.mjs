import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { scene, deploy } from "../packages/browser/siege-scene.js";
import profiles from "../packages/browser/siege.json" with { type: "json" };
const wasm = await WebAssembly.compile(
  fs.readFileSync("apps/web/public/battle-32000.wasm"),
);
function step(w, n) {
  for (let i = 0; i < n; i++) w.step();
}
function pos(w, id) {
  let p = w.snapshot();
  return new Float32Array(w.memory.buffer, p + 4 * (256000 + 40 * id), 2)[1];
}
for (const [kind, e] of Object.entries(profiles.engines))
  test(kind + " fires on a gate and observes reload", async () => {
    const w = await deploy(wasm, scene(kind));
    assert.equal(w.siege_order(161, 0), 0);
    assert.equal(w.siege_order(160, 0), 1);
    step(w, 1);
    if (e.speed) assert.equal(w.fort_state(0, 0), w.fort_state(0, 1));
    step(w, e.ignition ? Math.ceil((68 / e.speed) * 30) : 145);
    assert.equal(
      w.fort_state(0, 0),
      w.fort_state(0, 1) - e.damage.timber * (kind === "ram" ? 2 : 1),
    );
    assert.equal(w.siege_state(160, 0), kind === "ram" ? 0 : 79);
  });
test("defender control and gate passage", async () => {
  for (const mode of ["closed", "open", "breach"]) {
    const w = await deploy(wasm, scene("cannon", { strength: 50 }));
    assert.equal(w.gate(1, 0, 1), 0);
    assert.equal(w.gate(0, 1, 1), 0);
    if (mode === "open") assert.equal(w.gate(0, 0, 1), 1);
    if (mode === "breach") {
      w.siege_order(160, 0);
      step(w, 35);
      assert.equal(w.fort_state(0, 0), 0);
      assert.equal(w.gate(0, 0, 0), 0);
    }
    w.command(161, 0, 22, 0, 5);
    step(w, 1200);
    const z = pos(w, 161);
    assert.ok(mode === "closed" ? z < 0 : z > 5, mode + " " + z);
  }
});
test("weapon range, wall dimensions and materials", async () => {
  for (const k of ["ram", "trebuchet", "ballista"]) {
    const w = await deploy(
      wasm,
      scene(
        k,
        { kind: "curtain", material: "brick", thickness: 2, height: 8 },
        k === "ram" ? 32 : 7,
      ),
    );
    assert.equal(w.siege_order(160, 0), 0);
    assert.equal(w.fort_state(0, 0), 3360);
  }
  for (const material of Object.keys(profiles.materials)) {
    const w = await deploy(wasm, scene("cannon", { material, strength: 500 }));
    w.siege_order(160, 0);
    step(w, 20);
    assert.equal(
      w.fort_state(0, 0),
      500 - profiles.engines.cannon.damage[material],
    );
  }
});
test("a high arc clears the outer wall and a low shot hits it", async () => {
  for (const k of ["mortar", "cannon"]) {
    const data = scene(k);
    data.fortifications.push({
      kind: "curtain",
      a: [-8, -34],
      b: [8, -34],
      height: 10,
    });
    const w = await deploy(wasm, data);
    w.siege_order(160, 0);
    step(w, 100);
    for (const id of [0, 3])
      assert.equal(
        w.fort_state(id, 0) < w.fort_state(id, 1),
        id === (k === "mortar" ? 0 : 3),
      );
  }
});
test("bad overrides and undersized crews fail validation", () => {
  for (const target of [
    { height: 32 },
    { strength: 0 },
    { thickness: 9 },
    { material: "glass" },
    { kind: "curtain", open: true },
  ])
    assert.throws(() => scene("ram", target));
  assert.throws(() => scene("unknown"));
});
test("cease fire preserves a launched shot and stops subsequent launches", async () => {
  const w = await deploy(wasm, scene("ballista"));
  w.siege_order(160, 0);
  step(w, 2);
  assert.equal(w.siege_order(160, 0xffffffff), 1);
  step(w, 280);
  assert.equal(w.fort_state(0, 0), w.fort_state(0, 1) - 38);
  assert.equal(w.siege_state(160, 0), 79);
});
test("last shot lands after the crew runs out of ammunition", async () => {
  const data = scene("onager");
  data.groups[1].ammo = 1;
  const w = await deploy(wasm, data);
  w.siege_order(160, 0);
  step(w, 100);
  assert.equal(w.siege_state(160, 0), 0);
  assert.equal(w.fort_state(0, 0), w.fort_state(0, 1) - 65);
  assert.equal(w.siege_order(160, 0), 0);
});
test("the engine rejects a crew below minimum size", async () => {
  const data = scene("traction");
  data.groups[1].size = 9;
  await assert.rejects(deploy(wasm, data), /Invalid siege/);
});
