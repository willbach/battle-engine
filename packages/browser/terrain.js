import siegeProfiles from "./siege.json" with { type: "json" };
import fortTypes from "./fortifications.json" with { type: "json" };
import { bakeCover, settings } from "./season.js";
// One surface code per metre. Speeds are multipliers. Zero blocks travel.
export const surfaces = {
  q: ["Tall grass", "#a8a450", 0.94, 0.8],
  g: ["Grass", "#96a55f", 1, 1],
  f: ["Forest", "#395838", 0.72, 0.35],
  o: ["Grove", "#61844c", 0.8, 0.55],
  c: ["Crops", "#c8ac58", 0.94, 0.72],
  m: ["Mud", "#866342", 0.55, 0.38],
  s: ["Stakes", "#edbd63", 0.65, 0],
  w: ["Deep water", "#397da1", 0, 0],
  a: ["Marsh", "#548882", 0.45, 0],
  r: ["Broken ground", "#8e8a7b", 0.65, 0],
  d: ["Road", "#dfc492", 1.14, 1.12],
  b: ["Bridge", "#bd8850", 1, 1],
  v: ["Ford", "#80b8be", 1, 1],
  h: ["House", "#a75b39", 0, 0],
  l: ["Cliff", "#62594f", 0, 0],
  t: ["Trench", "#574126", 0.52, 0.18],
  n: ["Snow", "#e3edf2", 0.72, 0.56],
  i: ["Ice", "#9abcca", 0.6, 0.34],
  p: ["Sand", "#ddc187", 0.7, 0.55],
  u: ["Street", "#b6a48b", 0.94, 0.56],
  x: ["Wall", "#544e48", 0, 0],
  e: ["Reeds", "#829453", 0.8, 0.6],
  j: ["Rubble", "#967c69", 0.48, 0.21],
  k: ["Barricade", "#48382c", 0, 0],
  y: ["Fallen timber", "#745239", 0.67, 0.37],
};
export const regions = [
  "Rolling farmland",
  "River valley",
  "Alpine pass",
  "Coast",
  "Desert",
  "Wetlands",
  "Snowfields",
  "Fortified town",
  "Woodland",
  "Open sea",
];
export function hash(seed) {
  let n = 2166136261;
  for (const c of String(seed)) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  return n >>> 0;
}
export function infer(text) {
  const t = String(text).toLowerCase();
  return [
    /naval|open sea|at sea/,
    /coast|beach|shore|harbou?r/,
    /snow|ice |winter/,
    /desert|dune/,
    /swamp|marsh|wetland/,
    /bridge|river|ford\b|stream/,
    /pass\b|steep|mountain|ridge/,
    /town|walls?|fort|castle|siege|city/,
    /forest|wood/,
  ].reduce(
    (i, r, k) => i || (r.test(t) ? [9, 3, 6, 4, 5, 1, 2, 7, 8][k] : 0),
    0,
  );
}
// Survey runs use [west x, z, number of metre cells, depth in feet].
// Bridges keep their dry deck. Missing measurements retain the authored surface.
// Keep in sync with waterways::valid_bridges. Padding prevents row wrap.
function checkBridges(rows) {
  if (!rows.some((row) => row.includes("b"))) return rows;
  const w = 323,
    grid = new Uint8Array(w * w),
    seeds = [];
  rows.forEach((row, z) => {
    for (let x = 0; x < row.length; x++) {
      const i = (z + 1) * w + x + 1;
      if (row[x] === "b") {
        seeds.push(i);
        grid[i] = 1;
      } else if (!"wae".includes(row[x])) grid[i] = 2;
    }
  });
  const ring = (i) => [
    i - w,
    i - w + 1,
    i + 1,
    i + w + 1,
    i + w,
    i + w - 1,
    i - 1,
    i - w - 1,
  ];
  for (const seed of seeds) {
    if (grid[seed] !== 1) continue;
    const invalid = () => {
      throw Error(
        `Invalid bridge near (${(seed % w) - 161}, ${Math.floor(seed / w) - 161}). Each bridge must have two ends and no branches.`,
      );
    };
    const deck = [seed],
      banks = new Set();
    grid[seed] = 3;
    for (const i of deck) {
      for (const j of [i - w, i + 1, i + w, i - 1]) {
        if (grid[j] === 1) {
          grid[j] = 3;
          deck.push(j);
        } else if (grid[j] === 2) banks.add(j);
      }
    }
    let ends = 0;
    for (const i of banks) {
      if (++ends > 2) invalid();
      banks.delete(i);
      const queue = [i];
      for (const p of queue)
        for (const j of ring(p)) if (banks.delete(j)) queue.push(j);
    }
    if (ends !== 2) invalid();
    // Zhang-Suen thinning removes deck width before the junction check.
    let changed;
    do {
      changed = false;
      for (let pass = 0; pass < 2; pass++) {
        const remove = [];
        for (const i of deck) {
          if (grid[i] !== 3) continue;
          const r = ring(i).map((j) => grid[j] === 3);
          const count = r.filter(Boolean).length;
          if (
            count < 2 ||
            count > 6 ||
            r.filter((v, k) => v && !r[(k + 1) % 8]).length !== 1
          )
            continue;
          const [n, , e, , s, , west] = r;
          if (pass === 0 ? e && s && (n || west) : n && west && (e || s))
            continue;
          remove.push(i);
        }
        if (remove.length) changed = true;
        for (const i of remove) grid[i] = 0;
      }
    } while (changed);
    let tips = 0,
      cells = 0;
    for (const i of deck) {
      if (grid[i] !== 3) continue;
      cells++;
      const r = ring(i).map((j) => grid[j] === 3);
      const degree = r.filter(
        (v, k) => v && (k % 2 === 0 || (!r[k - 1] && !r[(k + 1) % 8])),
      ).length;
      if (degree > 2) invalid();
      if (degree === 1) tips++;
    }
    if (cells > 1 && tips !== 2) invalid();
    for (const i of deck) grid[i] = 0;
  }
  return rows;
}

