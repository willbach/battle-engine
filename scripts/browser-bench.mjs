import { chromium } from "@playwright/test";
import { preview } from "vite";
import assert from "node:assert/strict";
import os from "node:os";

const server = await preview({ preview: { host: "127.0.0.1", port: 4197 } });
let browser;
try {
  browser = await chromium.launch({
    channel: process.env.BATTLE_CHANNEL || "chrome",
    args: ["--enable-unsafe-webgpu"],
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  const size = Number(process.env.BATTLE_SIZE || 10000);
  await page.goto(server.resolvedUrls.local[0] + "?size=" + size);
  await page.locator("#loading").waitFor({ state: "hidden", timeout: 45000 });
  await page.click("#setup-toggle");
  for (const side of [0, 1])
    await page.selectOption('[data-preset="' + side + '"]', "infantry");
  await page.click("#setup-close");
  await page.click("#compact-view");
  await page.click("#auto-battle");
  await page.waitForFunction(() => window.battleDiagnostics().meta[0] === 1);
  const stats = await page.evaluate(async () => {
    const first = window.battleDiagnostics(),
      start = performance.now(),
      frames = [];
    let last = start;
    await new Promise((resolve) => {
      function sample(now) {
        if (now > last) frames.push(now - last);
        last = now;
        if (now - start >= 30000) resolve();
        else requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
    });
    const final = window.battleDiagnostics();
    frames.sort((a, b) => a - b);
    return {
      backend: final.backend,
      slots: final.soldiers,
      initial: first.meta[3] + first.meta[4],
      remaining: final.meta[3] + final.meta[4],
      elapsedMs: last - start,
      ticks: final.tick - first.tick,
      skipped: final.dropped - first.dropped,
      frames: frames.length,
      p95FrameMs: frames[Math.floor(frames.length * 0.95)],
    };
  });
  console.log(
    JSON.stringify(
      { browser: browser.version(), cpu: os.cpus()[0].model, ...stats, errors },
      null,
      2,
    ),
  );
  assert.deepEqual(errors, []);
  assert.equal(stats.slots, size);
  assert.equal(stats.initial, size);
  assert(
    stats.ticks > 0 && stats.frames > 0 && stats.remaining < stats.initial,
  );
} finally {
  await browser?.close();
  server.httpServer.close();
}
