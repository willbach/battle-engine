// Run from the engine root with Node and FFmpeg. Use Poly Haven 1k inputs.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { FloatType } from "three";
const file = (name) => join(process.argv[2], name);
const enc = (a) => Buffer.from(a).toString("base64");
const byte = (v) => Math.min(255, Math.max(0, Math.round(v)));
const scans = {};
for (const id of ["brown_leather", "rough_wood", "rough_linen"]) {
  // Preserve the weave by using a section of the linen at native resolution.
  const read = (key) =>
    execFileSync("ffmpeg", [
      "-loglevel",
      "error",
      "-i",
      file(id + "_" + key + ".jpg"),
      "-vf",
      id === "rough_linen"
        ? "crop=128:128:448:448"
        : "scale=128:128:flags=lanczos",
      "-pix_fmt",
      "rgb24",
      "-f",
      "rawvideo",
      "pipe:1",
    ]);
  const diffuse = read("Diffuse"),
    arm = read("arm"),
    normal = read("nor_gl");
  const pixels = 128 * 128,
    data = new Uint8Array(pixels * 5);
  const lum = (i) =>
    0.299 * diffuse[i] + 0.587 * diffuse[i + 1] + 0.114 * diffuse[i + 2];
  let avg = 0;
  for (let i = 0; i < pixels; i++) avg += lum(3 * i) / pixels;
  for (let i = 0; i < pixels; i++) {
    const k = 3 * i;
    data.set(
      [
        byte((128 * lum(k)) / avg),
        normal[k],
        normal[k + 1],
        arm[k],
        arm[k + 1],
      ],
      5 * i,
    );
  }
  scans[id] = enc(data);
  console.log(id, avg);
}
// Store HDR radiance as RGBE. Average each texel in linear space before
// encoding. Limit the solar disc because the renderer already has a sun.
const image = new HDRLoader()
  .setDataType(FloatType)
  .parse(Uint8Array.from(readFileSync(file("meadow_2_hdri.hdr"))).buffer);
if (image.width !== 1024 || image.height !== 512)
  throw Error("Expected 1k HDR");
const env = new Uint8Array(256 * 128 * 4);
let avg = 0;
for (let y = 0; y < 128; y++)
  for (let x = 0; x < 256; x++) {
    const rgb = [0, 0, 0];
    for (let dy = 0; dy < 4; dy++)
      for (let dx = 0; dx < 4; dx++) {
        const k = ((y * 4 + dy) * 1024 + x * 4 + dx) * 4;
        for (let c = 0; c < 3; c++)
          rgb[c] += Math.min(12, image.data[k + c]) / 16;
      }
    avg += rgb[1] / 32768;
    const e = Math.ceil(Math.log2(Math.max(...rgb, 1e-8)));
    env.set(
      [...rgb.map((v) => byte(v * 255 * 2 ** -e)), 128 + e],
      (y * 256 + x) * 4,
    );
  }
console.log("mean green", avg);
writeFileSync(
  "packages/rigs/surfaces.json",
  JSON.stringify({ ...scans, meadow: enc(env) }) + "\n",
);