function classifyWater(ground, runs) {
  if (runs === undefined) return ground;
  const invalid = () => {
    throw Error("Invalid water depth");
  };
  if (!Array.isArray(runs) || runs.length > 321 * 321) invalid();
  if (!runs.length) return ground;
  const seen = new Uint8Array(321 * 321);
  const rows = ground.map((row) => row.split(""));
  for (const run of runs) {
    if (!Array.isArray(run) || run.length !== 4) invalid();
    const [x, z, n, depth] = run;
    if (
      ![x, z, n].every(Number.isInteger) ||
      Math.abs(x) > 160 ||
      Math.abs(z) > 160 ||
      n < 1 ||
      x + n > 161 ||
      !Number.isFinite(depth) ||
      depth <= 0
    )
      invalid();
    const j = z + 160;
    for (let i = x + 160; i < x + 160 + n; i++) {
      if (seen[j * 321 + i]++ || !"vwb".includes(rows[j][i])) invalid();
      if (rows[j][i] !== "b") rows[j][i] = depth <= 4 ? "v" : "w";
    }
  }
  return rows.map((row) => row.join(""));
}
export function fordControl(anchor, q) {
  const sel = document.createElement("select");
  sel.setAttribute("aria-label", "Crossing depth");
  for (const depth of [1, 2, 3, 3.5, 4, 4.5, 5, 6]) {
    sel.add(
      new Option(
        (depth <= 4 ? "Ford" : "Blocked") + " · " + depth + " ft",
        String(depth),
      ),
    );
  }
  sel.value = q.get("depth") || "3";
  sel.onchange = () => {
    q.set("depth", sel.value);
    location.search = q;
  };
  anchor.after(sel);
}
export function generate(seed, region = hash(seed) % 9, depthFt = 3) {
  let state = hash(seed),
    rand = () =>
      (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  const phase = rand() * 6.28,
    shift = rand() * 80 - 40;
  const stream = (x) => 29 + 8 * Math.sin(x / 35 + phase);
  const relief = (x, z) => {
    const hill =
      Math.sin(x / 41 + phase) * Math.cos(z / 53) +
      0.32 * Math.sin((x + z) / 17 + phase);
    const ridge = Math.max(0, Math.abs(x) - 85);
    if (region === 9) return 0;
    if (region === 2) return ridge * 0.53 + hill * 5;
    if (region === 3)
      return (
        Math.max(0, (115 - x + 12 * Math.sin(z / 22 + phase)) * 0.09) +
        Math.max(0, 100 - x) * 0.025 * hill
      );
    if (region === 1 || region === 5)
      return Math.max(0, Math.abs(z - stream(x)) - 9) * (0.05 + 0.026 * hill);
    return hill * (region === 4 ? 6 : 4) + ridge * 0.12;
  };
  const heights = Array.from(
    { length: 81 * 81 },
    (_, i) =>
      +relief((i % 81) * 4 - 160, Math.floor(i / 81) * 4 - 160).toFixed(2),
  );
  const ground = Array.from({ length: 321 }, (_, j) =>
    Array.from({ length: 321 }, (_, i) => {
      const x = i - 160,
        z = j - 160,
        side = Math.abs(x),
        road = Math.abs(x - shift),
        bank = Math.abs(z - stream(x));
      // Keep the large deployment zones clear on playable maps.
      const safe = z < 16 || z > 43;
      const patch =
        Math.sin(x / 16 + phase) + Math.cos(z / 19) + Math.sin((x + z) / 31);
      if (region === 9) return "w";
      if (region === 3 && x > 140 + 8 * Math.sin(z / 22 + phase)) return "w";
      if (region === 2 && side > 103 && (!safe || side > 135))
        return side > 128 ? "l" : "r";
      if (region === 1 && bank < 6 && !safe)
        return road < 12 ? "b" : Math.abs(x + 74) < 11 ? "v" : "w";
      if (region === 5 && bank < 11 && !safe)
        return road < 17 ? "v" : patch > 0 ? "a" : "e";
      if (road < 4) return region === 7 ? "u" : "d";
      if (region === 7 && !safe && road < 100) {
        if (road < 15) return "u";
        if (z === 16 && road > 38) return "s";
        if (z === 18) return road < 28 ? "k" : "x";
        if (z < 23) return "t";
        if (z > 38) return "j";
        return Math.floor(road) % 18 < 10 && z < 34 ? "h" : "u";
      }
      if (region === 6) return patch > 1 ? "i" : "n";
      if (region === 4 || (region === 3 && x > 91))
        return !safe && patch > 2 ? "r" : "p";
      if (region === 8 && patch > 1.8) return "y";
      if (patch > (region === 8 ? -0.5 : 1.55)) return "f";
      if (patch > 1.1) return "o";
      if ([0, 1, 5, 8].includes(region) && patch < -0.75 && patch >= -1.45)
        return "q";
      if (patch < -1.6) return "m";
      return region === 0 && Math.abs(z) < 60 ? "c" : "g";
    }).join(""),
  );
  const waterDepthFt = [];
  if (region === 1 || region === 5) {
    for (const [j, row] of ground.entries()) {
      for (const match of row.matchAll(/v+|[wb]+/g)) {
        const [cells] = match;
        waterDepthFt.push([
          match.index - 160,
          j - 160,
          cells.length,
          cells[0] === "v" ? depthFt : 8,
        ]);
      }
    }
  }
  return {
    ground: checkBridges(classifyWater(ground, waterDepthFt)),
    waterDepthFt,
    heights,
    mudIsFarmland: region === 0,
    region: regions[region],
    season: settings({ region: regions[region] }),
    seed: String(seed),
  };
}
export function heightAt({ heights: h }, x, z) {
  const a = Math.max(0, Math.min(79.99999, (x + 160) / 4)),
    b = Math.max(0, Math.min(79.99999, (z + 160) / 4)),
    i = Math.floor(a) + 81 * Math.floor(b),
    u = a % 1,
    v = b % 1;
  return (
    (1 - v) * ((1 - u) * h[i] + u * h[i + 1]) +
    v * ((1 - u) * h[i + 81] + u * h[i + 82])
  );
}
export function validate(data) {
  for (const g of data.groups ?? []) {
    if (
      g.siege !== undefined &&
      (typeof g.siege !== "string" ||
        ![4, 5].includes(g.kind) ||
        !Object.hasOwn(siegeProfiles.engines, g.siege) ||
        g.size < siegeProfiles.engines[g.siege].crew)
    )
      throw Error("Invalid siege crew");
  }
  if (data.fortifications !== undefined) {
    const lines = data.fortifications;
    const valid = (p) =>
      Array.isArray(p) &&
      p.length === 2 &&
      p.every((v) => Number.isFinite(v) && Math.abs(v) <= 160);
    if (
      !Array.isArray(lines) ||
      lines.length > 512 ||
      lines.some(
        (f) =>
          typeof f?.kind !== "string" ||
          !Object.hasOwn(fortTypes, f.kind) ||
          (f.ring !== undefined &&
            (!Number.isInteger(f.ring) || f.ring < 0 || f.ring > 255)) ||
          (f.height !== undefined &&
            (!Number.isFinite(f.height) ||
              f.height <= 0 ||
              f.height > (fortTypes[f.kind].boundary ? 3 : 30) ||
              (["gate", "portcullis"].includes(f.kind) && f.height < 2))) ||
          (f.material !== undefined &&
            !Object.hasOwn(siegeProfiles.materials, f.material)) ||
          (f.thickness !== undefined &&
            (!Number.isFinite(f.thickness) ||
              f.thickness < 0.1 ||
              f.thickness > 4)) ||
          (f.strength !== undefined &&
            (!Number.isInteger(f.strength) ||
              f.strength < 1 ||
              f.strength > 1000000)) ||
          (f.open !== undefined &&
            (!["gate", "portcullis", "drawbridge"].includes(f.kind) ||
              typeof f.open !== "boolean")) ||
          (f.defender !== undefined && ![0, 1].includes(f.defender)) ||
          !valid(f.a) ||
          !valid(f.b) ||
          Math.hypot(f.a[0] - f.b[0], f.a[1] - f.b[1]) < 1 ||
          (f.owner !== undefined &&
            (f.kind !== "facade" ||
              !data.urban?.structures?.some((s) => s.id === f.owner))),
      )
    )
      throw Error("Invalid fortification");
  }
  let { ground, heights, groups, objective: o } = data;
  if (
    ground?.length !== 321 ||
    !ground.every(
      (row) =>
        typeof row === "string" &&
        row.length === 321 &&
        /^[a-z]+$/.test(row) &&
        [...new Set(row)].every((k) => surfaces[k]),
    ) ||
    heights?.length !== 6561 ||
    !heights.every((h) => Number.isFinite(h) && Math.abs(h) <= 1000)
  )
    throw Error("Invalid terrain grid");
  ground = checkBridges(classifyWater(ground, data.waterDepthFt));
  if (
    !Array.isArray(groups) ||
    !groups.length ||
    !o ||
    ![o.x, o.y, o.radius].every(Number.isFinite) ||
    o.radius <= 0 ||
    ![o.limit, o.hold].every((n) => Number.isInteger(n) && n > 0 && n <= 3600)
  )
    throw Error("Invalid objective or armies");
  if (data.rally !== undefined) {
    const { radius, cooldownSeconds, aiTrigger } = data.rally ?? {};
    if (
      !Number.isFinite(radius) ||
      radius < 1 ||
      radius > 320 ||
      !Number.isInteger(cooldownSeconds) ||
      cooldownSeconds < 1 ||
      cooldownSeconds > 3600 ||
      !Number.isFinite(aiTrigger) ||
      aiTrigger < 23 ||
      aiTrigger > 55
    )
      throw Error("Invalid rally rules");
  }
  const counts = [0, 0],
    types = new Map();
  for (const g of groups) {
    const { side, count, kind, size, ammo, layout, columns, advance } = g;
    if (
      ![0, 1].includes(side) ||
      ![count, kind, size, ammo, columns].every(Number.isInteger) ||
      count < 1 ||
      kind < 0 ||
      kind >= 33 ||
      kind === 11 ||
      size < 1 ||
      size > 100 ||
      ammo < 0 ||
      ammo > 999 ||
      columns < 5 ||
      columns > 20 ||
      layout?.length !== 5 ||
      !layout.every(Number.isFinite) ||
      !Number.isInteger(layout[0]) ||
      layout[0] < 1 ||
      (advance &&
        (!Number.isInteger(advance.tick) ||
          advance.tick < 1 ||
          !Number.isInteger(advance.rankDelay ?? 0) ||
          advance.rankDelay < 0 ||
          advance.rankDelay > 3600 ||
          !Number.isFinite(advance.chargeRange ?? 0) ||
          advance.chargeRange < 0 ||
          advance.chargeRange > 320 ||
          !Number.isFinite(advance.lineZ ?? 0) ||
          Math.abs(advance.lineZ) > 160 ||
          ![advance.dx, advance.dz].every(Number.isFinite)))
    )
      throw Error("Invalid formation");
    if ((counts[side] += count) > 160) throw Error("Too many formations");
    const spec = ammo;
    if (types.has(kind) && types.get(kind) !== spec)
      throw Error("Each troop type must use one ammunition setting");
    types.set(kind, spec);
    const [lanes, x, z, dx, dz] = layout;
    for (let k = 0; k < count; k++) {
      const a = Math.round(x + ((k % lanes) - (lanes - 1) / 2) * dx),
        b = Math.round(z + Math.floor(k / lanes) * dz);
      if (
        Math.abs(a) > 150 ||
        Math.abs(b) > 150 ||
        !surfaces[ground[b + 160][a + 160]][kind % 11 === 1 ? 3 : 2]
      )
        throw Error("Blocked deployment");
    }
  }
  if (!counts.every(Boolean)) throw Error("Both sides need troops");
  const scenario = {
    ...data,
    // Apply the same stand density to the visual scatter and simulation.
    ground:
      data.forestStyle === "dense"
        ? ground.map((row) => row.replaceAll("o", "f"))
        : data.forestStyle === "sparse"
          ? ground.map((row) => row.replaceAll("f", "o"))
          : ground,
    speeds: Object.fromEntries(
      Object.entries(surfaces).map(([k, v]) => [k, v.slice(2)]),
    ),
  };
  delete scenario.seasonCover;
  if (data.season) scenario.seasonCover = bakeCover(scenario, heightAt);
  return scenario;
}

// A negative health value distinguishes an unseen soldier from a casualty.
// Mask only the display buffer. The authoritative snapshot remains intact.
export function playerView(out, soldiers, formations, side) {
  out.set(soldiers);
  if (side == null) return out;
  const half = formations.length / 80;
  const start = side === 0 ? half : 0;
  for (let id = start; id < start + half; id++) {
    if (formations[id * 40 + 23]) continue;
    for (let i = id * 800 + 4; i < (id + 1) * 800; i += 8) out[i] = -1;
  }
  return out;
}
