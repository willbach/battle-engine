import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import battle from "../content/agincourt.json" with { type: "json" };
import { validate } from "../packages/browser/terrain.js";

const wasm = await WebAssembly.compile(
  await readFile(
    new URL("../apps/web/public/battle-32000.wasm", import.meta.url),
  ),
);

function setup(doctrines) {
  const w = new WebAssembly.Instance(wasm).exports;
  const data = validate({
    ...battle,
    doctrines,
    ground: Array(321).fill("g".repeat(321)),
    heights: Array(6561).fill(0),
    objective: { x: 125, y: 70, radius: 14, hold: 15, limit: 90 },
    groups: [0, 1].map((side) => ({
      side,
      kind: 1,
      count: 1,
      columns: 8,
      size: 40,
      ammo: 0,
      layout: [1, -25, side ? -19 : 19, 20, 0],
    })),
  });
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  const ptr = w.scenario_buffer(bytes.length);
  new Uint8Array(w.memory.buffer, ptr, bytes.length).set(bytes);
  assert.equal(w.load_scenario(), 1);
  w.reset();
  w.begin(1);
  w.automate_player(1);
  return w;
}

test("Scenario automation requires an opt-in per side and resets with the world", () => {
  for (const side of [0, 1]) {
    const w = setup(side ? [null, "Mounted wings"] : ["Mounted wings", null]);
    for (let t = 0; t < 44; t++) w.step();
    assert.equal(w.reaction_count(side * 160), 0);
    w.step();
    assert.equal(w.reaction_kind(side * 160), 3);
    assert.equal(w.reaction_count((1 - side) * 160), 0);
    w.reset();
    assert.equal(w.reaction_count(side * 160), 0);
  }
});

test("Manual control overrides the doctrine of the AI", () => {
  const w = setup(["Mounted wings", "Mounted wings"]);
  w.manual_control(0);
  for (let t = 0; t < 90; t++) w.step();
  assert.equal(w.reaction_count(0), 0);
  assert.equal(w.reaction_count(160), 1);
});

test("Scenario loading rejects cumulative formation overflow on either side", () => {
  for (const side of [0, 1]) {
    const w = new WebAssembly.Instance(wasm).exports;
    const capacity = w.formations_per_side();
    assert.equal(capacity, 160);
    const data = validate(structuredClone(battle));
    const group = data.groups.find((g) => g.side === side);
    data.groups = [
      { ...group, count: capacity },
      { ...group, count: 1 },
      { ...group, side: 1 - side, count: 1 },
    ];
    const bytes = new TextEncoder().encode(JSON.stringify(data));
    const ptr = w.scenario_buffer(bytes.length);
    new Uint8Array(w.memory.buffer, ptr, bytes.length).set(bytes);
    assert.equal(w.load_scenario(), 0);
  }
});
