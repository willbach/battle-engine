import fs from "node:fs";
import { assaultScene, deploy } from "../packages/browser/siege-scene.js";
const fresh = await WebAssembly.compile(
  fs.readFileSync("apps/web/public/battle-32000.wasm"),
);
const baseline = process.argv[2]
  ? await WebAssembly.compile(fs.readFileSync(process.argv[2]))
  : null;
function formation(side, count, size, x, z) {
  return {
    side,
    kind: 2,
    count,
    columns: 10,
    size,
    ammo: 60,
    layout: [13, x, z, 22, side ? -13 : 13],
  };
}
async function trial(binary, siege) {
  const data = assaultScene();
  const [guard, , foot] = data.groups;
  data.groups = [guard, foot];
  if (siege === 2) foot.layout[2] = -22;
  for (const side of [0, 1]) {
    const sign = side ? -1 : 1;
    data.groups.push(formation(side, 124, 100, 0, sign * 22), {
      ...formation(side, 1, 90, 0, sign * 139),
      layout: [1, 110, sign * 139, 0, 0],
    });
  }
  if (!siege) data.fortifications = [];
  const w = await deploy(binary, data);
  for (const side of [0, 1])
    for (let i = 0; i < 126; i++) {
      w.hold(i + 160 * side);
      w.fire_at_will(i + 160 * side, 1);
    }
  if (
    siege &&
    (!w.wall_order(0, 0, 0) || !w.wall_order(160, 0, siege === 2 ? 2 : 1))
  )
    throw Error("deployment");
  let p = w.snapshot();
  const alive = () =>
    new Float32Array(w.memory.buffer, p + 4 * 256000, 320 * 40)
      .filter((_, i) => i % 40 === 6)
      .reduce((a, b) => a + b, 0);
  if (alive() !== 25000) throw Error(alive());
  return w;
}
const runs = [];
if (baseline) runs.push(["previous", await trial(baseline, false)]);
runs.push(
  ["open", await trial(fresh, false)],
  ["assault", await trial(fresh, true)],
  ["tower", await trial(fresh, 2)],
);
const times = Object.fromEntries(runs.map(([name]) => [name, []]));
for (let block = 0; block < 9; block++) {
  for (const [name, w] of runs) {
    const start = performance.now();
    for (let i = 0; i < 30; i++) w.step();
    if (block > 1) times[name].push((performance.now() - start) / 30);
  }
  runs.push(runs.shift());
}
for (const [name, w] of runs) {
  const v = times[name].sort((a, b) => a - b);
  const p = w.snapshot();
  const shots = new Float32Array(w.memory.buffer, p + 4 * 256000, 320 * 40)
    .filter((_, i) => i % 40 === 13)
    .reduce((a, b) => a + b, 0);
  console.log(
    name,
    "ms per tick",
    v.map((x) => +x.toFixed(2)),
    "median",
    v[3].toFixed(2),
    "shots",
    shots,
  );
}
