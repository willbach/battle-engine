import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const root = process.env.TERRAIN_URL;
const server = root
  ? null
  : await preview({ preview: { host: "127.0.0.1", port: 5197 } });
const url = root || server.resolvedUrls.local[0] + "engine/";
const dir = process.argv[2] || "reports/relief";
await mkdir(dir, { recursive: true });
let browser;
try {
  const reports = await (await fetch(url + "landscapes.json")).json();
  const sites = await (await fetch(url + "sites.json")).json();
  assert.ok(sites.length);
  assert.equal(new Set(sites.map((s) => s.id)).size, sites.length);
  for (const { id, name, date } of sites) {
    const { heights, geography: g } = await (
      await fetch(url + "relief/" + id + ".json")
    ).json();
    assert.ok(name && date && g.battle === id, id);
    assert.ok(heights.length === 6561 && heights.every(Number.isFinite), id);
    assert.ok(g.widthM === 1200 && g.minM <= g.maxM, id);
  }
  console.log(sites.length, "grids");
  browser = await chromium.launch({
    channel: process.env.BATTLE_CHANNEL || "chrome",
  });
  const p = await browser.newPage({ viewport: { width: 1280, height: 840 } });
  const errors = [];
  function fail(e) {
    console.error(String(e).slice(0, 512));
    errors.push(e);
  }
  p.on("pageerror", fail);
  p.on("console", (m) => {
    if (m.type() === "error") fail(m.text());
  });
  p.on("worker", () => fail("unexpected worker"));
  const ready = () =>
    p.waitForFunction(() => !!window.study, null, { timeout: 8000 });
  for (const [i, id] of [
    "schellenberg",
    "blenheim",
    "hyw-21",
    "hyw-41",
    "culloden",
    "grocka",
    "harfleur",
    "trarbach",
    "pfuenz",
    "poltava",
  ].entries()) {
    await p.goto(url + "landscape.html?relief=" + id);
    await ready();
    assert.equal(
      await p.locator("select optgroup option").count(),
      sites.length,
    );
    assert.equal(
      await p.locator("#site h1").textContent(),
      sites.find((s) => s.id === id).name,
    );
    await p.mouse.move(640 + i, 420);
    const reading = await p.locator("#site output").textContent();
    assert.match(reading, / m$/);
    console.log(id, reading);
    for (const [view, key] of [
      ["hill", "2"],
      ["map", "3"],
      ["near", "1"],
    ]) {
      await p.keyboard.press(key);
      assert.equal(
        await p.locator("#" + view).getAttribute("aria-pressed"),
        "true",
      );
      await p.screenshot({ path: dir + "/" + view + i + ".jpg", quality: 90 });
    }
    if (reports[id]) {
      const history = p.locator("#history");
      assert.ok(await history.isVisible());
      assert.equal(
        await history.locator("li").count(),
        reports[id].items.length,
      );
      await p.keyboard.press("3");
      const details = history.locator("details");
      if (!(await details.evaluate((d) => d.open)))
        await history.locator("summary").click();
      const modern = history.locator("input").last();
      assert.equal(await modern.isChecked(), false);
      if (await modern.isVisible()) {
        const before = await p.locator("canvas").screenshot();
        await modern.check();
        assert.ok(!before.equals(await p.locator("canvas").screenshot()), id);
      }
      await p.screenshot({ path: dir + "/evidence" + i + ".jpg", quality: 90 });
      if (await modern.isVisible()) await modern.uncheck();
      await history.locator("summary").click();
    }
    await p.locator("#lines").click({ timeout: 2000 });
    assert.equal(
      await p.locator("#lines").getAttribute("aria-pressed"),
      "false",
    );
    await p.keyboard.press("h");
    assert.ok(await p.locator("#site").isHidden());
  }
  await p.keyboard.press("h");
  const select = p.locator('select[aria-label="Region"]');
  await select.selectOption("trarbach");
  await p.waitForURL(/relief=trarbach/);
  await ready();
  assert.equal(await select.inputValue(), "trarbach");
  await select.selectOption({ index: 2 });
  await p.waitForURL(/region=2/);
  await ready();
  assert.ok(await p.locator("#site").isHidden());
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  await server?.httpServer.close();
}
