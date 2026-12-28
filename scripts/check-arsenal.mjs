import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: process.env.BATTLE_CHANNEL || "chrome",
});
try {
  const page = await browser.newPage({ acceptDownloads: true });
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  await page.goto(process.argv[2] || "http://127.0.0.1:4216/weapons.html");
  console.log(await page.locator("#summary").innerText());
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 840 });
    await page.click("#reset");
    assert.equal(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
      true,
    );
    await page.click("#next");
    await page.click("#prev");
    await page.fill("#q", "Nodachi");
    assert.equal(await page.locator("h2").innerText(), "Ōdachi");
    await page.fill("#q", "Maxim Model 1894");
    assert.match(await page.locator("#detail").innerText(), /Projectile/i);
    await page.selectOption("#support", "Generic profile");
    assert.equal(await page.locator("#csv").isDisabled(), true);
    await page.click("#reset");
    await page.selectOption("#family", "Bow");
    await page.fill("#q", "English longbow");
    for (const id of ["csv", "json", "download"]) {
      const waiting = page.waitForEvent("download");
      await page.click("#" + id);
      const file = await waiting;
      const text = await readFile(await file.path(), "utf8");
      if (id === "csv") assert.equal(text.trim().split("\n").length, 2);
      else if (id === "json") assert.equal(JSON.parse(text).weapons.length, 1);
      else assert.equal(JSON.parse(text).weaponId, "english-longbow");
    }
    await page.click("#reset");
    await page.locator("tbody button").first().click();
    assert.equal(
      await page.locator("h2").innerText(),
      await page.locator("tbody button").first().innerText(),
    );
    console.log("Passed", width);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
