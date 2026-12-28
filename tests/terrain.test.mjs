import { test } from "node:test";
import assert from "node:assert/strict";
import {
  generate,
  validate,
  surfaces,
  heightAt,
  infer,
} from "../packages/browser/terrain.js";
import battle from "../content/agincourt.json" with { type: "json" };
test("all land presets support the roster and cover the surface library", () => {
  const seen = new Set();
  for (let i = 0; i < 9; i++) {
    const map = generate("1415", i);
    validate({ ...battle, ...map });
    assert.equal(map.heights[3280], heightAt(map, 0, 0));
    for (const key of map.ground.join("")) seen.add(key);
  }
  assert.deepEqual(seen, new Set(Object.keys(surfaces)));
  assert.equal(surfaces.a[3], 0);
  assert.equal(surfaces.r[3], 0);
  assert.equal(surfaces.w[2], 0);
  assert.equal(surfaces.b[3], 1);
});
test("repeatable river, different seeds and terrain hints", () => {
  assert.equal(infer("Crossing a river"), 1);
  assert.equal(infer("naval"), 9);
  assert.deepEqual(generate("a", 1), generate("a", 1));
  assert.notDeepEqual(generate("a", 1).heights, generate("b", 1).heights);
});
test("invalid grids, blocked deployments and oversized armies fail before launch", () => {
  assert.throws(() => validate({ ...battle, heights: [] }));
  assert.throws(() => validate({ ...battle, ...generate(1, 9) }));
  assert.throws(() =>
    validate({ ...battle, groups: [{ ...battle.groups[0], count: 161 }] }),
  );
});
test("rally settings are optional and checked before loading a battle", () => {
  const { rally, ...defaults } = battle;
  assert.equal(validate(defaults).rally, undefined);
  assert.deepEqual(validate(battle).rally, {
    radius: 72,
    cooldownSeconds: 25,
    aiTrigger: 38,
  });
  for (const bad of [
    { radius: 0 },
    { cooldownSeconds: 1.5 },
    { cooldownSeconds: -1 },
    { aiTrigger: 100 },
    { radius: Infinity },
  ]) {
    assert.throws(
      () => validate({ ...battle, rally: { ...rally, ...bad } }),
      /Invalid rally rules/,
    );
  }
});
test("only farmland presets inherit the muddy field rule from Agincourt", () => {
  assert.equal(battle.mudIsFarmland, true);
  assert.equal(battle.ground[160][160], "m");
  for (let region = 0; region < 9; region++) {
    const field = validate({ ...battle, ...generate("1415", region) });
    assert.equal(field.mudIsFarmland, region === 0);
  }
});
