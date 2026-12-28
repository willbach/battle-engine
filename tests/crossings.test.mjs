import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { validate } from "../packages/browser/terrain.js";
// Match Rust f32::round at negative half-cell boundaries.
const cell = (x) => Math.sign(x) * Math.round(Math.abs(x)) + 160;
const battle = JSON.parse(fs.readFileSync("content/agincourt.json"));
const wasm = await WebAssembly.compile(
  fs.readFileSync("apps/web/public/battle-32000.wasm"),
);
function trial({
  code = "b",
  width = 5,
  units = [[0, 40]],
  offset = 0,
  horizontal = false,
  ticks = 3900,
  density = 1,
  columns = 20,
  second = false,
  shape,
} = {}) {
  const w = new WebAssembly.Instance(wasm).exports;
  const point = (x, z) => (horizontal ? [z, x] : [x, z]);
  const ground = Array.from({ length: 321 }, (_, j) =>
    Array.from({ length: 321 }, (_, i) => {
      const [x, z] = point(i - 160, j - 160);
      if (shape) {
        if (Math.abs(z) > 25) return "g";
        if (["islands", "mixed", "detour", "broken"].includes(shape)) {
          if (
            shape === "detour" &&
            Math.abs(x) <= 2 &&
            Math.abs(Math.abs(z) - 11) <= 3
          )
            return "w";
          if (Math.abs(Math.abs(z) - 11) <= 5)
            return Math.abs(x) <= 25 ? "g" : "w";
          const mid = Math.abs(z) < 6;
          if (mid && shape === "broken") return "w";
          const cx = mid
            ? 9
            : shape === "mixed"
              ? -8 + 5 * Math.sin(((Math.abs(z) - 17) * Math.PI) / 8)
              : -8;
          return Math.abs(x - cx) <= width / 2 ? (mid ? "v" : "b") : "w";
        }
        const curve =
          shape === "bend"
            ? Math.cos((z * Math.PI) / 50)
            : Math.sin((z * Math.PI) / 25);
        return Math.abs(x - 12 * curve) <= width / 2 ? code : "w";
      }
      return Math.abs(z) > 10
        ? "g"
        : Math.abs(x - offset) <= width / 2 ||
            (second && Math.abs(x + offset) <= width / 2)
          ? code
          : "w";
    }).join(""),
  );
  const group = (kind, size, x, z, side = 0) => ({
    side,
    kind,
    count: 1,
    columns: Math.min(size, columns),
    size,
    layout: [1, ...point(x, z), 0, 0],
    ammo: 0,
  });
  const groups = units.map(([kind, size, x = 0, sign = 1]) =>
    group(kind, size, x, sign * 55),
  );
  const scene = {
    ...battle,
    objective: { ...battle.objective, limit: Math.ceil(ticks / 30) + 1 },
    ground,
    heights: Array(6561).fill(0),
    groups: [...groups, group(7, 5, 135, -135, 1)],
  };
  const bytes = new TextEncoder().encode(JSON.stringify(validate(scene)));
  const p = w.scenario_buffer(bytes.length);
  new Uint8Array(w.memory.buffer, p, bytes.length).set(bytes);
  assert.ok(w.load_scenario());
  w.begin(0);
  w.hold(160);
  const stats = units.map(([kind, size, x = 0, sign = 1], id) => {
    const goal = point(x, -sign * 55);
    const addr = w.route_preview(id, ...goal);
    const count = new Float32Array(w.memory.buffer, addr, 1)[0];
    w.command(
      id,
      ...goal,
      horizontal ? (Math.PI / 2) * sign : sign === 1 ? 0 : Math.PI,
      groups[id].columns,
    );
    w.set_density(id, density);
    w.set_running(id, 1);
    w.fire_at_will(id, 0);
    return { count, min: 99, through: new Set(), wet: 0 };
  });
  let overlap = false;
  for (let t = 0; t <= ticks; t++) {
    w.step();
    if (t % 15 !== 0) continue;
    const addr = w.snapshot(),
      f = new Float32Array(w.memory.buffer, addr, w.snapshot_len());
    let concurrent = 0;
    units.forEach(([kind, size, x = 0, sign = 1], id) => {
      const s = stats[id],
        u = 256000 + 40 * id;
      assert.equal(f[u + 6], size);
      s.min = Math.min(s.min, f[u + 3]);
      s.cols = f[u + 3];
      s.z = point(f[u], f[u + 1])[1];
      s.density = f[u + 17];
      s.arrived = !f[u + 4];
      let left = Infinity,
        right = -Infinity;
      s.far = 0;
      s.home = 0;
      let on = 0;
      for (let k = 0; k < size; k++) {
        const a = id * 800 + k * 8;
        const [px, pz] = point(f[a], f[a + 1]);
        left = Math.min(px, left);
        right = Math.max(px, right);
        if (Math.abs(pz) <= (shape ? 25.5 : 10.5)) {
          if (ground[cell(f[a + 1])][cell(f[a])] === "w") s.wet++;
          s.through.add(k);
          on++;
        }
        if (pz * sign < -(shape ? 25.5 : 10.5)) s.far++;

        if (Math.abs(px - x) < 30 && Math.abs(pz + sign * 55) < 12) s.home++;
      }
      s.width = right - left;
      if (on) concurrent++;
    });
    if (concurrent > 1) overlap = true;
    if (
      stats.every(
        (s, i) =>
          s.home === units[i][1] &&
          s.cols === groups[i].columns &&
          s.arrived &&
          s.width >= (s.cols - 1) * 1.05,
      )
    )
      break;
  }
  return [overlap, ...stats.map((s) => ({ ...s, through: s.through.size }))];
}

