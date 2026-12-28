// Canonical order is shared with the four-view texture sheets.
export const species = [
  "English oak",
  "Field maple",
  "European beech",
  "Silver birch",
  "Common ash",
  "European white elm",
  "Small-leaved linden",
  "European aspen",
  "Black alder",
  "White willow",
  "Scots pine",
  "Norway spruce",
  "Silver fir",
  "European larch",
  "Austrian pine",
  "Atlas cedar",
];
export const defaults = { deciduous: 0, coniferous: 11 };
export const mixes = {
  sparse: [10, 10, 10, 1, 1, 0, 0, 0, 3, 4, 6, 7],
  dense: [11, 11, 11, 1, 1, 2, 2, 2, 0, 4, 5, 6],
  wet: [8, 8, 8, 9, 9, 3, 5, 7, 4],
  alpine: [11, 11, 11, 12, 12, 13, 13, 10, 14],
  dry: [10, 10, 14, 14, 15, 0, 1],
  winter: [11, 11, 11, 12, 12, 10, 14],
};
function value(seed, x, z) {
  let h = seed ^ Math.imul(x, 0x1f123bb5) ^ Math.imul(z, 0x5f356495);
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
// A jittered centre in each 22 m cell supplies the local dominant species.
// Keep a minority of independent trees even in the middle of a stand.
export function chooseSpecies(seed, x, z, mix) {
  const list = mixes[mix];
  if (!list) return defaults[mix] ?? defaults.deciduous;
  let closest = Infinity,
    second = Infinity,
    choice = 0;
  for (let i = Math.floor(x / 22) - 1; i <= Math.floor(x / 22) + 1; i++)
    for (let j = Math.floor(z / 22) - 1; j <= Math.floor(z / 22) + 1; j++) {
      const dx = (i + value(seed, i, j)) * 22 - x,
        dz = (j + value(seed + 1, i, j)) * 22 - z;
      const d = dx * dx + dz * dz;
      if (d < closest) {
        second = closest;
        closest = d;
        choice = value(seed + 2, i, j);
      } else second = Math.min(second, d);
    }
  const edge = Math.max(0, 1 - (second - closest) / 160);
  if (value(seed + 3, x, z) < 0.27 + 0.38 * edge)
    choice = value(seed + 4, x, z);
  return list[Math.floor(choice * list.length)];
}
// Local maxima only. A single pass produces clearings without grid rows or
// coincident trunks. Reject candidates across land-cover boundaries too.
export function scatter(data, seed, region, emit) {
  const priority = new Float32Array(321 * 321);
  for (let j = 0; j < 321; j++)
    for (let i = 0; i < 321; i++) {
      const code = data.ground[j][i];
      if (code !== "o" && code !== "f") continue;
      const opening =
        0.5 +
        0.24 * Math.sin(i * 0.107 + Math.sin(j * 0.14) + seed) +
        0.26 * Math.cos(j * 0.17 - i * 0.09);
      const sparse =
        data.forestStyle === "sparse" ||
        (data.forestStyle !== "dense" && code === "o");
      const chance = sparse ? 0.009 + 0.022 * opening : 0.04 + 0.105 * opening;
      const p = value(seed + 67, i, j);
      if (p < chance) priority[j * 321 + i] = p / chance;
    }
  for (let j = 0; j < 321; j++)
    next: for (let i = 0; i < 321; i++) {
      const score = priority[j * 321 + i];
      if (!score) continue;
      const dense =
          data.forestStyle === "dense" ||
          (data.forestStyle !== "sparse" && data.ground[j][i] === "f"),
        radius = dense ? 2 : 4;
      let wet = false;
      for (let a = -4; a <= 4; a++)
        for (let b = -4; b <= 4; b++) {
          const code = data.ground[j + a]?.[i + b];
          if (!code) continue;
          if ("waev".includes(code)) wet = true;
          if (
            a * a + b * b <= radius * radius &&
            priority[(j + a) * 321 + i + b] > score
          )
            continue next;
        }
      const x = i - 160,
        z = j - 160;
      const mix = wet
        ? "wet"
        : region === 2
          ? "alpine"
          : region === 3
            ? "dry"
            : dense
              ? "dense"
              : "sparse";
      const id = chooseSpecies(seed, x, z, wet ? "wet" : data.vegetationMix || mix);
      const h =
        (dense ? 8 : 6) + (id >= 10 ? 3 : 0) + value(seed + 40, x, z) * 6;
      emit(
        x + value(seed + 11, i, j) * 0.62 - 0.31,
        z + value(seed + 13, i, j) * 0.62 - 0.31,
        h,
        id,
      );
    }
}

// Explicit presets apply to the backdrop and fallen timber as well as forests.
export function resolveTree(style, seed, x, z, local) {
  if (style === "deciduous" || style === "coniferous") return defaults[style];
  if (style === "sparse" || style === "dense")
    return chooseSpecies(seed, Math.floor(x), Math.floor(z), style);
  return local;
}
