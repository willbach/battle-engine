import { generateLayout } from "./layout.mjs";
import library from "./archetypes.json" with { type: "json" };
let libraryHash;
export const revision = 3;
export async function checksum(data) {
  const b = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(b), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
}
function passRows(p) {
  const rows = [];
  for (let z = 0; z <= 320; z++) {
    const y = 160 + p.height / 2 - z;
    let row = "";
    for (let i = 0; i <= 320; i++) {
      const x = 160 + p.width / 2 - i;
      const span = Math.min(
        p.maxSpan,
        p.throat +
          Math.max(0, Math.abs(x - p.width / 2) - p.halfLength) * p.flare,
      );
      const margin = span - Math.abs(y - p.center);
      if (x < 0 || x > p.width || y < 0 || y > p.height) row += "l";
      else if (margin < 0) row += y < p.road ? "l" : "w";
      else if (x === p.wall && Math.abs(y - p.center) > p.throat) row += "x";
      else if (margin < 6 && span > 12) row += y < p.road ? "r" : "a";
      else if (
        p.groves.some(([u, v, r]) => (x - u) ** 2 + (y - v) ** 2 < r * r)
      )
        row += "o";
      else if (Math.abs(y - p.road) <= p.roadHalf) row += "d";
      else
        row += y > p.strand ? "p" : y > p.reeds ? "e" : y < p.rock ? "r" : "g";
    }
    rows.push(row);
  }
  return rows;
}
function polygon(grid, feature, scale) {
  const rings = feature.paths.map((line) =>
    line.map((p) => p.map((x) => Math.round(x / scale + 160))),
  );
  for (let z = 0; z <= 320; z++) {
    const hits = [];
    for (const ring of rings) {
      for (let i = 1; i < ring.length; i++) {
        const [a, b] = ring[i - 1],
          [x, y] = ring[i];
        if (y !== b && z >= Math.min(y, b) && z < Math.max(y, b))
          hits.push(Math.round(a + ((z - b) * (x - a)) / (y - b)));
        if (z === y && y === b)
          grid[z].fill(
            feature.surface,
            Math.max(0, Math.min(x, a)),
            Math.max(0, Math.max(x, a) + 1),
          );
      }
    }
    hits.sort((a, b) => a - b);
    if (hits.length % 2) throw Error("Open boundary");
    for (let i = 0; i < hits.length; i += 2)
      grid[z].fill(
        feature.surface,
        Math.max(0, hits[i]),
        Math.max(0, hits[i + 1] + 1),
      );
  }
}
function paint(grid, feature, scale) {
  const { surface: c, width, paths } = feature;
  if (feature.shape === "polygon") return polygon(grid, feature, scale);
  if (
    !"whdcfboarps".includes(c) ||
    c.length !== 1 ||
    !Number.isFinite(width) ||
    width <= 0
  )
    throw Error("Invalid surface");
  // Lines are measured in metres east and south. Keep thin diagonal roads connected.
  const r = Math.max(c === "s" ? 0.5 : 0.76, width / scale / 2);
  for (const points of paths) {
    const path = points.map(([x, z]) => {
      if (!Number.isFinite(x) || !Number.isFinite(z))
        throw Error("Invalid feature coordinates");
      return c === "s"
        ? [Math.round(160 + x / scale), Math.round(160 + z / scale)]
        : [160 + x / scale, 160 + z / scale];
    });
    for (let i = 0; i < Math.max(1, path.length - 1); i++) {
      const [x, z] = path[i],
        [u, v] = path[i + 1] || path[i],
        dx = u - x,
        dz = v - z;
      for (
        let j = Math.max(0, Math.floor(Math.min(z, v) - r));
        j <= Math.min(320, Math.max(z, v) + r);
        j++
      ) {
        for (
          let k = Math.max(0, Math.floor(Math.min(x, u) - r));
          k <= Math.min(320, Math.max(x, u) + r);
          k++
        ) {
          const t = Math.max(
            0,
            Math.min(
              1,
              ((k - x) * dx + (j - z) * dz) / (dx * dx + dz * dz || 1),
            ),
          );
          if ((k - x - t * dx) ** 2 + (j - z - t * dz) ** 2 > r * r) continue;
          if (c === "b" && grid[j][k] !== "w") continue;
          if (grid[j][k] === "w" && c !== "b") continue;
          if (grid[j][k] === "h") continue;
          grid[j][k] = c;
        }
      }
    }
  }
}
// Lay out illustrative lots in tactical units. The same occupied cells drive
// rendering and movement. Keep the source geometry unchanged.
function fillHousing(grid, spec, blocks, sites, defenses, heights, density) {
  const scale = spec.geography.widthM / 320;
  const xy = (p) => p.map((v) => v / scale);
  const lots = grid.map((row) => row.slice());
  const edges = [];
  // Block numbers in this working mask are local, even on maps with several
  // disjoint rings under the same source symbol.
  for (const [index, block] of blocks.entries()) {
    const ring = block.paths[0].map(xy);
    const side = Math.sign(
      ring
        .slice(1)
        .reduce((sum, [x, z], i) => sum + ring[i][0] * z - ring[i][1] * x, 0),
    );
    if (!side) continue;
    polygon(lots, { ...block, surface: index }, scale);
    edges.push({ path: ring, side, zone: index, symbol: block.symbol });
  }
  for (const road of spec.features.filter((f) => f.kind === "road")) {
    for (const line of road.paths) {
      const path = line.map(xy);
      for (const side of [-1, 1])
        edges.push({
          path,
          side,
          zone: spec.base,
          road: true,
          offset: road.width / scale / 2,
        });
    }
  }
  // Only a closed perimeter can supply its own fill limit. Partial plans
  // have a separate, illustrative buildable area in local metres.
  const town = spec.town;
  if (town) {
    const limit =
      town.boundary ??
      spec.features
        .filter((f) => f.kind === "curtain")
        .flatMap((f) => f.paths.flat());
    if (
      !limit ||
      limit.length < 3 ||
      !limit.every(
        (p) =>
          p.length === 2 &&
          p.every((v) => Number.isFinite(v) && Math.abs(v) <= 160 * scale),
      )
    )
      throw Error("Invalid town limit");
    const allowed = Array.from({ length: 321 }, () => new Uint8Array(321));
    polygon(allowed, { surface: 1, paths: [[...limit, limit[0]]] }, scale);
    for (let j = 0; j <= 320; j++)
      for (let i = 0; i <= 320; i++) if (!allowed[j][i]) lots[j][i] = null;
    for (const [x, z, w, d] of town.squares) {
      for (
        let j = Math.ceil(160 + (z - d) / scale);
        j <= 160 + (z + d) / scale;
        j++
      ) {
        lots[j]?.fill(
          null,
          Math.max(0, Math.ceil(160 + (x - w) / scale)),
          Math.floor(160 + (x + w) / scale) + 1,
        );
      }
    }
    // Place secondary rows on the local street bearing. A wider gap every
    // fourth row and cross lanes leave room to circulate between plots.
    const theta = (town.angle * Math.PI) / 180,
      c = Math.cos(theta),
      s = Math.sin(theta);
    for (let n = -64; n <= 64; n++) {
      const v = n * 3.1 + Math.floor(n / 4) * 1.6;
      const ends = [-230, 230].map((u) => [u * c - v * s, u * s + v * c]);
      edges.push({ path: ends, side: 1, infill: true });
    }
  }
  // Raster obstacles take precedence over lots. Leave space around churches.
  for (let j = 0; j <= 320; j++)
    for (let i = 0; i <= 320; i++) {
      const code = grid[j][i];
      if (code !== spec.base) lots[j][i] = null;
      if (code === "h")
        for (let z = Math.max(0, j - 2); z <= Math.min(320, j + 2); z++)
          lots[z].fill(null, Math.max(0, i - 2), i + 3);
    }
  for (const {
    a: [x, z],
    b: [u, v],
    kind,
  } of defenses) {
    const steps = Math.ceil(Math.hypot(u - x, v - z) * 2) || 1;
    const r = kind === "gate" ? 6 : kind === "rampart" ? 3 : 2;
    for (let i = 0; i <= steps; i++) {
      const X = 160 + Math.round(x + ((u - x) * i) / steps),
        Z = 160 + Math.round(z + ((v - z) * i) / steps);
      for (let j = Math.max(0, Z - r); j <= Math.min(320, Z + r); j++)
        lots[j].fill(null, Math.max(0, X - r), X + r + 1);
    }
  }
  // Use the center of the mapped street network as a conservative interior
  // reference. Reject lots beyond a curtain, including a road through a gate.
  const streets = edges
    .filter((e) => e.road && e.side === 1)
    .flatMap((e) => e.path);
  const [cx, cz] = [0, 1].map(
    (k) => streets.reduce((sum, p) => sum + p[k], 0) / streets.length,
  );
  const perimeter = defenses.filter(
    (d) => d.kind === "gate" || d.kind === "curtain",
  );
  function exterior(X, Z) {
    if (!streets.length) return false;
    for (const {
      a: [x, z],
      b: [u, v],
    } of perimeter) {
      const cross = (X - cx) * (v - z) - (Z - cz) * (u - x);
      if (!cross) continue;
      const t = ((x - cx) * (v - z) - (z - cz) * (u - x)) / cross;
      const w = ((x - cx) * (Z - cz) - (z - cz) * (X - cx)) / cross;
      if (t > 0 && t < 1 && w >= 0 && w <= 1) return true;
    }
    return false;
  }
  // Raster footprints alone can miss overlapping corners on angled streets.
  const bins = new Map();
  function overlaps(X, Z, c, s, key) {
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        const near = bins.get(key + i * 64 + j);
        if (!near) continue;
        for (const b of near) {
          const dx = X - b.x,
            dz = Z - b.z;
          if (dx * dx + dz * dz > 20) continue;
          const dot = Math.abs(c * b.c + s * b.s),
            cross = Math.abs(c * b.s - s * b.c);
          const along = 1.79 * (1 + dot) + 1.24 * cross,
            across = 1.24 * (1 + dot) + 1.79 * cross;
          if (
            Math.abs(dx * c + dz * s) < along &&
            Math.abs(dz * c - dx * s) < across &&
            Math.abs(dx * b.c + dz * b.s) < along &&
            Math.abs(dz * b.c - dx * b.s) < across
          )
            return true;
        }
      }
    return false;
  }
  const seed = [...String(spec.seed)].reduce(
    (h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619),
    0,
  );
  // Fill all frontages before trying rear lots. Use the same candidate order
  // for every density so a denser setting preserves existing addresses.
  const cells = [];
  for (let row = 0; row < 4; row++) {
    for (const {
      path,
      side,
      zone,
      symbol,
      road,
      infill,
      offset = 0,
    } of edges) {
      if ((row === 3) !== !!infill) continue;
      const setback = infill ? 0 : (road ? 2.45 + offset : 1.55) + row * 4.55;
      for (let i = 1; i < path.length; i++) {
        const [x, z] = path[i - 1],
          dx = path[i][0] - x,
          dz = path[i][1] - z;
        const length = Math.hypot(dx, dz),
          c = dx / length,
          s = dz / length;
        if (length < 3.8) continue;
        const angle = Math.atan2(dz, dx);
        for (
          let lot = 0, t = 2;
          t <= length - 1.8;
          t += infill ? 3.75 : 4, lot++
        ) {
          if (lot % (infill ? 10 : 7) === (infill ? 9 : 6)) continue; // access lane through each long row
          const X = x + c * t - side * s * setback,
            Z = z + s * t + side * c * setback;
          const ix = Math.round(X) + 160,
            iz = Math.round(Z) + 160;
          if (
            ix < 4 ||
            ix > 316 ||
            iz < 4 ||
            iz > 316 ||
            (infill
              ? lots[iz][ix] !== spec.base && !Number.isInteger(lots[iz][ix])
              : lots[iz][ix] !== zone)
          )
            continue;
          // Reject rear lots across a street, wall or courtyard boundary.
          const parcel = infill ? lots[iz][ix] : zone;
          let clear = true;
          for (let d = 1; !infill && d <= row * 4.55; d++) {
            const value =
              lots[Math.round(Z - side * c * d) + 160]?.[
                Math.round(X + side * s * d) + 160
              ];
            if (value !== zone && value !== "built") {
              clear = false;
              break;
            }
          }
          if (!clear) continue;
          const h = 81 * Math.floor(iz / 4) + Math.floor(ix / 4);
          if (
            Math.max(
              Math.abs(heights[h] - heights[h + 1]),
              Math.abs(heights[h] - heights[h + 81]),
            ) > 1.3
          )
            continue;
          cells.length = 0;
          check: for (let j = iz - 3; j <= iz + 3; j++)
            for (let k = ix - 3; k <= ix + 3; k++) {
              const a = k - 160 - X,
                b = j - 160 - Z,
                u = Math.abs(a * c + b * s),
                v = Math.abs(b * c - a * s);
              if (u > (infill ? 1.84 : 2.12) || v > (road ? 1.55 : 1.28))
                continue;
              if (lots[j][k] !== parcel) {
                clear = false;
                break check;
              }
              if (u <= 1.65 && v <= 1.12) cells.push(j * 321 + k);
            }
          if (!clear || cells.length < 4) continue;
          const key = Math.floor(iz / 6) * 64 + Math.floor(ix / 6);
          if (exterior(X, Z) || overlaps(X, Z, c, s, key)) continue;
          if (!bins.has(key)) bins.set(key, []);
          bins.get(key).push({ x: X, z: Z, c, s });
          const hash =
            (Math.imul(ix, 73856093) ^ Math.imul(iz, 19349663) ^ seed) >>> 0;
          const rank =
            hash % 100 < (row === 0 ? 62 : infill ? 15 : 32)
              ? 0
              : hash % 100 < (row === 0 ? 98 : 92)
                ? 1
                : 2;
          for (const cell of cells) {
            const j = Math.floor(cell / 321),
              k = cell % 321;
            lots[j][k] = "built";
            if (rank <= density) grid[j][k] = "h";
          }
          if (rank <= density)
            sites.push({
              id: "house-" + ix + "-" + iz,
              kind: "townhouse",
              ...(infill
                ? {
                    infill: true,
                    ...(Number.isInteger(parcel)
                      ? { block: blocks[parcel].symbol }
                      : {}),
                  }
                : road
                  ? { street: true }
                  : { block: symbol }),
              row,
              x: X,
              z: Z,
              width: 2.24,
              length: 3.3,
              angle,
              certainty: "illustrative",
            });
        }
      }
    }
  }
}
function churchOutline(ring, label) {
  const p = ring.slice(0, -1);
  let a = p[0],
    b = p[1],
    length = 0;
  for (const u of p)
    for (const v of p) {
      const d = Math.hypot(v[0] - u[0], v[1] - u[1]);
      if (d > length) {
        length = d;
        a = u;
        b = v;
      }
    }
  return {
    kind: "church",
    label,
    x: (a[0] + b[0]) / 2,
    z: (a[1] + b[1]) / 2,
    length,
    width: length / 3,
    scale: length / 21,
    angle: Math.atan2(b[1] - a[1], b[0] - a[0]),
    outline: p,
    certainty: "reconstructed",
  };
}

