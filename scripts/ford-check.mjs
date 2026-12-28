import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 5197 } });
const url = server.resolvedUrls.local[0] + "engine/";
const browser = await chromium.launch({
  channel: process.env.BATTLE_CHANNEL || "chrome",
});
try {
  const p = await browser.newPage({ viewport: { width: 1360, height: 840 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(15000);
  await p.goto(url + "landscape.html?region=1&view=ford&depth=4");
  await p.waitForFunction(() => !!window.study);
  assert.equal(await p.locator("#surface").inputValue(), "v");
  if (process.argv[2]) await p.screenshot({ path: process.argv[2] });
  await p.getByLabel("Crossing depth").selectOption("4.5");
  await p.waitForURL(/depth=4\.5/);
  await p.waitForFunction(() => !!window.study);
  assert.equal(await p.locator('#surface option[value="v"]').count(), 0);
  assert.equal(await p.locator('#surface option[value="b"]').count(), 1);
  await p.goto(url + "agincourt.html?region=1&depth=4");
  await p.waitForSelector("#watch:enabled");
  assert.equal(await p.getByLabel("Crossing depth").inputValue(), "4");
  assert.match(await p.locator("#legend").textContent(), /Cavalry run at 75%/);
  await p.locator("#watch").click();
  await p.waitForFunction(
    () => parseFloat(document.querySelector("#clock").textContent) > 1,
  );
  assert.deepEqual(errors, []);
  console.log("Ford, flooding, bridge and running battle passed");
} finally {
  await browser.close();
  server.httpServer.close();
}
