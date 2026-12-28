import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync,
} from "node:fs";
import assert from "node:assert/strict";
const base = "content/defenses/";
const sources = JSON.parse(read(base + "sources.json"));
const materials = JSON.parse(read(base + "materials.json"));
const attacks = [
  "cut",
  "chop",
  "thrust",
  "impact",
  "arrow",
  "bolt",
  "bullet",
  "heavy",
  "blast",
];
const slug = (s) =>
  s
    .normalize("NFKD")
    .toLowerCase()
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const rows = [];
for (const line of read(base + "types.txt", "utf8").split(/\r?\n/)) {
  if (!line || line.startsWith("#")) continue;
  const [slot, region, material, coverage, burden, items] = line.split("|");
  for (const item of items.split(";")) {
    const [name, ...aliases] = item.split("="),
      id = slug(name),
      key = [...id].reduce(
        (v, c) => Math.imul(v ^ c.charCodeAt(0), 16777619) >>> 0,
        2166136261,
      );
    assert(name && key && !rows.some((w) => w.key === key || w.id === id), id);
    assert(
      ["body", "head", "limbs", "shield", "mount"].includes(slot) &&
        materials[material]?.length === attacks.length &&
        +coverage <= 100 &&
        +burden >= 0,
      id,
    );
    const source = sources[id];
    const size =
      slot !== "shield" ? 0 : +coverage < 40 ? 1 : +coverage < 65 ? 2 : 3;
    rows.push({
      id,
      key,
      slot,
      name,
      aliases,
      region,
      material,
      coverage: +coverage,
      burden: +burden,
      size,
      resistance: materials[material],
      source:
        typeof source === "number"
          ? "https://www.metmuseum.org/art/collection/search/" + source
          : (source ?? null),
    });
  }
}
for (const id in sources)
  assert(
    rows.some((w) => w.id === id),
    id,
  );
rows.sort((a, b) => a.name.localeCompare(b.name, "en"));
const data = { cutoffExclusive: 1900, attacks, items: rows };
const json = JSON.stringify(data) + "\n";
write(base + "catalog.json", json);
const dir = process.argv[2] ?? "reports/arsenal";
mkdirSync(dir, { recursive: true });
write(dir + "/defenses.json", json);
const keys = [
  "id",
  "slot",
  "name",
  "aliases",
  "region",
  "material",
  "coverage",
  "burden",
  ...attacks,
  "source",
];
const csv = [
  keys,
  ...rows.map((r) =>
    keys.map((k) =>
      attacks.includes(k) ? r.resistance[attacks.indexOf(k)] : r[k],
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
  .join("\r\n");
write(dir + "/defenses.csv", "\ufeff" + csv + "\r\n");
write(
  dir + "/defenses.html",
  read(base + "template.html", "utf8").replace("/*DATA*/", () =>
    json.replaceAll("<", "\\u003c"),
  ),
);
console.log(
  rows.length,
  Object.keys(sources).length,
  Object.fromEntries(
    Object.entries(Object.groupBy(rows, (r) => r.slot)).map(([k, v]) => [
      k,
      v.length,
    ]),
  ),
);
