import { chromium } from "playwright";
import assert from "node:assert/strict";
import { preview } from "vite";
const server = process.env.TERRAIN_URL
  ? null
  : await preview({ preview: { host: "127.0.0.1", port: 5197 } });
const url = process.env.TERRAIN_URL || server.resolvedUrls.local[0] + "engine/";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 980, height: 700 } });
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(String(e));
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  for (const id of [
    "agincourt",
    "thermopylae",
    "pfuenz",
    "blenheim",
    "culloden",
    "rain",
    "hyw-43",
    "passaro",
    "landau",
    "hyw-202",
    "hyw-140",
    "ulm",
  ]) {
    await page.goto(url + "landscape.html?field=" + id);
    await page.waitForFunction(
      () => document.title.endsWith("· Reconstruction"),
      null,
      { timeout: 15000 },
    );
    assert.equal(
      await page.getAttribute("html", "data-field-source"),
      "generated",
    );
    if (["landau", "hyw-202", "hyw-140", "ulm"].includes(id)) {
      await page.click("#plan summary");
      assert.match(
        await page.innerText("#plan"),
        id === "ulm" ? /layout withheld/ : /partial reconstruction/,
      );
      assert.match(
        await page.getAttribute("#plan a:first-of-type", "href"),
        /^https:\/\/commons.wikimedia.org/,
      );
    }
    console.log(id, await page.title());
    const result = await page.evaluate(async (id) => {
      const { loadField } = await import("./fields.mjs");
      const { compileField } = await import("./compile-field.mjs");
      const s = await fetch("./specs/" + id + ".json").then((r) => r.json());
      const b = await fetch("./specs/" + s.tile + ".bin").then((r) =>
        r.arrayBuffer(),
      );
      const cached = await loadField(id);
      const times = performance
        .getEntriesByName("load-field:" + id)
        .map((t) => Math.round(t.duration));
      const runs = [];
      for (let i = 0; i < 35; i++) {
        const before = performance.now(),
          g = await compileField(s, b);
        if (i >= 5) runs.push(performance.now() - before);
        if (
          Object.keys(g).some(
            (k) => JSON.stringify(g[k]) !== JSON.stringify(cached[k]),
          )
        )
          throw Error("Different cached result");
      }
      return [
        document.documentElement.dataset.fieldSource,
        runs.sort((a, b) => a - b)[14],
        times,
      ];
    }, id);
    assert.equal(result[0], "cache");
    console.log(
      "Chrome median ms",
      result[1],
      "first worker / cached ms",
      result[2],
    );
  }
  for (const [id, kind] of [
    ["landau", "flood"],
    ["ulm", "study"],
  ]) {
    await page.goto(url + "landscape.html?field=" + id);
    await page.click("#plan-mode");
    await page.waitForSelector("#plan-mode");
    assert.equal(new URL(page.url()).searchParams.get("variant"), kind);
    assert.match(await page.innerText("#site"), /illustrative houses/);
    await page.click("#illustrative");
    await page.waitForSelector("#illustrative[aria-pressed=false]");
    assert.match(await page.innerText("#site"), /\b0 illustrative houses/);
    await page.click("#plan-mode");
    await page.waitForSelector("#plan-mode");
    assert.equal(new URL(page.url()).searchParams.get("variant"), "default");
  }
  await page.goto(url + "landscape.html?field=hyw-202");
  const countHomes = async () =>
    Number(
      (await page.innerText("#site")).match(/(\d+) illustrative houses/)[1],
    );
  await page.waitForSelector("#housing-density");
  const normal = await countHomes();
  for (const density of ["dense", "sparse", "standard"]) {
    await page.selectOption("#housing-density", density);
    await page.waitForSelector("#housing-density");
    const count = await countHomes();
    assert.ok(
      density === "dense"
        ? count > normal
        : density === "sparse"
          ? count > 0 && count < normal
          : count === normal,
    );
  }
  await page.goto(url + "landscape.html?field=rain");
  await page.click("#illustrative");
  await page.waitForSelector("#illustrative[aria-pressed=false]");
  assert.equal(
    await page.evaluate(async () => {
      const { loadField } = await import("./fields.mjs");
      const plain = await loadField("rain", false, false),
        full = await loadField("rain");
      return (
        !plain.urban &&
        !plain.fortifications &&
        full.urban.structures.length > 0 &&
        full.fortifications.length > 0
      );
    }),
    true,
  );
  for (const p of [
    "landscape.html?relief=pfuenz&district=bridge",
    "landscape.html?relief=blenheim",
    "agincourt.html",
  ]) {
    await page.goto(url + p);
    await page.waitForSelector('html[data-field-source="cache"]', {
      state: "attached",
      timeout: 12000,
    });
    await page.waitForTimeout(800);
  }
  assert.deepEqual(errors, []);
  console.log("Passed representative fields, district, relief and play pages");
} finally {
  await browser.close();
  server?.httpServer.close();
}
