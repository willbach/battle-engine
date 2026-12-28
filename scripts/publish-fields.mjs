import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
export async function publishFields(src, out) {
  let list = {};
  if (src)
    try {
      list = JSON.parse(await readFile(src + "/index.json", "utf8"));
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
  const dest = out + "/specs/";
  await mkdir(dest, { recursive: true });
  async function copy(file, digest) {
    const b = await readFile(src + "/" + file);
    if (createHash("sha256").update(b).digest("hex") !== digest)
      throw Error("Stale battlefield " + file);
    await writeFile(dest + file, b);
    return b;
  }
  for (const [id, digest] of Object.entries(list)) {
    if (!/^[a-z0-9_-]+$/.test(id)) throw Error("Invalid battlefield id");
    const { tile } = JSON.parse(await copy(id + ".json", digest));
    if (!/^[a-f0-9]{64}$/.test(tile)) throw Error("Bad tile id");
    await copy(tile + ".bin", tile);
  }
  await writeFile(dest + "index.json", JSON.stringify(list));
  return list;
}
