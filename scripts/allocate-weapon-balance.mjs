// Allocate only for new ties. Existing assignments are stable across additions.
// Rebuild the catalog before and after this optional authoring step.
import { tune, rate } from "./weapon-ratings.mjs";
import fs from "node:fs";
const rows = JSON.parse(
  fs.readFileSync("content/arsenal/catalog.json"),
).weapons;
const levels = [0, 1, -1, 2, -2, 3, -3];
const options = levels
  .flatMap((x) =>
    levels.flatMap((y) => levels.slice(0, 5).map((z) => [x, y, z])),
  )
  .sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
const file = "content/arsenal/balance.json";
const used = new Set(),
  balance = JSON.parse(fs.readFileSync(file));
function priority(w) {
  return balance[w.id]
    ? -2
    : w.support === "Generic profile" || w.stats.basis === "model estimate"
      ? -1
      : w.id.length;
}
for (const w of rows.sort((a, b) => priority(a) - priority(b))) {
  const { stats } = rate(w.id, w.family);
  for (const option of balance[w.id] ? [balance[w.id]] : options) {
    const s = option.some(Boolean) ? tune(stats, option) : stats;
    const sig = JSON.stringify(
      [
        "mode",
        "range",
        "reach",
        "cycle",
        "damage",
        "penetration",
        "handling",
        "effort",
        "speed",
        "dispersion",
        "shieldBreak",
        "shock",
        "blast",
      ].map((k) => s[k]),
    );
    if (
      used.has(sig) ||
      s.penetration < 0 ||
      s.penetration > (s.range ? 1 : 0.8)
    )
      continue;
    used.add(sig);
    if (option.some(Boolean)) balance[w.id] = option;
    break;
  }
}
if (used.size !== rows.length)
  throw Error("Resolve balance collisions manually");
fs.writeFileSync(
  file,
  "{\n" +
    Object.keys(balance)
      .sort()
      .map((k) => "  " + JSON.stringify(k) + ": " + JSON.stringify(balance[k]))
      .join(",\n") +
    "\n}\n",
);
