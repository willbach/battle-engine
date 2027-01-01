import { impact } from "./impact.mjs";
import { rate, tune } from "./weapon-ratings.mjs";
import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync,
} from "node:fs";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const base = "content/arsenal/";
const balance = JSON.parse(read(base + "balance.json"));
const links = JSON.parse(read(base + "links.json")),
  references = JSON.parse(read(base + "references.json"));
const external = new Map();
for (const [label, url, terms] of references)
  for (const name of terms.split(";")) external.set(name, { label, url });
const roster = JSON.parse(read("content/unit-types.json"));
const exact = new Set([
  "Sword",
  "Axe",
  "Two-handed axe",
  "Dagger",
  "Spear",
  "Pike",
  "Bow",
  "Crossbow",
  "Matchlock gun",
  "Cannon",
  "Catapult",
]);
const rows = [],
  names = new Set(),
  known = new Set();
function id(s) {
  return s
    .normalize("NFKD")
    .toLowerCase()
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
for (const line of read(base + "types.txt", "utf8").split(/\r?\n/)) {
  if (!line || line.startsWith("#")) continue;
  const [family, region, items] = line.split("|");
  for (const item of items.split(";")) {
    const [name, ...aliases] = item.split("=");
    assert(name && region && family);
    for (const n of [name, ...aliases]) {
      assert(!known.has(id(n)), n);
      known.add(id(n));
    }
    names.add(name);
    const { met, index } = links[name] ?? {},
      source = external.get(name);
    const evidence = source
      ? "Institutional reference"
      : met
        ? "Dated object"
        : index
          ? "Index match"
          : "Needs research";
    const { profile, stats: baseStats } = rate(id(name), family);
    const levels = balance[id(name)];
    const stats = levels ? tune(baseStats, levels) : baseStats;
    const support = exact.has(name) ? "Generic profile" : "Approximation";
    stats.impact = impact(id(name), family, stats);
    const primary = roster
      .filter(
        (t) =>
          (t.weapon === profile ||
            (profile === "dagger" && t.weapon === "sword")) &&
          (family !== "Lance" || t.category === "cavalry") &&
          (!["mine", "obstacle"].includes(stats.mode) ||
            t.category === "infantry") &&
          (name !== "Two-handed axe" || t.base_kind === 9),
      )
      .map((t) => t.id);
    const secondary = roster
      .filter(
        (t) =>
          (t.base_kind === 3 &&
            family === "Bayonet" &&
            name !== "Plug bayonet") ||
          (t.sidearm === profile &&
            stats.mode === "melee" &&
            stats.reach <= 2.25 &&
            !["Naval", "Siege assault"].includes(family)),
      )
      .map((t) => t.id);
    assert(primary.length, name);
    const key = [...id(name)].reduce(
      (v, c) => Math.imul(v ^ c.charCodeAt(0), 16777619) >>> 0,
      2166136261,
    );
    assert(key && !rows.some((r) => r.key === key), name);
    const record = {
      id: id(name),
      key,
      stats,
      name,
      aliases,
      family,
      region,
      evidence,
      profile,
      support,
      primary,
      secondary,
      sources: [],
    };
    if (source) record.sources.push(source);
    if (met) {
      assert(met.start <= met.end && met.end < 1900);
      record.object = met;
      record.sources.push({
        label: "The Met · " + met.label,
        url: "https://www.metmuseum.org/art/collection/search/" + met.object,
      });
    }
    if (index)
      record.sources.push({
        label: "Index · " + decodeURIComponent(index).replaceAll("_", " "),
        url: "https://en.wikipedia.org/wiki/" + index,
      });
    rows.push(record);
  }
}
for (const name of [...external.keys(), ...Object.keys(links)])
  assert(names.has(name), name);
rows.sort((a, b) => a.name.localeCompare(b.name, "en"));
const ratings = rows.map(
  ({ key, id, name, family, primary, secondary, stats, evidence }) => ({
    key,
    id,
    name,
    family,
    primary,
    secondary,
    stats,
    evidence,
  }),
);
write(base + "ratings.json", JSON.stringify(ratings) + "\n");
const statKeys = [...new Set(rows.flatMap((r) => Object.keys(r.stats)))];
const data = {
  cutoffExclusive: 1900,
  roster: roster.map(({ id, name, weapon, sidearm, count }) => ({
    id,
    name,
    weapon,
    sidearm,
    count,
  })),
  weapons: rows,
};
const json = JSON.stringify(data, null, 2) + "\n";
write(base + "catalog.json", json);
const fields = [
  "id",
  "name",
  "aliases",
  "family",
  "region",
  "evidence",
  "profile",
  "support",
  "primary",
  "secondary",
  ...statKeys,
  "objectStart",
  "objectEnd",
  "objectCulture",
  "sources",
];
const csv =
  [
    fields,
    ...rows.map((r) =>
      fields.map(
        (k) =>
          ({
            ...r.stats,
            objectStart: r.object?.start,
            objectEnd: r.object?.end,
            objectCulture: r.object?.culture,
            sources: r.sources.map((s) => s.url),
          })[k] ?? r[k],
      ),
    ),
  ]
    .map((row) =>
      row
        .map(
          (v) =>
            '"' +
            String(Array.isArray(v) ? v.join(" | ") : (v ?? "")).replaceAll(
              '"',
              '""',
            ) +
            '"',
        )
        .join(","),
    )
    .join("\r\n") + "\r\n";
const dir = process.argv[2] ?? "reports/arsenal";
mkdirSync(dir, { recursive: true });
write(dir + "/weapons.csv", "\ufeff" + csv);
write(dir + "/weapons.json", json);
write(
  dir + "/weapons.html",
  read(base + "template.html", "utf8").replace("/*DATA*/", () =>
    JSON.stringify(data).replaceAll("<", "\\u003c"),
  ),
);
console.log(
  rows.length,
  new Set(rows.map((t) => t.family)).size,
  rows.filter((t) => t.object).length,
);
for (const field of ["evidence", "support"])
  console.log(
    Object.fromEntries(
      Object.entries(Object.groupBy(rows, (r) => r[field])).map(([k, v]) => [
        k,
        v.length,
      ]),
    ),
  );
