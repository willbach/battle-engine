import * as T from "three";
import source from "./surfaces.json";

function daylight() {
  const rgbe = atob(source.meadow);
  const linear = new Uint16Array(rgbe.length);
  for (let i = 0; i < linear.length; i += 4) {
    const scale = 2 ** (rgbe.charCodeAt(i + 3) - 128) / 255;
    for (let c = 0; c < 3; c++)
      linear[i + c] = T.DataUtils.toHalfFloat(rgbe.charCodeAt(i + c) * scale);
    linear[i + 3] = 0x3c00;
  }
  const env = new T.DataTexture(
    linear,
    256,
    128,
    T.RGBAFormat,
    T.HalfFloatType,
  );
  env.mapping = T.EquirectangularReflectionMapping;
  env.colorSpace = T.LinearSRGBColorSpace;
  env.magFilter = env.minFilter = T.LinearFilter;
  env.flipY = true;
  env.needsUpdate = true;
  return env;
}

// One atlas in rest-pose UV space. All three maps use the same layout.
// The gutter keeps adjacent materials apart under filtering.
export const tile = {
  wool: 0,
  leather: 1,
  mail: 2,
  steel: 3,
  coat: 4,
  wood: 5,
  shield: 6,
  plain: 7,
};
const size = 256,
  width = size * 4,
  height = size * 2,
  margin = 12,
  span = size - margin * 2;
