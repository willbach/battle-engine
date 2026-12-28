// Run after bundle:engine. Override troop counts only in this browser context.
import { chromium } from "playwright";
import { preview } from "vite";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import assert from "node:assert/strict";
const out = resolve(process.argv[2] || "test-results/agincourt-camera");
await mkdir(out, { recursive: true });
const server = await preview({ preview: { host: "127.0.0.1", port: 5198 } });
let browser;
try {
  browser = await chromium.launch({
    channel: process.env.BATTLE_CHANNEL || "chrome",
  });
  const page = await browser.newPage({
    viewport: { width: 1250, height: 1000 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (/Shader Error|INVALID_OPERATION|WebGL: CONTEXT_LOST/.test(m.text()))
      errors.push(m.text());
  });
  await page.route("**/agincourt.json", async (route) => {
    const data = await (await route.fetch()).json();
    for (const group of data.groups)
      if (!group.side) group.size = group.kind === 2 ? 75 : 51;
    await route.fulfill({ json: data });
  });
  await page.goto(server.resolvedUrls.local[0] + "engine/agincourt.html");
  await page.getByText("England · 10,500").waitFor();
  await page.getByText("France · 14,500").waitFor();
  await page.locator("#watch").click();
  await page.waitForTimeout(1200);
  assert.equal(
    await page.locator("#follow").getAttribute("aria-pressed"),
    "true",
  );
  await page.screenshot({ path: join(out, "cavalry.png") });
  // The portable renderer draws on new snapshots. Count visible state changes,
  // not all requestAnimationFrame callbacks.
  const rows = await page.evaluate(
    () =>
      new Promise((done) => {
        const start = performance.now(),
          rows = [];
        let previous = "";
        const report = document.querySelector("#report");
        function read(time) {
          const text = report.textContent;
          if (text !== previous) {
            const [, tick, skips] = text
              .replaceAll(",", "")
              .match(/(\d+) ticks · (\d+) skipped/);
            rows.push({ time, tick: +tick, skips: +skips });
            previous = text;
          }
          if (time - start < 17000) requestAnimationFrame(read);
          else done(rows);
        }
        requestAnimationFrame(read);
      }),
  );
  const last = rows.at(-1),
    first = rows[0],
    seconds = (last.time - first.time) / 1000;
  const gaps = rows
    .slice(1)
    .map((r, i) => r.time - rows[i].time)
    .sort((a, b) => a - b);
  const result = {
    ticksPerSecond: (last.tick - first.tick) / seconds,
    changesPerSecond: gaps.length / seconds,
    skips: last.skips - first.skips,
    median: gaps[Math.floor(gaps.length * 0.5)],
    p95: gaps[Math.floor(gaps.length * 0.95)],
    errors,
  };
  await page.screenshot({ path: join(out, "combat.png") });
  await writeFile(join(out, "sample.json"), JSON.stringify({ result, rows }));
  console.log(result);
  assert.deepEqual(errors, []);
  assert.ok(last.tick > first.tick && gaps.length > 1);
  assert.equal(result.skips, 0);
} finally {
  await browser?.close();
  await server.close();
}
