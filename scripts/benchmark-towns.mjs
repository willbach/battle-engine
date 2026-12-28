import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 5197 } });
const root = server.resolvedUrls.local[0] + "engine/";
const errors = [];
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  await p.addInitScript(() => {
    window.calls = 0;
    window.tris = 0;
    for (let name of [
      "drawElements",
      "drawElementsInstanced",
      "drawArrays",
      "drawArraysInstanced",
    ]) {
      const proto = WebGL2RenderingContext.prototype,
        original = proto[name];
      proto[name] = function (...args) {
        calls++;
        tris +=
          (args[name.includes("Arrays") ? 2 : 1] *
            (name.endsWith("Instanced") ? args.at(-1) : 1)) /
          3;
        return original.apply(this, args);
      };
    }
  });
  for (const [id, m] of [
    ["landau", "default"],
    ["hyw-140", "default"],
    ["hyw-202", "default"],
    ["ulm", "study"],
  ]) {
    await p.goto(root + "landscape.html?field=" + id + "&variant=" + m);
    await p.waitForSelector("#plan", { timeout: 8000 });
    await p.keyboard.press("h");
    await p.waitForTimeout(1700);
    let vals = await p.evaluate(
      async ([id, m]) => {
        const { compileField } = await import("./compile-field.mjs"),
          s = await (await fetch("./specs/" + id + ".json")).json(),
          tile = await (
            await fetch("./specs/" + s.tile + ".bin")
          ).arrayBuffer();
        let times = [],
          n;
        for (let i = 0; i < 19; i++) {
          const start = performance.now(),
            data = await compileField(s, tile, true, m);
          times.push(performance.now() - start);
          n = data.urban.structures.filter(
            (s) => s.kind === "townhouse",
          ).length;
        }
        let frames = [],
          last = performance.now();
        for (let i = 0; i < 65; i++) {
          window.calls = window.tris = 0;
          window.dispatchEvent(new Event("resize"));
          await new Promise(requestAnimationFrame);
          const now = performance.now();
          if (i > 4) frames.push(now - last);
          last = now;
        }
        return {
          n,
          ms: times.sort((a, b) => a - b)[9],
          calls,
          tris,
          mean: frames.reduce((a, b) => a + b) / 60,
          p95: frames.sort((a, b) => a - b)[56],
        };
      },
      [id, m],
    );
    console.log(id, JSON.stringify(vals));
    assert.ok(vals.calls > 0 && vals.n > 0);
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
  await server.close();
}
