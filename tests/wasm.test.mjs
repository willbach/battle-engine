import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const binary = await readFile(
  new URL("../apps/web/public/battle.wasm", import.meta.url),
);
const U = 16000,
  P = 16800,
  M = 24992,
  L = 25012;
async function world() {
  return (await WebAssembly.instantiate(binary)).instance.exports;
}
function state(w) {
  const pointer = w.snapshot();
  return new Float32Array(w.memory.buffer, pointer, w.snapshot_len()).slice();
}
test("protocol 8 exposes all six types and the mixed roster", async () => {
  const w = await world(),
    s = state(w);
  assert.equal(w.protocol_version(), 8);
  assert.equal(s.length, L);
  assert.equal(s[M + 3], 768);
  assert.equal(s[M + 4], 768);
  assert.equal(
    new Set(Array.from({ length: 20 }, (_, i) => s[U + i * 40 + 5])).size,
    6,
  );
});
test("deployment changes lock when combat begins", async () => {
  const w = await world();
  assert.equal(w.configure(0, 1), 1);
  assert.equal(state(w)[U + 6], 60);
  w.begin(1);
  assert.equal(w.configure(0, 3), 0);
  assert.equal(state(w)[M], 1);
  assert.equal(w.configure(100, 0), 0);
});
test("move, hold and reset operate on authoritative state", async () => {
  const w = await world(),
    initial = state(w);
  w.command(0, -95, 25, 1, 12);
  for (let i = 0; i < 1400; i++) w.step();
  assert.ok(Math.hypot(state(w)[U] + 95, state(w)[U + 1] - 25) < 1);
  w.hold(0);
  const held = state(w).slice(U, U + 2);
  for (let i = 0; i < 50; i++) w.step();
  assert.deepEqual(state(w).slice(U, U + 2), held);
  w.reset();
  assert.deepEqual(state(w), initial);
});
test("battle causes real casualties and consumes ranged ammunition", async () => {
  const w = await world();
  w.begin(1);
  for (let i = 0; i < 10; i++) w.attack(i, i + 10);
  let sawProjectiles = false;
  const times = [];
  for (let i = 0; i < 1800; i++) {
    const start = performance.now();
    w.step();
    const s = state(w);
    times.push(performance.now() - start);
    sawProjectiles ||= s[M + 2] > 0;
  }
  const s = state(w);
  assert.ok(sawProjectiles);
  assert.ok(s[M + 5] > 0);
  assert.ok(s[M + 3] + s[M + 4] < 1536);
  assert.ok(s[U + 5 * 40 + 9] < 28);
  assert.ok(s.every(Number.isFinite));
  const kills = Array.from({ length: 20 }, (_, i) => s[U + i * 40 + 33]).reduce(
    (a, b) => a + b,
    0,
  );
  const dead = Array.from(
    { length: 20 },
    (_, i) => s[U + i * 40 + 34] - s[U + i * 40 + 6],
  ).reduce((a, b) => a + b, 0);
  assert.ok(kills > 0 && kills <= dead);
  times.sort((a, b) => a - b);
  console.log(
    `Combat step + snapshot: p50 ${times[900].toFixed(2)} ms; p95 ${times[1710].toFixed(2)} ms; survivors ${s[M + 3] + s[M + 4]}; impacts ${s[M + 5]}`,
  );
});
test("combat replay matches for the same build and seed", async () => {
  const a = await world(),
    b = await world();
  for (const w of [a, b]) {
    w.begin(1);
    for (let i = 0; i < 10; i++) w.attack(i, i + 10);
    for (let i = 0; i < 300; i++) w.step();
  }
  assert.deepEqual(state(a), state(b));
});
test("snapshot memory remains readable after repeated resets and route allocations", async () => {
  const w = await world();
  for (let i = 0; i < 20; i++) {
    w.reset();
    w.configure(i % 20, i % 6);
    w.command(i % 20, 100, -100, 0, 20);
    w.step();
    assert.equal(state(w).length, L);
  }
  assert.ok(w.memory.buffer.byteLength < 32 * 1024 * 1024);
});
test("mixed armies reach a battle result and then stop", async () => {
  const w = await world();
  w.begin(1);
  for (let i = 0; i < 10; i++) w.attack(i, i + 10);
  let ended = false;
  for (let tick = 0; tick < 6000; tick++) {
    w.step();
    if (tick % 30) continue;
    const s = state(w);
    if (s[M] === 2) {
      ended = true;
      const final = state(w);
      for (let j = 0; j < 30; j++) w.step();
      assert.deepEqual(state(w), final);
      break;
    }
    for (let i = 0; i < 10; i++) {
      const b = U + i * 40;
      if (
        s[b + 6] === 0 ||
        s[b + 10] === 6 ||
        s[b + 10] === 7 ||
        s[b + 11] >= 0
      )
        continue;
      let target = -1,
        best = Infinity;
      for (let j = 10; j < 20; j++) {
        const c = U + j * 40;
        if (s[c + 6] === 0 || s[c + 10] === 6 || s[c + 10] === 7) continue;
        const d = Math.hypot(s[b] - s[c], s[b + 1] - s[c + 1]);
        if (d < best) {
          best = d;
          target = j;
        }
      }
      if (target >= 0) w.attack(i, target);
    }
  }
  assert.ok(ended, "A mixed-army battle must resolve within the test window");
});

