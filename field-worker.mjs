import { compileField, checksum, revision } from "./compile-field.mjs";
function request(req) {
  return new Promise((ok, fail) => {
    req.onsuccess = () => ok(req.result);
    req.onerror = () => fail(req.error);
  });
}
async function load(id, hash, illustrative, variant, density) {
  const key =
    revision +
    ":layout4:" +
    hash +
    ":" +
    illustrative +
    ":" +
    variant +
    ":" +
    density;
  let db;
  try {
    const open = indexedDB.open("atlas-fields", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("grids");
    db = await request(open);
    const old = await request(
      db.transaction("grids").objectStore("grids").get(id),
    );
    if (old?.key === key) return { data: old.data, cached: true };
  } catch {
    /* Private browsing can disable local storage. */
  }
  const read = async (p) => {
    const r = await fetch("./specs/" + p);
    if (!r.ok) throw Error("Missing battlefield asset " + p);
    return r.arrayBuffer();
  };
  const raw = await read(id + ".json");
  if ((await checksum(raw)) !== hash)
    throw Error("Battlefield manifest mismatch");
  const s = JSON.parse(new TextDecoder().decode(raw));
  if (id !== s.id || !/^[a-f0-9]{64}$/.test(s.tile))
    throw Error("Invalid terrain reference");
  const data = {
    ...s.scenario,
    ...(await compileField(
      s,
      await read(s.tile + ".bin"),
      illustrative,
      variant,
      density,
    )),
  };
  if (db)
    try {
      const tx = db.transaction("grids", "readwrite");
      await new Promise((ok, fail) => {
        tx.oncomplete = ok;
        tx.onabort = fail;
        tx.objectStore("grids").put({ key, data }, id);
      });
    } catch {
      /* The cache is optional. */
    }
  return { data, cached: false };
}
self.onmessage = async ({
  data: { id, hash, illustrative, variant, density },
}) => {
  try {
    self.postMessage(await load(id, hash, illustrative, variant, density));
  } catch (e) {
    self.postMessage({ error: e.message });
  }
};
