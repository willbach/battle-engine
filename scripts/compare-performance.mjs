import { readFile, writeFile } from "node:fs/promises";
import { performance } from "node:perf_hooks";
const baseline = process.argv[2];
if (!baseline)
  throw Error("Pass the directory containing the previous WASM files");
const rows = [];
for (const [size, weather, kind] of [
  [2000, 0, 0],
  [2000, 0, 10],
  [10000, 3, -1],
]) {
  const name = `battle${size === 2000 ? "" : `-${size}`}.wasm`;
  const worlds = await Promise.all(
    [baseline, "apps/web/public"].map(
      async (dir) =>
        (await WebAssembly.instantiate(await readFile(`${dir}/${name}`)))
          .instance.exports,
    ),
  );
  const roster = [0, 6, 7, 8, 9, 0, 6, 7, 2, 3];
  const times = [[], []];
  for (const w of worlds) {
    for (let id = 0; id < size / 100; id++)
      w.configure(id, kind < 0 ? roster[id % 10] : kind);
    w.set_weather(weather, weather, weather, weather, 1);
    w.begin(1);
    w.automate_player(1);
  }
  let tick = 0;
  for (; tick < 1200; tick++) {
    const states = [];
    for (let n = 0; n < 2; n++) {
      const w = worlds[n];
      const start = performance.now();
      w.step();
      times[n].push(performance.now() - start);
      const p = w.snapshot();
      states.push(new Uint8Array(w.memory.buffer, p, w.snapshot_len() * 4));
    }
    if (!Buffer.from(states[0]).equals(Buffer.from(states[1])))
      throw Error(
        `Battle state differs: size ${size}, kind ${kind}, tick ${tick + 1}`,
      );
  }
  const stats = times.map((ms) => {
    ms.sort((a, b) => a - b);
    return {
      p50: ms[Math.floor(ms.length * 0.5)],
      p95: ms[Math.floor(ms.length * 0.95)],
      mean: ms.reduce((a, b) => a + b, 0) / ms.length,
    };
  });
  const row = {
    size,
    weather,
    kind,
    ticks: tick,
    identical: true,
    before: stats[0],
    after: stats[1],
  };
  rows.push(row);
  console.log(JSON.stringify(row));
}
await writeFile(
  "docs/performance-4x-2026-09-15/comparison.json",
  JSON.stringify(rows, null, 2),
);
