import { readFile } from "node:fs/promises";
import { performance } from "node:perf_hooks";
const binary = await readFile(
  new URL("../apps/web/public/battle.wasm", import.meta.url),
);
const rows = [];
for (const [name, kind] of [
  ["siege", 4],
  ["cavalry", 1],
  ["mixed", -1],
  ["infantry", 0],
  ["crossbows", 10],
]) {
  const w = (await WebAssembly.instantiate(binary)).instance.exports;
  const snapshot = () => {
    const pointer = w.snapshot();
    return new Float32Array(w.memory.buffer, pointer, w.snapshot_len()).slice();
  };
  const rejected = [];
  if (kind >= 0)
    for (let id = 0; id < 20; id++)
      if (!w.configure(id, kind)) rejected.push(id);
  let s = snapshot();
  const initial = s[24995] + s[24996];
  w.begin(1);
  for (let id = 0; id < 10; id++) w.attack(id, id + 10);
  const ms = [];
  let peak = 0;
  for (let n = 0; n < 2700; n++) {
    if (s[24992] === 2) break;
    const t = performance.now();
    w.step();
    s = snapshot();
    ms.push(performance.now() - t);
    peak = Math.max(peak, s[24994]);
    if (!s.every(Number.isFinite)) throw new Error("Nonfinite snapshot");
  }
  ms.sort((a, b) => a - b);
  rows.push({
    name,
    rejected,
    initial,
    final: s[24995] + s[24996],
    samples: ms.length,
    p50: ms[Math.floor(ms.length * 0.5)],
    p95: ms[Math.floor(ms.length * 0.95)],
    p99: ms[Math.floor(ms.length * 0.99)],
    max: ms.at(-1),
    over33: ms.filter((n) => n > 1000 / 30).length,
    peakProjectiles: peak,
    memoryBytes: w.memory.buffer.byteLength,
  });
}
console.log(JSON.stringify({ runtime: process.version, rows }, null, 2));
