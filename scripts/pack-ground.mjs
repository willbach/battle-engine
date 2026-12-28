// Inputs are the 1k Poly Haven diffuse and OpenGL normal JPGs.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
const ground = {};
for (const id of ["sparse_grass", "farm_soil"]) {
  const read = (channel) =>
    execFileSync("ffmpeg", [
      "-loglevel",
      "error",
      "-i",
      join(process.argv[2], id + "_" + channel + ".jpg"),
      "-vf",
      "scale=256:256:flags=lanczos",
      "-pix_fmt",
      "rgb24",
      "-f",
      "rawvideo",
      "pipe:1",
    ]);
  const color = read("Diffuse"),
    normal = read("nor_gl");
  // Retain luminance and the two independent normal components.
  const pixels = Buffer.alloc(color.length);
  for (let i = 0; i < color.length; i += 3) {
    pixels[i] = Math.round(
      color[i] * 0.299 + color[i + 1] * 0.587 + color[i + 2] * 0.114,
    );
    pixels[i + 1] = normal[i];
    pixels[i + 2] = normal[i + 1];
  }
  ground[id] = pixels.toString("base64");
}
writeFileSync("packages/rigs/ground.json", JSON.stringify(ground) + "\n");
