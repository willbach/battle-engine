import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
import { preview } from "vite";
const server = process.env.TERRAIN_URL
  ? null
  : await preview({ preview: { host: "127.0.0.1", port: 5197 } });
const url = process.env.TERRAIN_URL || server.resolvedUrls.local[0] + "engine/";
const out = process.argv[2] || "reports/forts";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  channel: process.env.BATTLE_CHANNEL || "chrome",
});
const errors = [];
try {
  const p = await browser.newPage({ viewport: { width: 1360, height: 840 } });
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(String(e).slice(0, 320));
  });
  p.on("console", (m) => {
    if (m.type() === "error") {
      console.log(m.text().slice(0, 250));
      errors.push(m.text());
    }
  });
  for (const [id, q] of Object.entries({
    bridge: "bridge",
    village: "village",
    fort: "village&post=battlement",
    anchor: "village&houses=0",
    redoubt: "village&post=redoubt",
    rail: "village&post=railFence&feet=3.5",
    fieldWall: "village&post=fieldWall",
    boards: "village&post=boardFence",
    map: "",
  })) {
    await p.goto(url + "landscape.html?relief=pfuenz&district=" + q);
    await p.waitForFunction(() => !!window.study, null, { timeout: 13000 });
    await p.screenshot({ path: out + "/" + id + ".jpg", quality: 90 });
    const stats = await p.evaluate(async () => {
      const { draw, renderer, camera } = window.study;
      const samples = [];
      for (let i = 0; i < 42; i++) {
        await new Promise(requestAnimationFrame);
        const now = performance.now();
        camera.position.x += 0.005;
        draw();
        samples.push(now);
      }
      const { calls, triangles } = renderer.info.render;
      return {
        calls,
        triangles,
        fps: Math.round(36000 / (samples[41] - samples[5])),
      };
    });
    console.log(id, stats);
    assert.ok(stats.calls < 35);
    assert.equal(
      await p.locator('select[aria-label="Region"]').inputValue(),
      "pfuenz",
    );
    if (id === "rail") {
      assert.equal(await p.getByLabel("Boundary height").inputValue(), "3.5");
      assert.ok(await p.getByText("Only infantry can cross").isVisible());
      assert.match(await p.locator("#drill").getAttribute("href"), /feet=3.5/);
    }
    if (id === "fort")
      assert.equal(await p.locator("#post").inputValue(), "battlement");
    if (id === "anchor")
      assert.equal(await p.locator("#houses").isChecked(), false);
  }
  for (const post of ["loophole", "railFence&feet=3"]) {
    await p.goto(url + "agincourt.html?district=village&post=" + post);
    if (post.startsWith("rail"))
      await p
        .getByText("Infantry and cavalry can cross")
        .waitFor({ timeout: 8000 });
    await p.waitForSelector("#watch:enabled", { timeout: 10000 });
    await p.locator("#watch").click();
    await p.waitForFunction(
      () => parseFloat(document.querySelector("#clock").textContent) > 1,
      null,
      { timeout: 12000 },
    );
    await p.screenshot({
      path: out + (post === "loophole" ? "/drill.jpg" : "/rail-drill.jpg"),
      quality: 90,
    });
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server?.httpServer.close();
}