test("pace command changes movement and survives hold; reset restores run", async () => {
  const w = await world();
  w.set_running(0, 0);
  assert.equal(state(w)[U + 16], 0);
  w.command(0, -95, 25, 1, 12);
  for (let i = 0; i < 60; i++) w.step();
  assert.equal(state(w)[U + 8], 0);
  w.set_running(0, 1);
  for (let i = 0; i < 60; i++) w.step();
  assert.ok(state(w)[U + 8] > 0);
  w.hold(0);
  assert.equal(state(w)[U + 16], 1);
  w.set_running(999, 0);
  w.reset();
  assert.equal(state(w)[U + 16], 1);
});

test("infantry variants and density commands cross the WASM interface", async () => {
  const w = await world();
  for (const kind of [0, 6, 7, 8, 9]) {
    assert.equal(w.configure(0, kind), 1);
    assert.equal(state(w)[U + 5], kind);
  }
  w.set_density(0, 2);
  assert.equal(state(w)[U + 17], 2);
  assert.equal(state(w)[U + 20], 0);
  for (let i = 0; i < 500; i++) w.step();
  assert.equal(state(w)[U + 20], 1);
  w.set_density(0, 99);
  assert.equal(state(w)[U + 17], 2);
  w.reset();
  assert.equal(state(w)[U + 17], 1);
});

test("weather commands support all levels, combine, reject invalid data, and reset", async () => {
  const w = await world();
  for (let level = 0; level <= 3; level++) {
    w.set_weather(level, level, level, level, 1);
    assert.deepEqual(Array.from(state(w).slice(M + 8, M + 13)), [
      level,
      level,
      level,
      level,
      1,
    ]);
  }
  w.set_weather(7, 0, 0, 0, 0);
  assert.deepEqual(Array.from(state(w).slice(M + 8, M + 13)), [3, 3, 3, 3, 1]);
  w.reset();
  assert.deepEqual(Array.from(state(w).slice(M + 8, M + 13)), [0, 0, 0, 0, 1]);
});
test("infantry enters thick forest, hides, and is detected at close range", async () => {
  const w = await world();
  w.set_running(0, 0);
  w.command(0, -85, -20, 0, 10);
  for (let i = 0; i < 2300; i++) w.step();
  let s = state(w);
  assert.equal(s[U + 21], 0);
  assert.equal(s[U + 22], 1);
  assert.equal(s[U + 23], 0);
  w.command(10, -85, -1, 0, 10);
  for (let i = 0; i < 1300; i++) w.step();
  s = state(w);
  assert.equal(s[U + 23], 1);
});
test("battle setup, queued orders, search, and ambush cross the WASM interface", async () => {
  const w = await world();
  w.setup(2, 2, 1);
  let s = state(w);
  assert.deepEqual(Array.from(s.slice(M + 13, M + 16)), [2, 2, 1]);
  w.command(0, -110, 70, 0, 10);
  w.queue_order(0, -125, 70, 0, 10);
  assert.equal(state(w)[U + 37], 1);
  w.hold(0);
  assert.equal(state(w)[U + 37], 0);
  w.search(0);
  assert.equal(state(w)[U + 28], 1);
  w.ambush(0);
  s = state(w);
  assert.equal(s[U + 29], 1);
  assert.equal(s[U + 14], 0);
  w.begin(1);
  w.setup(0, 0, 0);
  assert.equal(state(w)[M + 13], 2);
  w.reset();
  s = state(w);
  assert.equal(s[M + 13], 0);
  assert.equal(s[U + 29], 0);
});

