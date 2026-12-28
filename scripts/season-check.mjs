import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const root = process.env.TERRAIN_URL || "http://127.0.0.1:5199/";
const browser = await chromium.launch({
  channel: process.env.BATTLE_CHANNEL || "chrome",
});
const dir = process.argv[2] || "reports/seasons";
await mkdir(dir, { recursive: true });
try {
  const p = await browser.newPage({ viewport: { width: 1380, height: 840 } });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message.slice(0, 320));
  });
  p.on("console", (m) => {
    if (m.type() === "error") {
      errors.push(m.text());
      console.error(m.text().slice(0, 600));
    }
  });
  const ready = () =>
    p.waitForFunction(() => !!window.study, null, { timeout: 18000 });
  for (const region of [8, 0]) {
    for (const month of [1, 7, 10]) {
      await p.goto(
        root +
          "landscape.html?region=" +
          region +
          "&forest=deciduous&latitude=50&month=" +
          month,
      );
      await ready();
      console.log(region, month, await p.locator("#season").textContent());
      await p.screenshot({ path: dir + "/" + region + "-" + month + ".jpg" });
      await p.locator("#season").click();
      console.log(await p.locator("#growing-season output").textContent());
      await p.locator('#growing-season input[name="latitude"]').fill("-50");
      await p.locator("#growing-season button[type=submit]").click();
      await p.waitForURL(/latitude=-50/);
      await ready();
      assert.match(await p.locator("#season").textContent(), /S$/);
    }
  }
  await p.goto(root + "agincourt.html");
  await p.waitForFunction(() =>
    document.querySelector("#season").textContent.includes("Oct"),
  );
  await p.waitForSelector("#play:enabled", { timeout: 12000 });
  await p.locator("#season").click();
  await p
    .locator('#growing-season select[name="forest"]')
    .selectOption("sparse");
  await p.locator('#growing-season select[name="month"]').selectOption("1");
  await p.locator('#growing-season button[type="submit"]').click();
  await p.waitForURL(/forest=sparse/);
  await p.waitForSelector("#play:enabled", { timeout: 12000 });
  assert.match(await p.locator("#legend").textContent(), /Grove · No cover/);
  await p.locator("#watch").click();
  await p.waitForFunction(
    () => parseFloat(document.querySelector("#clock").textContent) > 0,
    null,
    { timeout: 12000 },
  );
  console.log("Agincourt loaded", await p.locator("#season").textContent());
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
