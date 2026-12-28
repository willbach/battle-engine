// Compare like-for-like deployments. A formation can enter melee without landing a hit.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
function read(path) {
  const battles = readFileSync(path, "utf8")
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line));
  assert.equal(new Set(battles.map((row) => row.seed)).size, battles.length);
  return battles;
}
const [prior, current] = process.argv.slice(2).map(read);
const totals = (rows) => {
  const sum = (f) => rows.reduce((n, r) => n + f(r), 0);
  const reserves = (r) => r.french.contact_count[2];
  const hits = sum(reserves);
  return {
    battles: rows.length,
    EnglishWins: sum((r) => +(r.winner === 0)),
    FrenchWins: sum((r) => +(r.winner === 1)),
    deployed: rows.length * 66,
    melee: rows.every((r) => r.french.melee_count)
      ? sum((r) => r.french.melee_count[2])
      : null,
    dealtDamage: hits,
    min: Math.min(...rows.map(reserves)),
    max: Math.max(...rows.map(reserves)),
    fatigueAtFirstDamage: sum((r) => r.french.contact_fatigue[2]) / hits,
    exhausted: sum((r) => r.french.exhausted_at_contact[2]),
    reserveRouts: sum((r) => r.french.groups[2][0]),
    reserveRallies: sum((r) => r.french.groups[2][1]),
  };
};
console.table({ before: totals(prior), after: totals(current) });
const paired = prior.map((row) => {
  const match = current.find((b) => b.seed === row.seed);
  assert(match, "Missing seed " + row.seed);
  return {
    seed: row.seed,
    before: row.french.contact_count[2],
    after: match.french.contact_count[2],
    winner: match.winner,
  };
});
console.table(paired.sort((a, b) => a.seed - b.seed));