test("extended orders and route previews preserve WASM memory safety", async () => {
  const w = await world();
  w.setup(3, 1, 0);
  w.directive(0, 2, 0, 0);
  const pointer = w.control_snapshot();
  assert.equal(new Float32Array(w.memory.buffer, pointer, 240)[0], 2);
  const before = state(w);
  const path = w.route_preview(0, -100, -90);
  const count = new Float32Array(w.memory.buffer, path, 129)[0];
  assert.ok(count >= 0 && count <= 64);
  assert.deepEqual(state(w), before);
  w.command(0, -120, 10, 0, 10);
  w.pace_limit(0, 0.5);
  for (let i = 0; i < 60; i++) w.step();
  assert.ok(state(w).every(Number.isFinite));
});
test("seeded advanced orders repeat on all six battlefields", async () => {
  for (let map = 0; map < 6; map++) {
    const a = await world(),
      b = await world();
    for (const w of [a, b]) {
      w.setup(map, 2, 6);
      w.set_seed(2027);
      w.set_weather(1, 2, 1, 1, 3);
      w.begin(1);
      w.directive(0, 1, -100, -60);
      w.directive(5, 3, 0, 0);
      for (let i = 0; i < 120; i++) w.step();
    }
    assert.deepEqual(state(a), state(b));
  }
});

test("optional shield exports validate equipment and lock it in combat", async () => {
  const w = await world();
  assert.equal(w.shield_size(0), 2);
  assert.equal(w.set_shield(0, 3), 1);
  assert.equal(w.shield_size(0), 3);
  assert.equal(w.shield_size(1), 2);
  assert.equal(w.set_shield(0, 4), 0);
  assert.equal(w.set_shield(20, 2), 0);
  w.begin(0);
  assert.equal(w.set_shield(0, 0), 0);
  assert.equal(w.shield_size(0), 3);
  w.reset();
  assert.equal(w.shield_size(0), 2);
});

test("crossbow formations load on both teams and run in WASM", async () => {
  const w = await world();
  for (const id of [0, 10]) {
    assert.equal(w.configure(id, 10), 1);
    assert.equal(state(w)[U + id * 40 + 5], 10);
  }
  assert.equal(w.configure(0, 33), 0);
  w.begin(1);
  w.attack(0, 10);
  for (let i = 0; i < 600; i++) w.step();
  assert.ok(state(w).every(Number.isFinite));
  assert.equal(w.configure(0, 2), 0);
});

test("Agincourt has one live soldier per roster entry and a delayed second line", async () => {
  const wasm = await readFile(
    new URL("../apps/web/public/battle-32000.wasm", import.meta.url),
  );
  const w = (await WebAssembly.instantiate(wasm)).instance.exports;
  const input = await readFile(
    new URL("../content/agincourt.json", import.meta.url),
  );
  const ptr = w.scenario_buffer(input.length);
  new Uint8Array(w.memory.buffer, ptr, input.length).set(input);
  assert.equal(w.load_scenario(), 1);
  const initial = state(w);
  const roster = () =>
    [0, 1].map((side) => {
      let n = 0;
      for (let i = side * 16000; i < (side + 1) * 16000; i++)
        if (initial[i * 8 + 4] > 0) n++;
      return n;
    });
  assert.deepEqual(roster(), [7050, 14500]);
  assert.equal(w.configure(0, 0), 0);
  const u = (id, field) => 32000 * 8 + id * 40 + field;
  const arsenal = JSON.parse(
    await readFile(new URL("../content/arsenal/ratings.json", import.meta.url)),
  );
  assert.equal(
    w.weapon_key(0, 0) >>> 0,
    arsenal.find((r) => r.id === "english-longbow").key,
  );
  assert.equal(w.weapon_key(160, 0), 0);
  const defs = JSON.parse(
    await readFile(
      new URL("../content/defenses/catalog.json", import.meta.url),
    ),
  ).items;
  assert.equal(
    w.defense_key(0, 0) >>> 0,
    defs.find((d) => d.id === "gambeson").key,
  );
  assert.equal(
    w.defense_key(160, 0) >>> 0,
    defs.find((d) => d.id === "white-armor").key,
  );
  assert.equal(initial[u(0, 9)], 10);
  assert.equal(initial[u(173, 31)], Math.fround(0.55));
  assert.equal(initial[u(239, 31)], 1);
  w.begin(1);
  for (let i = 0; i < 360; i++) w.step();
  const opening = state(w);
  assert.ok(opening.at(-15) > 0);
  assert.ok(opening.at(-16) < 14500);
  assert.ok(opening[u(173, 1)] > initial[u(173, 1)]);
  assert.equal(opening[u(239, 1)], initial[u(239, 1)]);
  w.step();
  assert.ok(state(w)[u(239, 1)] > initial[u(239, 1)]);
  w.reset();
  assert.deepEqual(state(w), initial);
});

