// Run after bundle:engine. Override troop counts only in this browser context.
import { chromium } from "playwright";
import { preview } from "vite";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import assert from "node:assert/strict";
const out = resolve(process.argv[2] || "test-results/agincourt-camera");
await mkdir(out, { recursive: true });
const server = await preview({
  build: { outDir: resolve(process.env.BATTLE_DIST || "dist") },
  preview: { host: "127.0.0.1", port: 5198 },
});
let browser;
try {
  browser = await chromium.launch({
    channel: process.env.BATTLE_CHANNEL || "chrome",
  });
  const page = await browser.newPage({
    viewport: { width: 1250, height: 1000 },
  });
  // Count real WebGL draws to the visible battlefield. Coalesce all draws
  // between refresh callbacks. Exclude shadow maps and reflections.
  await page.addInitScript(() => {
    const proto = WebGL2RenderingContext.prototype;
    const bind = proto.bindFramebuffer;
    const targets = new WeakMap();
    proto.bindFramebuffer = function (target, framebuffer) {
      bind.call(this, target, framebuffer);
      if (target !== this.READ_FRAMEBUFFER) targets.set(this, framebuffer);
    };
    window.battleDrawn = false;
    for (const key of [
      "drawElements",
      "drawArrays",
      "drawElementsInstanced",
      "drawArraysInstanced",
    ]) {
      const draw = proto[key];
      proto[key] = function (...args) {
        draw.apply(this, args);
        if (
          !window.battleDrawn &&
          !targets.get(this) &&
          this.canvas === document.querySelector("canvas")
        )
          window.battleDrawn = true;
      };
    }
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
  await page.goto(
    server.resolvedUrls.local[0] +
      (process.env.BATTLE_DIST ? "agincourt.html" : "engine/agincourt.html"),
  );
  await page.getByText("England · 10,500").waitFor();
  await page.getByText("France · 14,500").waitFor();
  const dense = process.env.BATTLE_CAMERA === "dense";
  if (dense)
    await page
      .locator("canvas")
      .first()
      .evaluate((c) => (c.dataset.profile = "1"));
  const fixed = process.env.BATTLE_CAMERA === "fixed";
  // Freeze the opening cavalry viewpoint before the first worker update.
  if (fixed)
    await page.evaluate(() =>
      document
        .querySelector("#watch")
        .addEventListener(
          "click",
          () => document.querySelector("#follow").click(),
          { once: true },
        ),
    );
  await page.locator("#watch").click();
  await page.waitForTimeout(1200);
  assert.equal(
    await page.locator("#follow").getAttribute("aria-pressed"),
    String(!fixed),
  );
  await page.screenshot({ path: join(out, "cavalry.png") });
  if (dense)
    await page.waitForFunction(
      () => {
        const stats = document
          .querySelector("canvas")
          .dataset.stats?.split(",")
          .map(Number);
        return (
          stats &&
          stats[0] >= 605 &&
          stats[3] >= 10 &&
          stats[4] >= 10 &&
          stats[1] < 12 &&
          stats[3] + stats[4] >= 80 &&
          stats[5] >= 20
        );
      },
      null,
      { timeout: 90000 },
    );
  // Record frame submissions separately from the worker's report.
  const { rows, frames, elapsed, scenes, start } = await page.evaluate(
    () =>
      new Promise((done) => {
        const start = performance.now(),
          rows = [],
          frames = [],
          scenes = [];
        const canvas = document.querySelector("canvas");
        window.battleDrawn = false;
        let previous = "";
        const report = document.querySelector("#report");
        function read() {
          const time = performance.now();
          if (window.battleDrawn) {
            frames.push(time);
            if (canvas.dataset.stats)
              scenes.push(canvas.dataset.stats.split(",").map(Number));
          }
          window.battleDrawn = false;
          const text = report.textContent;
          if (text !== previous) {
            const [, tick, skips] = text
              .replaceAll(",", "")
              .match(/(\d+) ticks · (\d+) skipped/);
            rows.push({ time, tick: +tick, skips: +skips });
            previous = text;
          }
          if (time - start < 17000) requestAnimationFrame(read);
          else done({ rows, frames, scenes, start, elapsed: time - start });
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
  const intervals = frames
    .slice(1)
    .map((t, i) => t - frames[i])
    .sort((a, b) => a - b);
  const gpu = await page.evaluate(() => {
    const gl = document.querySelector("canvas").getContext("webgl2");
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    return dbg
      ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)
      : gl.getParameter(gl.RENDERER);
  });
  const fpsBySecond = Array.from(
    { length: Math.floor(elapsed / 1000) },
    (_, i) =>
      frames.filter((time) => Math.floor((time - start) / 1000) === i).length,
  );
  const result = {
    fpsBySecond,
    denseFrames: scenes.filter(
      ([, distance, , a, b, melee]) =>
        distance < 12 && a >= 10 && b >= 10 && a + b >= 80 && melee >= 20,
    ).length,
    totalFrames: frames.length,
    gpu,
    camera: dense ? "dense" : fixed ? "fixed" : "follow",
    renderedFPS: (frames.length * 1000) / elapsed,
    p95FrameMs: intervals[Math.floor(intervals.length * 0.95)],
    // A worker update can land on either side of the display refresh.
    ticks: last.tick - first.tick,
    measuredSeconds: seconds,
    ticksPerSecond: (last.tick - first.tick) / seconds,
    changesPerSecond: gaps.length / seconds,
    skips: last.skips - first.skips,
    median: gaps[Math.floor(gaps.length * 0.5)],
    p95: gaps[Math.floor(gaps.length * 0.95)],
    errors,
  };
  await page.screenshot({ path: join(out, "combat.png") });
  await writeFile(
    join(out, "sample.json"),
    JSON.stringify({ result, rows, frames, elapsed, scenes, start }),
  );
  console.log(result);
  assert.ok(frames.length > 1);
  assert.deepEqual(errors, []);
  assert.ok(last.tick > first.tick && gaps.length > 1);
  assert.equal(result.skips, 0);
  if (dense) {
    assert.ok(
      result.ticks >= Math.floor(seconds * 30),
      "Simulation fell behind the 30 Hz clock",
    );
    assert.ok(
      result.denseFrames >= frames.length * 0.8,
      "Camera lost close combat",
    );
    assert.ok(
      Math.min(...fpsBySecond) >= 30,
      "A one-second interval fell below 30 FPS",
    );
  }
} finally {
  await browser?.close();
  await server.close();
}
