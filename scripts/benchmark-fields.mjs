import { chromium } from "playwright";
import { preview } from "vite";
import { writeFile } from "node:fs/promises";
const server = await preview({ preview: { host: "127.0.0.1", port: 5197 } });
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  const root = server.resolvedUrls.local[0] + "engine/";
  await page.goto(root + "specs/index.json");
  const results = await page.evaluate(async (root) => {
    const { compileField } = await import(root + "compile-field.mjs");
    const get = async (path) => {
      const r = await fetch(root + "specs/" + path);
      if (!r.ok) throw Error(path);
      return r;
    };
    const list = await (await get("index.json")).json(),
      results = [];
    for (const id of Object.keys(list)) {
      const spec = await (await get(id + ".json")).json();
      const tile = await (await get(spec.tile + ".bin")).arrayBuffer();
      const samples = [];
      for (let i = 0; i < 12; i++) {
        const start = performance.now();
        const data = await compileField(spec, tile);
        const elapsed = performance.now() - start;
        if (
          data.geography.battle !== id ||
          data.ground.length !== 321 ||
          data.heights.length !== 6561
        )
          throw Error(id);
        if (i) samples.push(elapsed);
      }
      results.push([
        id,
        spec.domain,
        spec.tile,
        spec.monthEstimated,
        spec.templates.architecture || "",
        spec.templates.vegetation || "",
        spec.templates.fortification || "",
        samples.sort((a, b) => a - b)[5].toFixed(2),
      ]);
    }
    return results;
  }, root);
  const times = results.map((r) => +r.at(-1)).sort((a, b) => a - b);
  console.log({
    maps: times.length,
    median: (times[127] + times[128]) / 2,
    p95: times[Math.ceil(times.length * 0.95) - 1],
    max: times.at(-1),
  });
  if (process.argv[2])
    await writeFile(
      process.argv[2],
      "battle,domain,tile,estimated_month,architecture,vegetation,fortification,chrome_median_ms\n" +
        results.map((r) => r.join(",")).join("\n") +
        "\n",
    );
} finally {
  await browser.close();
  server.httpServer.close();
}
