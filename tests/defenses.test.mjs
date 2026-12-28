import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
const file = (p) => read(new URL("../" + p, import.meta.url));
const { items, attacks } = JSON.parse(file("content/defenses/catalog.json"));
const weapons = JSON.parse(file("content/arsenal/ratings.json"));
const slots = ["body", "head", "limbs", "shield", "mount"];
const world = async () =>
  (await WebAssembly.instantiate(file("apps/web/public/battle.wasm"))).instance
    .exports;
function key(id) {
  const w = items.find((r) => r.id === id);
  assert.ok(w, id);
  return w.key;
}
test("Each item fits its slot. Barding requires cavalry. Invalid changes are atomic.", async () => {
  const w = await world();
  assert.equal(w.configure(2, 1), 1);
  for (const d of items) {
    const keys = slots.map((s) => (s === d.slot ? d.key : 0));
    const id = d.slot === "mount" ? 2 : 0;
    if (id === 2) assert.equal(w.set_protection(0, ...keys), 0);
    assert.equal(w.set_protection(id, ...keys), 1, d.id);
    for (let i = 0; i < 5; i++)
      assert.equal(w.defense_key(id, i) >>> 0, keys[i]);
  }
  assert.equal(w.set_protection(0, key("gambeson"), 0, 0, key("scutum"), 0), 1);
  assert.equal(w.set_protection(0, key("scutum"), 0, 0, 0, 0), 0);
  assert.equal(w.defense_key(0, 0) >>> 0, key("gambeson"));
  w.set_shield(0, 0);
  assert.equal(w.defense_key(0, 3), 0);
  assert.equal(w.defense_key(0, 0) >>> 0, key("gambeson"));
  w.configure(0, 7);
  assert.equal(w.defense_key(0, 0), 0);
  w.begin(0);
  assert.equal(w.set_protection(0, key("gambeson"), 0, 0, 0, 0), 0);
});
test("Every weapon against every item at both range limits", async () => {
  const w = await world();
  assert.deepEqual(
    new Set(weapons.map((r) => r.stats.impact)),
    new Set(attacks),
  );
  for (const weapon of weapons) {
    const end = weapon.stats.range ?? weapon.stats.reach;
    for (const d of items) {
      const near = w.item_reduction(d.key, weapon.key, 0, 0),
        far = w.item_reduction(d.key, weapon.key, end, 0);
      if (!(near >= 0 && far >= near - 1e-5 && far <= 1))
        assert.fail([weapon.id, d.id, near, far].join(" "));
      if (d.slot === "shield")
        assert.equal(w.item_reduction(d.key, weapon.key, 0, 1), 0);
    }
  }
  console.log(items.length * weapons.length, "combinations");
});
test("Combat relationships preserve gaps, direction, armor construction and shot falloff", async () => {
  const w = await world();
  const stop = (d, id, x = 0) =>
    w.item_reduction(key(d), weapons.find((a) => a.id === id).key, x, 0);
  assert.ok(stop("riveted-mail", "sword") > stop("riveted-mail", "mace"));
  assert.ok(stop("gambeson", "mace") > stop("riveted-mail", "mace"));
  assert.ok(
    stop("steel-cuirass", "english-longbow") >
      stop("gambeson", "english-longbow"),
  );
  assert.ok(
    stop("steel-cuirass", "matchlock-gun", 90) >
      stop("steel-cuirass", "matchlock-gun", 10),
  );
  assert.ok(
    stop("shot-proof-cuirass", "matchlock-gun") >
      stop("steel-cuirass", "matchlock-gun"),
  );
  assert.ok(
    stop("pavise", "english-longbow") > stop("buckler", "english-longbow"),
  );
  assert.ok(
    stop("pavise", "matchlock-gun") < stop("pavise", "english-longbow"),
  );
  assert.ok(stop("steel-cuirass", "bronze-age-sword") < 0.62);
  assert.equal(stop("unarmored", "sword"), 0);
  assert.equal(stop("pavise", "english-longbow", 500), -1);
});
