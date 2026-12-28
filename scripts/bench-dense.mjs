// Run the same 25,000-soldier deployment as the browser camera test.
// The cumulative digest includes one full snapshot per simulation second.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const data = JSON.parse(await readFile("content/agincourt.json"));
for (const g of data.groups) if (!g.side) g.size = g.kind === 2 ? 75 : 51;
assert.equal(
  data.groups.reduce((n, g) => n + g.count * g.size, 0),
  25000,
);
const bytes = new TextEncoder().encode(JSON.stringify(data));
const w = (
  await WebAssembly.instantiate(
    await readFile(process.argv[2] || "apps/web/public/battle-32000.wasm"),
  )
).instance.exports;
const offset = w.scenario_buffer(bytes.length);
new Uint8Array(w.memory.buffer, offset, bytes.length).set(bytes);
if (!w.load_scenario()) throw Error("scenario");
w.begin(1);
w.automate_player(1);
const hash = createHash("sha256");
let elapsed = 0;
for (let i = 1; i <= 1200; i++) {
  const start = performance.now();
  w.step();
  elapsed += performance.now() - start;
  if (i % 30 === 0) {
    const ptr = w.snapshot();
    hash.update(new Uint8Array(w.memory.buffer, ptr, w.snapshot_len() * 4));
  }
  if (i % 300 === 0) {
    const digest = hash.copy().digest("hex");
    console.log(i, elapsed / 300, digest);
    elapsed = 0;
    if (i === 1200 && process.env.BATTLE_EXPECT_HASH)
      assert.equal(digest, process.env.BATTLE_EXPECT_HASH);
  }
}
