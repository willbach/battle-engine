import { readFile, writeFile, mkdir } from "node:fs/promises";
import { performance } from "node:perf_hooks";
const output = "docs/seven-updates-2026-09-15";
await mkdir(output, { recursive: true });
const rows = [];
for (const size of [2000, 4000, 10000]) {
  const bytes = await readFile(
      `apps/web/public/battle${size === 2000 ? "" : `-${size}`}.wasm`,
    ),
    formations = size / 100,
    U = size * 8,
    M = U + formations * 40 + (8192 * size) / 2000;
  for (const [name, kind] of [
    ["infantry", 0],
    ["crossbows", 10],
    ["bows", 2],
  ]) {
    const w = (await WebAssembly.instantiate(bytes)).instance.exports;
    if (w.snapshot_len() !== M + 20 || w.protocol_version() !== 8)
      throw Error("Layout mismatch");
    for (let id = 0; id < formations; id++)
      if (!w.configure(id, kind)) throw Error("Configuration rejected");
    const state = () => {
      const ptr = w.snapshot();
      return new Float32Array(w.memory.buffer, ptr, w.snapshot_len());
    };
    w.begin(1);
    w.automate_player(1);
    const times = [];
    let peak = 0,
      s = state();
    for (let t = 0; t < 1800 && s[M] !== 2; t++) {
      const start = performance.now();
      w.step();
      s = state();
      times.push(performance.now() - start);
      peak = Math.max(peak, s[M + 2]);
      if (!s.every(Number.isFinite)) throw Error("Invalid state");
    }
    times.sort((a, b) => a - b);
    const row = {
      size,
      name,
      samples: times.length,
      p50: times[Math.floor(times.length * 0.5)],
      p95: times[Math.floor(times.length * 0.95)],
      p99: times[Math.floor(times.length * 0.99)],
      over33: times.filter((t) => t > 1000 / 30).length,
      survivors: s[M + 3] + s[M + 4],
      peakProjectiles: peak,
      memory: w.memory.buffer.byteLength,
    };
    rows.push(row);
    console.log(JSON.stringify(row));
    await writeFile(
      `${output}/wasm-capacity.json`,
      JSON.stringify(rows, null, 2),
    );
  }
}