function check(opts) {
  const [overlap, ...results] = trial(opts);
  const message = JSON.stringify(results);
  assert.equal(overlap, !!opts.second, message);
  for (const [i, s] of results.entries()) {
    const size = opts.units[i][1],
      cols = Math.min(size, opts.columns ?? 20);
    if (opts.shape) assert.ok(s.count > 3, message);
    else assert.equal(s.count, 3, message);
    assert.equal(s.through, size, message);
    assert.equal(s.wet, 0, message);
    assert.equal(s.far, size, message);
    assert.equal(s.home, size, message);
    assert.equal(s.arrived, true, message);
    assert.equal(s.cols, cols, message);
    assert.ok(s.width >= (cols - 1) * 1.05, message);
    assert.equal(s.density, opts.density ?? 1, message);
    if (opts.width < cols) assert.ok(s.min < cols, message);
  }
}
for (const code of ["b", "v"]) {
  for (let kind = 0; kind < 11; kind++) {
    const size = [100, 60, 25, 10, 20, 10, 80, 40, 30, 50, 5][kind];
    const opt = {
      units: [[kind, size]],
      code,
      width: [3, 5, 7][kind % 3],
      horizontal: kind % 2 === 1,
    };
    test(code + " type " + kind + " size " + size, () => check(opt));
  }
  for (const opt of [
    {
      units: [
        [0, 15, -26],
        [0, 85, 26],
      ],
      width: 5,
    },
    {
      units: [
        [1, 30, -35],
        [1, 70, 35, -1],
      ],
      width: 3,
    },
    { units: [[7, 25]], width: 1, offset: 7 },
    {
      units: [
        [1, 60, -66],
        [6, 100, -22],
        [0, 100, 22, -1],
        [3, 40, 66, -1],
      ],
      width: 5,
      ticks: 6200,
    },
    { units: [[1, 100]], width: 3 },
    { units: [[0, 100]], width: 5, density: 2 },
    { units: [[2, 50, -15]], offset: 14, width: 5, density: 0 },
    { units: [[0, 50]], columns: 10, width: 3 },
    {
      units: [
        [0, 40, -20],
        [1, 40, 20],
      ],
      width: 5,
    },
    {
      units: [
        [0, 40, -20],
        [1, 40, 20, -1],
      ],
      width: 5,
    },
    {
      units: [
        [2, 50, -40],
        [0, 80, 0],
        [1, 60, 40],
      ],
      width: 5,
    },
    {
      units: [
        [0, 50, -40],
        [0, 50, 40],
      ],
      width: 5,
      second: true,
      offset: 40,
    },
    { units: [[0, 10]], width: 17 },
  ])
    test(code + JSON.stringify(opt), () => check({ ...opt, code }));
}

for (const shape of ["bend", "wave", "islands", "mixed", "detour"]) {
  for (const opt of [
    { units: [[0, 25]] },
    { units: [[1, 60]], horizontal: true },
    { units: [[2, 100]], density: 0, code: "v" },
    { units: [[6, 50]], density: 2 },
    { units: [[4, 10]] },
    {
      units: [
        [7, 15, -18],
        [7, 65, 18],
      ],
    },
    {
      units: [
        [0, 40, -20],
        [1, 40, 20, -1],
      ],
    },
    {
      units: [
        [2, 50, -40],
        [0, 80, 0],
        [1, 60, 40],
      ],
    },
  ])
    test("channel " + shape + " " + JSON.stringify(opt.units), () =>
      check({
        shape,
        width: 5,
        ticks: opt.units.length > 1 ? 5400 : 3200,
        ...opt,
      }),
    );
}
for (const shape of ["wave", "mixed"])
  test("stress " + shape, () =>
    check({
      shape,
      width: 5,
      ticks: 12500,
      units: [
        [1, 60, -66],
        [6, 100, -22],
        [0, 100, 22, -1],
        [3, 40, 66, -1],
      ],
    }),
  );
test("stress missing link", () => {
  const [, s] = trial({ shape: "broken", units: [[0, 25]], ticks: 600 });
  assert.equal(s.count, 0);
  assert.equal(s.through, 0);
  assert.equal(s.far, 0);
});
