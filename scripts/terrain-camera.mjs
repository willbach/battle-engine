// Run after bundle:engine. This test never loads the battle renderer or a worker.
import { chromium } from "playwright";
import { preview } from "vite";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import assert from "node:assert/strict";
import { surfaces, regions } from "../packages/browser/terrain.js";

const dir = process.argv[2] ?? "reports/terrain";
await mkdir(dir, { recursive: true });
const server = await preview({ preview: { host: "127.0.0.1", port: 5197 } });
let browser;
try {
  browser = await chromium.launch({
    channel: process.env.BATTLE_CHANNEL || "chrome",
  });
  const viewport = { width: 1440, height: 900 };
  const p = await browser.newPage({ viewport });
  const errors = [],
    seen = new Set(),
    results = [];
  p.on("worker", () => errors.push("Unexpected worker"));
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("request", (r) => {
    if (/(view3d\.js|worker\.js|\.wasm)/.test(r.url())) errors.push(r.url());
  });
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.status() + " " + r.url());
  });
  p.on("console", (m) => {
    if (/Shader Error|INVALID_OPERATION|CONTEXT_LOST/.test(m.text()))
      errors.push(m.text());
  });
  const names = [...regions, "Agincourt"];
  for (const [id, name] of names.entries()) {
    await p.goto(
      server.resolvedUrls.local[0] + "engine/landscape.html?region=" + id,
    );
    await p.waitForFunction(() => window.study, null, { timeout: 10000 });
    const codes = await p
      .locator("#surface option")
      .evaluateAll((nodes) => nodes.map((n) => n.value).filter(Boolean));
    for (const code of codes) {
      if (seen.has(code)) continue;
      await p.selectOption("#surface", code);
      assert.ok(
        await p.evaluate(() =>
          [...study.camera.position, ...study.controls.target].every(
            Number.isFinite,
          ),
        ),
      );
      seen.add(code);
      await p.keyboard.press("h");
      await p.screenshot({
        path: join(dir, "surface-" + code + ".jpg"),
        quality: 92,
      });
      await p.keyboard.press("h");
    }
    await p.keyboard.press("h");
    for (const mode of ["map", "near", "hill"]) {
      await p.evaluate((m) => study.view(m), mode);
      await p.screenshot({ path: join(dir, mode + id + ".jpg"), quality: 94 });
    }
    const stats = await p.evaluate(async () => {
      const { camera, controls, renderer } = study;
      const times = [];
      renderer.info.autoReset = false;
      for (let i = 0; i < 140; i++) {
        const now = await new Promise(requestAnimationFrame);
        if (i >= 18) times.push(now);
        renderer.info.reset();
        camera.position.x += 0.016;
        controls.update();
      }
      const frame = times
        .slice(1)
        .map((t, i) => t - times[i])
        .sort((a, b) => a - b);
      return {
        fps: Math.round(
          ((times.length - 1) * 1000) / (times.at(-1) - times[0]),
        ),
        p95ms: +frame[Math.floor(0.95 * frame.length)].toFixed(2),
        triangles: renderer.info.render.triangles,
        calls: renderer.info.render.calls,
      };
    });
    assert.ok(stats.triangles > 0);
    assert.deepEqual(errors, []);
    results.push({ name, codes, ...stats });
    console.log(name, stats);
  }
  assert.deepEqual([...seen].sort(), Object.keys(surfaces).sort());
  await writeFile(
    join(dir, "terrain.json"),
    JSON.stringify(
      {
        viewport,
        seed: "Alder",
        soldiers: 0,
        measure: "121 frame intervals while panning after 18 warmup frames",
        results,
      },
      null,
      2,
    ),
  );
} finally {
  await browser?.close();
  server.httpServer.close();
}
