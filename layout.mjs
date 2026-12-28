// Layouts are hypotheses. Coordinates use the tactical grid, with south positive.
import library from "./archetypes.json" with { type: "json" };
export function perimeter(profile, x, z) {
  const { radius: r, gate: w, rearOpen, bastion: t, ...wall } = profile;
  const points = t
    ? [
        [-r, -r],
        [-r + t, -r - t],
        [-r + 2 * t, -r],
        [r - 2 * t, -r],
        [r - t, -r - t],
        [r, -r],
        [r, r],
        [r - t, r + t],
        [r - 2 * t, r],
        [-r + 2 * t, r],
        [-r + t, r + t],
        [-r, r],
      ]
    : [
        [-r, -r],
        [r, -r],
        [r, r],
        [-r, r],
      ];
  // Clockwise edges face inward. A single section of the south wall is the entrance.
  const lines = [];
  const shift = ([u, v]) => [x + u, z + v];
  function edge(a, b, props) {
    lines.push({ ...props, a: shift(a), b: shift(b) });
  }
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];
    if (a[0] > 0 && b[0] < 0 && a[1] === r) {
      edge(a, [w / 2, r], wall);
      if (!rearOpen)
        edge([w / 2, r], [-w / 2, r], {
          kind: "gate",
          material: "timber",
          height: 4,
          thickness: 1,
          strength: 900,
          ring: wall.ring,
        });
      edge([-w / 2, r], b, wall);
    } else edge(a, b, wall);
  });
  return lines;
}
export function generateLayout(spec, rows, heights) {
  const { architecture, vegetation, fortification } = spec.templates || {};
  if (!vegetation && !architecture && !fortification) return {};
  const flora = library.vegetation[vegetation],
    town = library.architecture[architecture],
    defence = library.fortification[fortification];
  if (!flora || (architecture && !town) || (fortification && !defence))
    throw Error("Unknown field template");
  const info = {
    vegetationMix: flora.mix,
    season: { grass: flora.grass, month: spec.month },
  };
  if (!spec.procedural) return info;
  let seed = 2166136261;
  for (const c of spec.seed) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619);
  const random = () =>
    ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const grid = rows.map((row) => [...row]);
  const radius = (defence?.radius ?? 28) + Math.floor(random() * 6),
    margin = radius + (defence?.bastion || 0) + 3;
  const mirror = random() < 0.5 ? -1 : 1;
  let center = null,
    best = Infinity;
  // Prefer flatter sites. Do not pave over a mapped feature or cut a wall across a river.
  if (town || defence)
    for (const z of [0, -64, 64, -100, 100])
      for (const x of [0, -64, 64, -100, 100]) {
        if (Math.max(Math.abs(x), Math.abs(z)) + margin > 159) continue;
        let low = Infinity,
          high = -Infinity,
          blocked = false;
        for (let j = z - margin; j <= z + margin; j++) {
          if (
            /[^gq]/.test(
              rows[j + 160].slice(x + 160 - margin, x + 161 + margin),
            )
          ) {
            blocked = true;
            break;
          }
          if (j % 4) continue;
          for (let i = x - margin; i <= x + margin; i += 4) {
            const y = heights[(40 + j / 4) * 81 + Math.round(40 + i / 4)];
            low = Math.min(low, y);
            high = Math.max(high, y);
          }
        }
        const score = high - low + Math.hypot(x, z) * 0.055;
        if (!blocked && score < best) {
          center = [x, z];
          best = score;
        }
      }
  if (center) {
    const [x, z] = center;
    if (defence) info.fortifications = perimeter({ ...defence, radius }, x, z);
    if (town) {
      const structures = town.structures.map(
        ([kind, u, v, length, width], i) => {
          const cx = x + u * mirror,
            cz = z + v + Math.floor(random() * 3) - 1;
          for (
            let j = cz - Math.floor(width / 2);
            j <= cz + Math.floor(width / 2);
            j++
          )
            grid[j + 160].fill(
              "h",
              161 + cx - Math.ceil(length / 2),
              161 + cx + Math.floor(length / 2),
            );
          return {
            id: "layout-" + i,
            kind,
            x: cx,
            z: cz,
            angle: 0,
            length,
            width,
            certainty: "generated",
          };
        },
      );
      for (const f of spec.features.filter((f) => f.surface === "h"))
        for (const path of f.paths) {
          const [u, v] = path[0],
            scale = spec.geography.widthM / 320;
          if (Math.max(Math.abs(u), Math.abs(v)) <= spec.geography.widthM / 2)
            structures.push({
              id: "mark-" + structures.length,
              x: u / scale,
              z: v / scale,
              kind: "cottage",
              angle: 0,
              length: 7,
              width: 6,
              certainty: f.certainty,
            });
        }
      info.urban = { structures, origin: center, model: architecture };
      for (let j = 0; j <= radius + 12 && z + j < 160; j++)
        for (let k = -1; k <= 1; k++) {
          const row = grid[160 + z + j];
          if ("gq".includes(row[160 + x + k])) row[160 + x + k] = "d";
        }
    }
  }
  for (let n = 0; n < flora.patches; n++) {
    const x = Math.floor(random() * 285) + 18,
      z = Math.floor(random() * 285) + 18,
      r = flora.radius * (0.65 + random() * 0.55);
    for (let j = Math.max(0, z - 30); j <= Math.min(320, z + 30); j++)
      for (let i = Math.max(0, x - 30); i <= Math.min(320, x + 30); i++) {
        if (
          center &&
          Math.max(
            Math.abs(i - 160 - center[0]),
            Math.abs(j - 160 - center[1]),
          ) <= margin
        )
          continue;
        if (
          grid[j][i] === "g" &&
          (i - x) ** 2 + (j - z) ** 2 <
            r * r * (0.8 + 0.16 * Math.sin(i * 0.4) + 0.19 * Math.cos(j * 0.35))
        )
          grid[j][i] = flora.cover;
      }
  }
  for (let i = 0; i < 321; i++) rows[i] = grid[i].join("");
  return info;
}
