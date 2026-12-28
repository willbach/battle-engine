import { test, expect } from "@playwright/test";
import { validateReplay, validCommand } from "../../apps/web/src/replay";
import { formationDestinations } from "../../packages/protocol/layout";
import {
  UNIT_OFFSET as U,
  UNIT_STRIDE as S,
  SNAPSHOT_FLOATS,
} from "../../packages/protocol";
test("replays reject malformed commands and incompatible builds", () => {
  const good = {
    version: 1,
    engine: "test",
    frames: 30,
    events: [{ frame: 0, command: { type: "begin", ai: false } }],
  };
  expect(validateReplay(good, "test")).toEqual(good);
  for (const bad of [
    { ...good, engine: "old" },
    { ...good, frames: Infinity },
    { ...good, events: [{ frame: 31, command: { type: "reset" } }] },
    {
      ...good,
      events: [
        {
          frame: 0,
          command: { type: "move", x: 0, z: 0, facing: 0, columns: 10 },
        },
      ],
    },
  ])
    expect(() => validateReplay(bad, "test")).toThrow();
  expect(
    validCommand({ type: "setup", map: 6, difficulty: 1, objective: 0 }),
  ).toBe(false);
  expect(
    validCommand({
      type: "directive",
      ids: [0],
      mode: 1,
      x: 0,
      z: 0,
      preserve: "yes",
    } as any),
  ).toBe(false);
  expect(
    validCommand({
      type: "directive",
      ids: [0, 1],
      mode: 1,
      x: 0,
      z: 0,
      preserve: true,
      columns: 10,
      facing: 1,
    }),
  ).toBe(true);
});
test("group layout preserves relative positions and separates attack destinations", () => {
  const state = new Float32Array(SNAPSHOT_FLOATS);
  for (const [id, x, z, angle, columns] of [
    [0, -25, 40, 0.2, 8],
    [1, 15, 70, 0.6, 12],
  ]) {
    state.set([x, z, angle, columns, 0, 0, 100], U + id * S);
  }
  const order = { ids: [0, 1], x: 0, z: -50, facing: 0, columns: 10 };
  const line = formationDestinations(state, order);
  expect(line[0].x).toBeLessThan(line[1].x);
  expect(line[0].z).toBe(-50);
  const keep = formationDestinations(state, { ...order, preserve: true });
  expect(keep[1].x - keep[0].x).toBe(40);
  expect(keep[1].z - keep[0].z).toBe(30);
  expect(keep[0].columns).toBe(8);
  expect(keep[1].facing).toBeCloseTo(0.6);
});

test("crossbow configuration is valid in replays", () => {
  expect(validCommand({ type: "configure", ids: [0, 10], kind: 10 })).toBe(
    true,
  );
  expect(validCommand({ type: "configure", ids: [0], kind: 33 })).toBe(false);
});

test("large group orders use separate rows and retain spacing at field edges", () => {
  const s = new Float32Array(SNAPSHOT_FLOATS);
  for (let id = 0; id < 20; id++) {
    const b = U + id * S;
    s[b + 5] = 0;
    s[b + 6] = 100;
    s[b + 17] = 1;
  }
  const layout = formationDestinations(s, {
    ids: Array.from({ length: 20 }, (_, i) => i),
    x: 120,
    z: 120,
    facing: 0,
    columns: 20,
  });
  expect(new Set(layout.map((p) => p.z)).size).toBeGreaterThan(1);
  expect(new Set(layout.map((p) => `${p.x},${p.z}`)).size).toBe(20);
  expect(
    layout.every((p) => Math.abs(p.x) <= 140 && Math.abs(p.z) <= 140),
  ).toBe(true);
});

test("replay validates historical arms against the selected formation", () => {
  const c = {
    type: "configure" as const,
    kind: 2,
    ids: [0],
    weaponId: "english-longbow",
    sidearmId: "gladius",
  };
  expect(validCommand(c)).toBe(true);
  for (const other of [
    { weaponId: "maxim-gun" },
    { sidearmId: "pike" },
    { weaponId: undefined },
    { weaponId: "bogus" },
  ]) {
    expect(validCommand({ ...c, ...other })).toBe(false);
  }
  const replay = {
    version: 1,
    engine: "arsenal",
    frames: 1,
    events: [{ frame: 0, command: c }],
  };
  expect(validateReplay(replay, "arsenal")).toEqual(replay);
});

test("armor replay uses slot-specific IDs and rejects invalid equipment", () => {
  const c = {
    type: "protection" as const,
    ids: [0],
    defenses: ["gambeson", "kettle-hat", null, "pavise", null],
  };
  expect(validCommand(c)).toBe(true);
  for (const defenses of [
    [],
    ["gambeson"],
    ["pavise", null, null, null, null],
    [null, "bogus", null, null, null],
  ]) {
    expect(validCommand({ ...c, defenses })).toBe(false);
  }
  const replay = {
    version: 1,
    engine: "armor",
    frames: 1,
    events: [{ frame: 0, command: c }],
  };
  expect(validateReplay(replay, "armor")).toEqual(replay);
});
