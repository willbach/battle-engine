import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { createArsenal } from "../packages/arsenal/index.mjs";
const catalog = JSON.parse(
  read(new URL("../content/arsenal/catalog.json", import.meta.url)),
);
const roster = JSON.parse(
  read(new URL("../content/unit-types.json", import.meta.url)),
);
const arsenal = createArsenal(catalog);
test("Every name and alternate spelling identifies one record", () => {
  for (const w of catalog.weapons) {
    for (const name of [w.name, w.id, ...w.aliases])
      assert.equal(arsenal.lookup(name), w);
    if (w.object)
      assert.ok(w.object.start <= w.object.end && w.object.end < 1900);
    assert.equal(w.sources.length === 0, w.evidence === "Needs research");
    for (const s of w.sources) assert.equal(new URL(s.url).protocol, "https:");
  }
  assert.equal(arsenal.lookup("Nodachi").id, "odachi");
  assert.equal(arsenal.lookup("Colt Peacemaker").id, "colt-single-action-army");
  assert.equal(arsenal.lookup("Mortar").object.object, 33495);
});
test("Roster and historical references agree on primary and secondary profiles", () => {
  for (const u of catalog.roster) {
    for (const key of Object.keys(u)) assert.equal(roster[u.id][key], u[key]);
    assert.ok(
      catalog.weapons.some(
        (w) => w.support === "Generic profile" && w.primary.includes(u.id),
      ),
    );
  }
  for (const w of catalog.weapons) {
    for (const i of w.primary)
      assert.ok(
        roster[i].weapon === w.profile ||
          (w.profile === "dagger" && roster[i].weapon === "sword"),
      );
    for (const i of w.secondary) {
      if (w.family === "Bayonet") {
        assert.equal(roster[i].base_kind, 3);
        assert.notEqual(w.id, "plug-bayonet");
      } else assert.equal(roster[i].sidearm, w.profile);
    }
    if (!w.profile) assert.equal(w.primary.length + w.secondary.length, 0);
  }
});
test("Incompatible profiles, incompatible sidearms and implicit substitutions fail", () => {
  const base = {
    weaponId: "English longbow",
    sidearmId: "Sword",
    kind: 2,
    ids: [0],
    count: 25,
  };
  assert.throws(() => arsenal.configure(base), /Approximation/);
  assert.throws(
    () => arsenal.configure({ ...base, weaponId: "Maxim Gun" }),
    /compatible/,
  );
  assert.throws(
    () => arsenal.configure({ ...base, weaponId: "Bow", sidearmId: "Axe" }),
    /compatible/,
  );
  assert.throws(
    () =>
      arsenal.configure(
        { ...base, weaponId: "Roman composite bow" },
        { allowApproximation: true },
      ),
    /Candidate/,
  );
  assert.throws(() => arsenal.configure({ ...base, count: 101 }), /size/);
});
test("Named primary and sidearm load through WASM", async () => {
  const { equipment, command } = arsenal.configure(
    {
      weaponId: "English longbow",
      sidearmId: "Sword",
      kind: 2,
      ids: [0],
      count: 25,
    },
    { allowApproximation: true },
  );
  assert.equal(equipment.weaponId, "english-longbow");
  assert.equal(equipment.sidearmId, "sword");
  const w = (
    await WebAssembly.instantiate(
      read(new URL("../apps/web/public/battle.wasm", import.meta.url)),
    )
  ).instance.exports;
  assert.equal(
    w.configure_kit(
      command.ids[0],
      command.kind,
      command.count,
      arsenal.lookup(command.weaponId).key,
      arsenal.lookup(command.sidearmId).key,
    ),
    1,
  );
  w.set_melee_mode(0, 1);
  assert.equal(w.melee_mode(0), 1);
});