test("formation strength, melee weapons, ranks and pace survive the browser boundary", async () => {
  const w = await world();
  const roster = JSON.parse(
    await readFile(new URL("../content/unit-types.json", import.meta.url)),
  );
  for (const t of roster) {
    for (const count of [1, Math.floor(t.count / 2), t.count]) {
      assert.equal(w.configure_size(0, t.id, count), 1, t.name);
      assert.equal(state(w)[U + 6], count);
      assert.equal(state(w)[U + 34], count);
      assert.equal(w.configure_size(0, t.id, t.count + 1), 0);
      assert.equal(w.configure_size(0, t.id, 0), 0);
      assert.equal(w.melee_mode(0), 0);
      w.set_running(0, 1);
      w.set_density(0, 2);
      if (t.sidearm) {
        assert.equal(state(w)[U + 17], 1);
        assert.equal(state(w)[U + 16], 1);
        w.set_melee_mode(0, 1);
        assert.equal(w.melee_mode(0), 1);
        w.set_density(0, 2);
      }
      w.set_running(0, 1);
      const smallGunGroup = t.base_kind === 3 && count < 12;
      assert.equal(state(w)[U + 17], smallGunGroup ? 1 : 2);
      assert.equal(state(w)[U + 16], smallGunGroup ? 1 : 0);
      w.set_melee_mode(0, 0);
      assert.equal(state(w)[U + 17], t.sidearm || smallGunGroup ? 1 : 2);
      w.set_density(0, 0);
      w.set_running(0, 1);
      assert.equal(state(w)[U + 16], 1);
    }
  }
  w.begin(0);
  assert.equal(w.configure_size(0, 2, 4), 0);
  w.reset();
  assert.equal(w.melee_mode(0), 0);
});

test("a marching unit narrows between two closed lines and restores its width", async () => {
  const w = await world();
  assert.equal(w.configure_size(0, 7, 20), 1);
  w.command(0, -120, 45, 0, 10);
  for (const id of [1, 2]) {
    assert.equal(w.configure_size(id, 0, 50), 1);
    w.command(id, id === 1 ? -129 : -111, 12, 0, 10);
  }
  for (let i = 0; i < 950; i++) w.step();
  for (const id of [1, 2]) w.set_density(id, 2);
  for (let i = 0; i < 150; i++) w.step();
  w.command(0, -120, -22, 0, 10);
  const crossed = new Set();
  let narrow = false;
  for (let i = 0; i < 1500; i++) {
    w.step();
    if (i % 5) continue;
    const frame = state(w);
    narrow ||= frame[U + 3] === 3;
    for (let j = 0; j < 20; j++) {
      if (Math.abs(frame[j * 8 + 1] - 12) < 2) {
        assert.ok(Math.abs(frame[j * 8] + 120) < 2.5);
        crossed.add(j);
      }
    }
    if (frame[U + 1] < -21.4) break;
  }
  assert.ok(narrow);
  assert.equal(crossed.size, 20);
  assert.equal(state(w)[U + 3], 10);
  assert.ok(state(w)[U + 1] < -21.4);
});

test("the browser can read brace and release orders", async () => {
  const w = await world();
  assert.equal(w.contact_status(0), 1);
  w.command(0, -95, 25, 0, 10);
  assert.equal(w.contact_status(0), 0);
  w.hold(0);
  assert.equal(w.contact_status(0), 1);
  assert.equal(w.contact_status(999), 0);
});
