import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = process.env.TERRAIN_URL
  ? null
  : await preview({ preview: { host: "127.0.0.1", port: 5197 } });
const url = process.env.TERRAIN_URL || server.resolvedUrls.local[0] + "engine/";
const browser = await chromium.launch({
  channel: process.env.BATTLE_CHANNEL || "chrome",
});
try {
  const page = await browser.newPage({
    viewport: { width: 1170, height: 850 },
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400) errors.push(response.url());
  });
  await page.goto(url + "assault.html");
  await page.waitForSelector("#launch:enabled");
  await page.selectOption("#speed", "6");
  await page.waitForSelector("#siege3d:visible");
  await page.click("#viewMode");
  assert.ok(await page.isHidden("#siege3d"));
  await page.click("#viewMode");
  await page.waitForSelector("#siege3d:visible");
  await page.click("#follow");
  await page.click("#overview");
  const cases = [
    ["1", "#stats", "strength · 65"],
    ["2", "#message", "parapet"],
    ["5", "#stats", "Tunnel progress · 1"],
    ["7", "#stats", "Fire intensity · 100%"],
    ["10", "#message", "The wall fell"],
    ["11", "#message", "entered the court"],
    ["12", "#message", "inner court"],
  ];
  for (const [method, selector, message] of cases) {
    await page.selectOption("#method", method);
    await page.click("#launch");
    if (method === "11") {
      await page.click("#respond");
      await page.click("#down");
    }
    await page.waitForFunction(
      ([selector, message]) =>
        document.querySelector(selector)?.textContent.includes(message),
      [selector, message],
      { timeout: 90000 },
    );
    console.log(method, await page.innerText(selector));
  }
  await page.setViewportSize({ width: 390, height: 820 });
  await page.selectOption("#method", "1");
  await page.selectOption("#height", "12");
  assert.ok(await page.isDisabled("#launch"));
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.click('a[href="./siege.html"]');
  await page.waitForSelector("#fire:enabled");
  await page.selectOption("#weapon", "firepot");
  await page.click("#fire");
  await page.waitForSelector("#advance:enabled", { timeout: 90000 });
  assert.deepEqual(errors, []);
  console.log("Mobile layout and incendiary breach passed.");
} finally {
  await browser.close();
  server?.httpServer.close();
}
