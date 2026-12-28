// Run against the built terrain viewer. No battle worker is required.
import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = process.env.TERRAIN_URL
  ? null
  : await preview({ preview: { host: "127.0.0.1", port: 5196 } });
let browser;
try {
  browser = await chromium.launch({
    channel: process.env.BATTLE_CHANNEL || "chrome",
  });
  const p = await browser.newPage({ viewport: { width: 1250, height: 840 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("worker", () => errors.push("unexpected battle worker"));
  const key = p.keyboard;
  const state = () =>
    p.evaluate(() => {
      const { camera, controls } = window.study;
      const eye = camera.position,
        center = controls.target;
      return {
        x: center.x,
        z: center.z,
        y: center.y,
        eye: eye.toArray(),
        radius: eye.distanceTo(center),
        pitch: eye.y - center.y,
      };
    });
  const hold = async (code, ms) => {
    await key.down(code);
    await p.waitForTimeout(ms);
    await key.up(code);
    return state();
  };
  await p.goto(
    (process.env.TERRAIN_URL ?? server.resolvedUrls.local[0] + "engine/") +
      "landscape.html?region=2",
  );
  await p.waitForFunction(() => window.study);
  await p.evaluate(async () => {
    const { generate, heightAt } = await import("./terrain.js");
    const data = generate("Alder", 2);
    const { camera, controls } = study;
    window.metrics = {
      samples: 0,
      min: Infinity,
      highest: -Infinity,
      errors: 0,
    };
    controls.addEventListener("change", () => {
      const a = camera.position,
        t = controls.target;
      metrics.samples++;
      metrics.highest = Math.max(metrics.highest, t.y);
      if (
        Math.abs(t.x) > 160.001 ||
        Math.abs(t.z) > 160.001 ||
        t.y < heightAt(data, t.x, t.z) - 0.001
      )
        metrics.errors++;
      if (Math.max(Math.abs(a.x), Math.abs(a.z)) < 160)
        metrics.min = Math.min(metrics.min, a.y - heightAt(data, a.x, a.z));
    });
  });
  const start = await state();
  await key.press("1");
  const low = await state();
  assert.ok(low.radius < start.radius);
  await key.press("3");
  assert.ok((await state()).radius > 300);
  await key.press("Home");
  assert.ok(Math.abs((await state()).radius - start.radius) < 0.01);
  await p.evaluate(() => {
    study.controls.target.set(72, 3, 15);
    study.camera.position.set(72, 5, 27);
    study.controls.update();
  });
  await key.down("Shift");
  const edge = await hold("d", 4800);
  await key.up("Shift");
  assert.ok(edge.x > 150 && edge.y > 25, JSON.stringify(edge));
  await hold("f", 240);
  const rotated = await hold("q", 400);
  const left = await hold("ArrowLeft", 260);
  const dx = left.x - rotated.x,
    dz = left.z - rotated.z,
    vx = rotated.eye[0] - rotated.x,
    vz = rotated.eye[2] - rotated.z;
  assert.ok(dx < 0 && dz > 0, "Left follows the rotated camera");
  assert.ok(
    Math.abs(dx * vx + dz * vz) < 0.001,
    "Strafe is perpendicular to view",
  );
  const near = await hold("z", 280);
  const far = await hold("-", 300);
  assert.ok(far.radius > near.radius);
  assert.ok((await hold("r", 290)).pitch > far.pitch);
  await key.press("2");
  await p.mouse.move(650, 380);
  await p.mouse.down({ button: "right" });
  await p.mouse.move(40, 70, { steps: 10 });
  await p.mouse.move(1200, 680, { steps: 12 });
  await p.mouse.up({ button: "right" });
  await p.mouse.wheel(0, -1100);
  await p.waitForTimeout(100);
  await key.press("?");
  assert.ok(await p.locator("#keys").isVisible());
  const before = await state();
  await hold("w", 100);
  assert.deepEqual(await state(), before);
  await key.press("Escape");
  await key.press("h");
  assert.ok(!(await p.locator("nav").isVisible()));
  await key.press("h");
  assert.ok(await p.locator("nav").isVisible());
  await p.locator("#surface").focus();
  const menu = await state();
  await key.press("w");
  assert.deepEqual(await state(), menu);
  await p.locator("canvas").first().focus();
  await key.down("w");
  await p.evaluate(() => window.dispatchEvent(new Event("blur")));
  const stopped = await state();
  await p.waitForTimeout(120);
  await key.up("w");
  assert.deepEqual(await state(), stopped);
  const report = await p.evaluate(() => metrics);
  console.log({ report, errors });
  assert.ok(report.min > 1.3 && report.highest > 25 && report.samples > 60);
  assert.equal(report.errors, 0);
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server?.httpServer.close();
}
