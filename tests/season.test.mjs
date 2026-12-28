import test from "node:test";
import assert from "node:assert/strict";
import {
  growth,
  settings,
  cover,
  bakeCover,
} from "../packages/browser/season.js";
const at = (
  month,
  latitude = 48,
  elevation = 0,
  grass = "meadow",
  crop = "winter",
) => growth({ month, latitude, elevation, grass, crop });
test("local seasons invert, tropical seasonality stays weak and leaf fall moves earlier toward the pole", () => {
  for (let m = 1; m <= 12; m++)
    assert.deepEqual(at(m, 52), at(1 + ((m + 5) % 12), -52));
  assert.equal(at(1, 0).leaf, 1);
  assert.equal(at(1).leaf, 0);
  assert.ok(at(4, 40).leaf > at(4, 58).leaf);
  assert.ok(at(10, 58).leaf < at(10, 40).leaf);
  assert.ok(at(10).autumn > at(7).autumn);
  assert.ok(at(5, 48, 1800).leaf < at(5).leaf);
});
test("meadow persists into autumn, grazing and altitude shorten it", () => {
  for (const month of [7, 9, 10]) assert.ok(at(month).grass > at(2).grass);
  assert.ok(at(7).grass > at(7, 48, 1600).grass);
  for (const grass of ["steppe", "alpine", "pasture"])
    assert.ok(at(7).grass > at(7, 48, 0, grass).grass);
  assert.equal(cover("q", at(7, 48, 0, "pasture")), "-");
});
test("harvest and fallow fields keep soil but lose cover", () => {
  for (const [crop, peak] of [
    ["winter", 7],
    ["spring", 8],
    ["late", 9],
  ]) {
    assert.equal(cover("c", at(peak, 48, 0, "meadow", crop)), "q");
    assert.equal(cover("c", at(peak + 1, 48, 0, "meadow", crop)), "-");
  }
  assert.equal(at(7, 48, 0, "meadow", "fallow").crop, 0);
});
test("terrain altitude uses absolute metres and both sides of one map can differ", () => {
  const data = {
    geography: { widthM: 1200, centerM: 700, latitude: 48 },
    season: { month: 5 },
    ground: ["ff"],
    heights: Array(6561).fill(0),
  };
  const grid = bakeCover(data, (_, x) => (x === -160 ? -180 : 250));
  assert.deepEqual(grid, ["fo"]);
  assert.deepEqual(data.ground, ["ff"]);
});
test("historical defaults and range validation", () => {
  const g = { geography: { latitude: 57.47, centerM: 153 } };
  assert.equal(settings(g, undefined, "16 April 1746").month, 4);
  for (const season of [
    { month: 13 },
    { month: 1.6 },
    { latitude: 91 },
    { elevation: 10000 },
    { grass: "unknown" },
    { crop: "unknown" },
  ])
    assert.throws(() => settings({ season }));
});
