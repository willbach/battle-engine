// Pack two rows of four transparent tree portraits for the terrain viewer.
// Usage: node scripts/pack-canopy.mjs <sheet number> <source PNG>
import { execFileSync as run } from "node:child_process";
const [index, file] = process.argv.slice(2);
if (!/^[0-7]$/.test(index) || !file)
  throw Error("Supply a sheet number (0-7) and a PNG");
const cell = 384,
  width = cell * 4,
  height = cell * 2;
const rgba = run(
  "ffmpeg",
  [
    "-loglevel",
    "error",
    "-i",
    file,
    "-vf",
    "scale=" + width + ":" + height + ":flags=lanczos",
    "-pix_fmt",
    "rgba",
    "-f",
    "rawvideo",
    "-",
  ],
  { maxBuffer: 8 << 20 },
);
const packed = Buffer.alloc(rgba.length);
for (let row = 0; row < 2; row++)
  for (let col = 0; col < 4; col++) {
    const start = row * cell * width + col * cell;
    let low = cell,
      high = 0,
      left = cell,
      right = 0;
    const at = (x, y) => (start + y * width + x) * 4;
    for (let y = 0; y < cell; y++) {
      let count = 0;
      for (let x = 0; x < cell; x++) {
        const i = at(x, y);
        const white = Math.min(rgba[i], rgba[i + 1], rgba[i + 2]);
        // Neutral matte pixels must not survive the first mip level.
        if (white > 132) {
          const coverage = Math.max(0, Math.min(1, (199 - white) / 67));
          rgba[i + 3] *= coverage;
          for (let k = i; k < i + 3; k++) rgba[k] *= 0.54 + 0.46 * coverage;
        }
        if (rgba[i + 3] < 102) continue;
        count++;
        left = Math.min(left, x);
        right = Math.max(right, x);
      }
      if (count > 5) {
        low = Math.min(low, y);
        high = Math.max(high, y);
      }
    }
    if (high - low < cell * 0.64)
      throw Error("Incomplete tree " + [index, row, col]);
    const s = Math.max(high - low + 1, right - left + 1) / (cell - 8);
    for (let y = 4; y < cell - 4; y++)
      for (let x = 4; x < cell - 4; x++) {
        const px = Math.round((left + right) / 2 + (x - cell / 2) * s),
          py = Math.round(high - (cell - 5 - y) * s);
        if (px < 0 || px >= cell || py < low || py >= cell) continue;
        packed.writeUInt32LE(rgba.readUInt32LE(at(px, py)), at(x, y));
      }
  }
const png = run(
  "ffmpeg",
  [
    "-loglevel",
    "error",
    "-f",
    "rawvideo",
    "-pixel_format",
    "rgba",
    "-video_size",
    width + "x" + height,
    "-i",
    "-",
    "-frames:v",
    "1",
    "-c:v",
    "png",
    "-f",
    "image2pipe",
    "-",
  ],
  { input: packed, maxBuffer: 8 << 20 },
);
run(
  "cwebp",
  [
    "-quiet",
    "-q",
    "89",
    "-alpha_q",
    "88",
    "-o",
    "packages/browser/land/canopy-" + index + ".webp",
    "--",
    "-",
  ],
  { input: png },
);