export async function compileField(
  spec,
  tile,
  illustrative = true,
  variant = "default",
  density = "standard",
) {
  const study = variant === "study",
    flooded = variant === "flood";
  if (
    variant !== "default" &&
    !(study && spec.diagram) &&
    !(flooded && spec.flood)
  )
    throw Error("Unavailable plan variant");
  if (study)
    spec = {
      ...spec,
      procedural: false,
      features: spec.diagram,
      note: "Flat study in map orientation. The positions are approximate",
    };
  if (flooded)
    spec = {
      ...spec,
      features: [...spec.features, ...spec.flood],
      note: "Possible flooded ditches. This is a hypothetical condition",
    };
  const { geography: g, base, features, id } = spec;
  if (
    !(spec.units > 0) ||
    spec.revision !== revision ||
    !id ||
    id !== g.battle ||
    !(g.widthM > 0) ||
    (spec.domain === "Naval" ? base !== "w" : !["g", "q"].includes(base)) ||
    spec.library !==
      (await (libraryHash ??= checksum(
        new TextEncoder().encode(JSON.stringify(library)),
      ))) ||
    (await checksum(tile)) !== spec.tile
  )
    throw Error("Invalid terrain revision or tile");
  const raw = await new Response(
    new Blob([tile]).stream().pipeThrough(new DecompressionStream("gzip")),
  ).arrayBuffer();
  const view = new DataView(raw),
    a = new Int32Array(6561);
  for (let i = 0; i < a.length; i++) {
    a[i] =
      view.getInt16(i * 2, true) +
      (i % 81 ? a[i - 1] : 0) +
      (a[i - 81] || 0) -
      (i % 81 ? a[i - 82] || 0 : 0);
    if (Math.abs(a[i]) > 1e7) throw Error("Invalid elevation");
  }
  const heights = Array.from(
    a,
    (n) => Math.round((n / spec.units) * 10000) / 10000,
  );
  if (raw.byteLength !== a.length * 2) throw Error("Invalid tile size");
  if (study) heights.fill(0);
  let ground = spec.pass
    ? passRows(spec.pass)
    : Array(321).fill(base.repeat(321));
  const defenses = [],
    sites = [];
  if (features.length) {
    const grid = ground.map((row) => [...row]);
    const blocks = [];
    for (const f of features) {
      if (f.kind === "block") {
        blocks.push(f);
        continue;
      }
      const xy = (point) => point.map((v) => (v * 320) / g.widthM);
      if (
        f.kind === "gate" ||
        f.kind === "curtain" ||
        f.surface === "rampart"
      ) {
        for (const path of f.paths)
          for (let i = 1; i < path.length; i++) {
            const a = xy(path[i - 1]),
              b = xy(path[i]);
            const count = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 16);
            const at = (j) =>
              a.map((n, k) =>
                j === count ? b[k] : n + ((b[k] - n) * j) / count,
              );
            for (let j = 0; j < count; j++)
              defenses.push({
                kind: f.surface === "rampart" ? "rampart" : f.kind,
                a: at(j),
                b: at(j + 1),
              });
          }
      } else {
        paint(grid, f, g.widthM / 320);
        if (f.kind === "footprint")
          sites.push({
            id: "plan-" + sites.length,
            ...churchOutline(f.paths[0].map(xy), f.label),
          });
        if (f.kind === "church")
          for (const path of f.paths) {
            const [x, z] = xy(path[0]);
            sites.push({
              id: "plan-" + sites.length,
              kind: "church",
              label: f.label,
              x,
              z,
              angle: 0,
              width: 4,
              length: 7,
              certainty: "reconstructed",
              scale: 0.38,
            });
          }
      }
    }
    if (illustrative && (study || spec.plan?.status === "partial")) {
      const level = ["sparse", "standard", "dense"].indexOf(density);
      if (level < 0) throw Error("Unknown housing density");
      fillHousing(grid, spec, blocks, sites, defenses, heights, level);
    }
    for (const [z, x, c] of spec.edgePixels || []) grid[z][x] = c;
    ground = grid.map((row) => row.join(""));
  }
  return {
    ...generateLayout(
      illustrative ? spec : { ...spec, procedural: false },
      ground,
      heights,
    ),
    ...(spec.plan ? { plan: spec.plan } : {}),
    ...(defenses.length ? { fortifications: defenses } : {}),
    ...(sites.length
      ? {
          urban: {
            model: "historical",
            ...(spec.town
              ? { region: spec.town.region, year: spec.town.year }
              : {}),
            origin: [0, 0],
            structures: sites,
          },
        }
      : {}),
    procedural: spec.procedural,
    ...(spec.domain === "Naval" ? { region: "Open sea" } : {}),
    geography: study
      ? {
          battle: id,
          widthM: g.widthM,
          schematic: true,
          maxM: 0,
          minM: 0,
          centerM: 0,
        }
      : g,
    heights,
    ground,
    seed: spec.seed,
    month: spec.month,
    reconstruction: spec.note,
  };
}