test("Every entry has a distinct set of active combat values and deploys in WASM", async () => {
  const w = (
    await WebAssembly.instantiate(
      read(new URL("../apps/web/public/battle.wasm", import.meta.url)),
    )
  ).instance.exports;
  const seen = new Set();
  const runtime = JSON.parse(
    read(new URL("../content/arsenal/ratings.json", import.meta.url)),
  );
  for (const [index, entry] of catalog.weapons.entries()) {
    const { stats: s, id, key } = entry;
    assert.deepEqual(runtime[index].stats, s);
    assert.equal(runtime[index].id, id);
    assert.equal(runtime[index].key, key);
    assert.ok(
      s.damage > 0 && s.cycle > 0 && s.penetration >= 0 && s.penetration <= 1,
      id,
    );
    if (s.mode === "ranged")
      assert.ok(
        s.range > 12 && s.speed > 0 && s.dispersion > 0 && s.ammo > 0,
        id,
      );
    else
      assert.ok(
        s.reach > 1.4 && s.reach < 7 && s.effort > 0 && s.penetration <= 0.8,
        id,
      );
    const sig = JSON.stringify(
      ["mine", "obstacle"].includes(s.mode)
        ? [s.mode, s.reach, s.damage, s.penetration]
        : { ...s, basis: undefined },
    );
    assert.ok(!seen.has(sig), id);
    seen.add(sig);
    const kind = entry.primary[0];
    const { command } = arsenal.configure(
      { weaponId: id, kind, ids: [0], count: 1 },
      { allowCandidates: true, allowApproximation: true },
    );
    assert.equal(
      w.configure_kit(0, kind, 1, arsenal.lookup(command.weaponId).key, 0),
      1,
      id,
    );
    assert.equal(w.weapon_key(0, 0) >>> 0, key, id);
  }
  assert.equal(
    w.configure_kit(
      0,
      2,
      1,
      arsenal.lookup("bow").key,
      arsenal.lookup("gladius").key,
    ),
    1,
  );
  assert.equal(w.weapon_key(0, 1) >>> 0, arsenal.lookup("gladius").key);
  assert.equal(
    w.configure_kit(
      0,
      2,
      1,
      arsenal.lookup("bow").key,
      arsenal.lookup("pike").key,
    ),
    0,
  );
  assert.equal(w.weapon_key(0, 1) >>> 0, arsenal.lookup("gladius").key);
  assert.equal(w.configure(0, 2), 1);
  assert.equal(w.weapon_key(0, 0), 0);
  assert.equal(w.weapon_key(0, 1), 0);
  w.begin(0);
  assert.equal(w.configure_kit(0, 2, 1, arsenal.lookup("bow").key, 0), 0);
});

test("Only compatible long guns can carry fixed bayonets", () => {
  const cmd = {
    ids: [0],
    kind: 3,
    weaponId: "flintlock-musket",
    sidearmId: "socket-bayonet",
  };
  const opts = { allowApproximation: true, allowCandidates: true };
  assert.equal(
    arsenal.configure(cmd, opts).equipment.sidearmId,
    "socket-bayonet",
  );
  assert.throws(() =>
    arsenal.configure({ ...cmd, sidearmId: "plug-bayonet" }, opts),
  );
  assert.throws(() =>
    arsenal.configure({ ...cmd, weaponId: "matchlock-gun" }, opts),
  );
});

test("Only equipped musketeers can switch to bayonets and keep square", async () => {
  const w = (
    await WebAssembly.instantiate(
      read(new URL("../apps/web/public/battle.wasm", import.meta.url)),
    )
  ).instance.exports;
  const gun = arsenal.lookup("flintlock-musket").key;
  for (const backup of [0, arsenal.lookup("socket-bayonet").key]) {
    assert.equal(w.configure_kit(0, 3, 40, gun, backup), 1);
    w.set_density(0, 2);
    for (const mode of [1, 0]) {
      w.set_melee_mode(0, mode);
      assert.equal(w.melee_mode(0), backup ? mode : 0);
      const ptr = w.snapshot();
      const frame = new Float32Array(w.memory.buffer, ptr, w.snapshot_len());
      assert.equal(frame[2000 * 8 + 17], 2);
    }
  }
});
