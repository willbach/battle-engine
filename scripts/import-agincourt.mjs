import { validate } from "../packages/browser/terrain.js";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url);
const path = resolve(
  process.argv[2] || "../atlas/command",
);
// A scenario-enabled atlas owns the reconstructed groups. Keep the legacy adapter
// below for older atlas checkouts with only the command drill.
if (existsSync(resolve(path, "../history/scenarios/agincourt.json"))) {
  const scenario = JSON.parse(
    readFileSync(resolve(path, "../fieldwork/agincourt.json"), "utf8"),
  );
  const terrain = JSON.parse(
    readFileSync(resolve(path, "../fieldwork/relief/agincourt.json"), "utf8"),
  );
  assert.equal(scenario.geography.battle, "agincourt");
  assert.equal(
    scenario.geography.version,
    terrain.geography.version,
    "Rebuild the atlas scenario first",
  );
  writeFileSync(
    "content/agincourt.json",
    JSON.stringify(validate(scenario), null, 2) + "\n",
  );
  process.exit(0);
}
const atlas = require(path + "/agincourt.js");
const { channels, setup } = require(path + "/signals.js");
const game = { units: Array.from({ length: 8 }, () => ({})), comms: setup() };
atlas.deploy(game);
const kinds = [2, 29, 29, 2, 1, 7, 7, 1];
const sizes = [50, 35, 35, 50, 50, 100, 100, 50];
// Frontage, origin and intervals in the engine's compact field.
const layout = [
  [5, -88, 55, 13, 7],
  [5, -23, 57, 9, 7],
  [5, 23, 57, 9, 7],
  [5, 88, 55, 13, 7],
  [2, -101, 8, 20, -10],
  [11, 0, 9, 13, -13],
  [11, 0, -69, 13, -13],
  [2, 101, 8, 20, -10],
];
const groups = game.units.map(({ label, n, ammo }, i) => {
  const count = n / sizes[i];
  assert(Number.isInteger(count));
  return {
    label,
    side: i < 4 ? 0 : 1,
    columns: sizes[i] === 35 ? 7 : 10,
    advance:
      i < 4
        ? undefined
        : {
            tick: i === 6 ? 361 : 1,
            ...(i === 5 || i === 6 ? { chargeRange: 28 } : {}),
            ...(i === 6 ? { rankDelay: 60, lineZ: 78 } : {}),
            dx: -layout[i][1] * 0.13,
            dz: i === 6 ? 150 : i === 5 ? 82 : 85,
          },
    count,
    size: sizes[i],
    kind: kinds[i],
    defenses:
      kinds[i] === 2
        ? ["gambeson", "kettle-hat", null, null, null]
        : [
            "white-armor",
            "visored-bascinet",
            "articulated-plate-arm-and-leg-harness",
            null,
            null,
          ],
    ...(kinds[i] === 2 ? { weaponId: "english-longbow" } : {}),
    ammo,
    layout: layout[i],
  };
});
for (const i of [0, 4])
  assert(groups.slice(i, i + 4).reduce((a, g) => a + g.count, 0) <= 160);
const terrain = JSON.parse(
  readFileSync(resolve(path, "../fieldwork/relief/agincourt.json"), "utf8"),
);
assert.equal(terrain.geography.battle, "agincourt");
const signals = ["voice", "flag", "trumpet", "courier"].map((key) => {
  const { name, range, combat, orders, delay, kind } = channels[key];
  return {
    name,
    range,
    combat,
    orders: orders.filter((o) =>
      ["Attack", "Hold", "Move", "Retreat"].includes(o),
    ),
    delay,
    kind,
  };
});
writeFileSync(
  "content/agincourt.json",
  JSON.stringify(
    validate({
      title: "Agincourt",
      rally: { radius: 72, cooldownSeconds: 25, aiTrigger: 38 },
      armies: ["England", "France"],
      groups,
      ...terrain,
      mudIsFarmland: true,
      signals,
      hq: game.comms.hq,
      objective: atlas.objective,
    }),
    null,
    2,
  ) + "\n",
);