export function atlasU(id: number, u: number) {
  return ((id % 4) * size + margin + span * u) / width;
}
export function atlasV(id: number, v: number) {
  return (Math.floor(id / 4) * size + margin + span * v) / height;
}
export function mapPart(g: T.BufferGeometry, id: number) {
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, atlasU(id, uv.getX(i)), atlasV(id, uv.getY(i)));
}
function texture(data: Uint8Array) {
  const t = new T.DataTexture(data, width, height);
  t.generateMipmaps = true;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.magFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
}
const { sin, cos, abs, max, min, round, floor, PI } = Math;
const clamp = (v: number) => max(0, min(1, v));
const byte = (v: number) => round(clamp(v) * 255);
function build() {
  const color = new Uint8Array(width * height * 4),
    normal = new Uint8Array(color.length),
    finish = new Uint8Array(color.length);
  const linen = atob(source.rough_linen),
    leather = atob(source.brown_leather),
    wood = atob(source.rough_wood);
  const samples = [linen, leather, null, null, null, wood, wood, null];
  const relief = new Float32Array(size * size);
  // Deterministic noise is isolated from the simulation RNG.
  let seed = 12907;
  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296 - 0.5;
  }
  const field = Float32Array.from({ length: 65536 }, noise);
  function grain(x: number, y: number) {
    const i = floor(x),
      j = floor(y),
      a = x - i,
      b = y - j;
    const l = (j & 255) * 256,
      r = ((j + 1) & 255) * 256,
      s = i & 255,
      t = (i + 1) & 255;
    return (
      (field[l + s] * (1 - a) + field[l + t] * a) * (1 - b) +
      (field[r + s] * (1 - a) + field[r + t] * a) * b
    );
  }
  for (let id = 0; id < 8; id++) {
    const scan = samples[id];
    const offset = (id % 4) * size + floor(id / 4) * width * size;
    const scars = new Float32Array(size * size);
    if (id === tile.steel || id === tile.shield || id === tile.leather) {
      for (let i = 0; i < 320; i++) {
        const x = round((noise() + 0.5) * size),
          y = round((noise() + 0.5) * size),
          angle = noise() * PI,
          length = 3 + round((noise() + 0.5) ** 3 * 42);
        for (let k = 0; k < length; k++) {
          const a = round(x + k * cos(angle)),
            b = round(y + k * sin(angle));
          if (a >= 0 && b >= 0 && a < size && b < size)
            scars[b * size + a] =
              sin((PI * k) / length) * (0.6 + noise() * 0.6);
        }
      }
    }
    for (let j = 0; j < size; j++)
      for (let i = 0; i < size; i++) {
        const x = max(0, min(span, i - margin)),
          y = max(0, min(span, j - margin)),
          u = x / span,
          v = y / span;
        const a = grain(x * 0.032, y * 0.032),
          b = grain(x * 0.126, y * 0.126),
          f = noise(),
          scratch = scars[y * size + x];
        let value = 0.91,
          rough = 0.78,
          metal = 0,
          h = 0,
          warmth = 0;
        switch (id) {
          case tile.wool: {
            // Padded diamonds with recessed seams and short thread highlights.
            const s = u * 9 + v * 4,
              t = u * 9 - v * 4;
            const d = min(abs(s - round(s)), abs(t - round(t)));
            const seam = clamp(1 - d * 19),
              thread = seam * max(0, sin(v * PI * 108));
            const puff = clamp(d * 4);
            value =
              0.72 +
              0.23 * puff -
              0.52 * seam +
              0.31 * thread +
              0.23 * f +
              0.16 * a;
            h =
              0.73 * puff -
              0.53 * seam +
              0.11 * f +
              0.06 * sin(x * PI * 0.9) * cos(y * PI * 0.9);
            rough = 0.92 + 0.12 * f;
            break;
          }
          case tile.leather: {
            const stitch =
              abs(abs(v - 0.5) - 0.38) < 0.012 && sin(PI * u * 46) > 0.05;
            value = 0.75 + a * 0.32 + b * 0.41 + f * 0.24 - scratch * 0.39;
            if (stitch) value = 1;
            h = b * 0.23 + f * 0.12 - scratch * 0.3 + (stitch ? 0.4 : 0);
            rough = 0.64 + b * 0.24 + f * 0.12;
            break;
          }
          case tile.mail: {
            const row = floor(v * 18),
              rx = u * 31 + (row & 1) * 0.5;
            const r = Math.hypot(
              (rx - round(rx)) * 2,
              (v * 18 - row - 0.5) * 1.8,
            );
            const ring = clamp(1 - abs(r - 0.67) * 3.3);
            h = ring * 0.85;
            value = 0.19 + 0.78 * ring + 0.15 * f;
            metal = 0.5;
            rough = 0.53 - 0.22 * ring;
            break;
          }
          case tile.steel: {
            const brush = grain(x * 0.05, y * 1.6);
            const wear = clamp(0.19 - a * 0.73 - b * 0.45 - f * 0.16);
            const rim = min(v, 1 - v);
            const groove = abs(rim - 0.053) < 0.006;
            const stud = Math.hypot(
              (u * 16 - round(u * 16)) * 1.65,
              (rim - 0.093) * 8,
            );
            const rivet = clamp(1 - stud * 6);
            value =
              0.88 +
              a * 0.17 +
              b * 0.14 +
              brush * 0.11 +
              f * 0.07 -
              0.52 * wear -
              0.67 * scratch;
            h = b * 0.17 + brush * 0.048 + f * 0.056 - scratch * 0.49;
            rough = 0.29 + wear * 0.54 + brush * 0.075 + scratch * 0.26;
            metal = 0.78 - wear * 0.26;
            warmth = wear * 0.28;
            if (rim < 0.025 || groove) {
              value = groove ? 0.34 : 0.95;
              h += groove ? -0.27 : 0.12;
              warmth = 0.35;
            }
            if (stud < 0.19) {
              value = 0.35 + 0.64 * rivet;
              h += rivet * 0.72;
              warmth = 0.42;
            }
            break;
          }
          case tile.coat: {
            const hair = grain(x * 0.13, y * 0.97 + sin(x * 0.031) * 2);
            value = 0.82 + 0.37 * a + 0.23 * b + 0.29 * hair + 0.08 * f;
            h = hair * 0.125 + f * 0.045;
            rough = 0.54 + hair * 0.18;
            break;
          }
          case tile.shield:
          case tile.wood: {
            const board = u * 7,
              dist = abs(board - round(board));
            const fiber = grain(x * 0.55 + 3 * a, y * 0.026);
            const crack = id === tile.shield ? clamp(1 - dist * 21) : 0;
            value =
              0.81 +
              fiber * 0.26 +
              a * 0.22 +
              b * 0.13 +
              f * 0.08 -
              0.57 * crack -
              0.67 * scratch;
            h = fiber * 0.16 - crack * 0.45 - scratch * 0.3;
            rough = 0.68 + fiber * 0.2;
            if (id === tile.shield) {
              const r = Math.hypot(u - 0.5, v - 0.5),
                angle = (Math.atan2(v - 0.5, u - 0.5) * 8) / PI;
              if (abs(r - 0.419) < 0.007 || abs(r - 0.155) < 0.007) {
                value = 0.23;
                h -= 0.4;
              }
              const d = Math.hypot(r - 0.448, (angle - round(angle)) * 0.18);
              if (d < 0.018) {
                const cap = clamp(1 - d / 0.015);
                value = d > 0.014 ? 0.16 : 0.98;
                h += cap * 2 - 0.25;
                metal = 0.55;
                rough = 0.25;
              }
              if (r > 0.47) value -= 0.25 + f * 0.4;
            }
            break;
          }
        }
        const k = (offset + j * width + i) * 4;
        // Scanned microstructure follows the existing seams, dyes and paint.
        let visibility = 1;
        if (scan) {
          const sample = 5 * ((y >> 1) * 128 + (x >> 1));
          const grain = scan.charCodeAt(sample) / 128;
          value *= 1 + (grain - 1) * (id === tile.wool ? 0.82 : 0.68);
          rough = rough * 0.53 + (scan.charCodeAt(sample + 4) / 255) * 0.47;
          visibility = scan.charCodeAt(sample + 3) / 255;
        }
        color[k] = byte(value + warmth * 0.5);
        color[k + 1] = byte(value - warmth * 0.18);
        color[k + 2] = byte(value - warmth);
        color[k + 3] = 255;
        finish[k] = byte(visibility);
        finish[k + 1] = byte(rough);
        finish[k + 2] = byte(metal);
        finish[k + 3] = 255;
        relief[j * size + i] = h;
      }
    for (let j = 0; j < size; j++)
      for (let i = 0; i < size; i++) {
        const b = j * size + i,
          k = (offset + j * width + i) * 4;
        let x = i && i < size - 1 ? relief[b - 1] - relief[b + 1] : 0,
          y = j && j < size - 1 ? relief[b - size] - relief[b + size] : 0;
        if (scan) {
          const sample =
            5 *
            ((max(0, min(span, j - margin)) >> 1) * 128 +
              (max(0, min(span, i - margin)) >> 1));
          x += (scan.charCodeAt(sample + 1) - 127.5) / 116;
          y += (scan.charCodeAt(sample + 2) - 127.5) / 116;
        }
        const scale = 0.5 / Math.sqrt(1 + x * x + y * y);
        normal[k] = byte(0.5 + x * scale);
        normal[k + 1] = byte(0.5 + y * scale);
        normal[k + 2] = byte(0.5 + scale);
        normal[k + 3] = 255;
      }
  }
  const surface = texture(finish);
  return {
    envMap: daylight(),
    envMapIntensity: 1.05,
    aoMap: surface,
    map: texture(color),
    normalMap: texture(normal),
    roughnessMap: surface,
    metalnessMap: surface,
    metalness: 1,
    roughness: 1,
  };
}
export const maps = build();
