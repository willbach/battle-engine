import { readFileSync } from "node:fs";
const pct = (n, d) => (d ? ((n * 100) / d).toFixed(1) + "%" : "—");
for (const path of process.argv.slice(2)) {
  const rows = readFileSync(path, "utf8")
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line));
  if (!rows.length) continue;
  if (new Set(rows.map((r) => r.seed)).size !== rows.length)
    throw Error("Duplicate seed");
  const n = rows.length;
  console.log(
    path,
    n,
    "battles. English wins, French wins, draws",
    ...[0, 1, 2].map((w) => rows.filter((r) => r.winner === w).length),
  );
  for (const side of ["english", "french"]) {
    const a = rows.map((r) => r[side]);
    const sum = (f) => a.reduce((x, r) => x + f(r), 0);
    const total = (k) => sum((r) => r[k]);
    const keys = [
      "deployed",
      "unique",
      "routs",
      "shattered",
      "attempts",
      "calls",
      "boosted",
      "rallied",
      "rerouted",
      "withdrawn",
      "ready_once",
      "ready_during_cooldown",
      "leader_lost",
    ];
    if (a.every((r) => Object.hasOwn(r, "held_10s")))
      keys.push("held_10s", "rerouted_within_5s");
    for (const r of a) {
      if (
        r.unique + r.rerouted !== r.routs ||
        r.rerouted > r.rallied ||
        r.rallied > r.boosted ||
        r.calls > r.attempts
      )
        throw Error("Inconsistent transition counts");
    }
    console.log(side, keys.map((k) => k + "=" + total(k)).join(" "));
    console.log(
      "Routed",
      pct(total("unique"), total("deployed")),
      "Recovered",
      pct(total("rallied"), total("routs")),
      "Rallies in",
      a.filter((r) => r.rallied).length,
      "battles. Mean survivors",
      total("survivors") / n,
    );
    console.log(
      "Routed formation-seconds. Ineligible, ready, exhausted, far, unsafe, no leader",
      ...a[0].conditions.map((_, i) => sum((r) => r.conditions[i])),
    );
    console.log(
      "Groups [routs, recoveries, shattered]",
      JSON.stringify(
        a[0].groups.map((g, i) => g.map((_, j) => sum((r) => r.groups[i][j]))),
      ),
    );
  }
}
