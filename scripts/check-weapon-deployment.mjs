import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: process.env.BATTLE_CHANNEL || "chrome",
});
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  const errors = [];
  p.setDefaultTimeout(7500);
  p.on("pageerror", (e) => errors.push(String(e)));
  await p.goto(process.argv[2] ?? "http://127.0.0.1:5173");
  await p.locator(".unit").first().click();
  await p.selectOption("#unit-type", "2");
  await p.selectOption("#weapon-choice", "english-longbow");
  await p.selectOption("#sidearm-choice", "gladius");
  await p.click("#apply-type");
  await p.waitForFunction(() =>
    document
      .querySelector("#equipment-info")
      .textContent.includes("English longbow"),
  );
  console.log(await p.locator("#equipment-info").innerText());
  await p.click("#sidearm");
  await p.waitForFunction(() =>
    document.querySelector("#equipment-info").textContent.startsWith("Gladius"),
  );
  await p.locator(".unit").nth(1).click();
  await p.locator(".unit").first().click();
  assert.equal(await p.inputValue("#weapon-choice"), "english-longbow");
  await p.click("#setup-toggle");
  await p.selectOption("#gear-body", "gambeson");
  await p.selectOption("#gear-head", "kettle-hat");
  await p.selectOption("#gear-shield", "pavise");
  await p.click("#arm-apply");
  await p.waitForFunction(() =>
    document.querySelector("#equipment-info").textContent.includes("Pavise"),
  );
  await p.selectOption("#arm-unit", "2");
  await p.selectOption("#gear-mount", "full-plate-barding");
  await p.click("#arm-apply");
  await p.selectOption("#arm-unit", "10");
  await p.selectOption("#arm-primary", "halberd");
  await p.click("#arm-apply");
  await p.waitForFunction(() =>
    document.querySelector("#arm-label").textContent.includes("Halberd"),
  );
  await p.click("#setup-close");
  await p.click("#game-tools-toggle");
  await p.click("#save-roster");
  const saved = await p.evaluate(() =>
    JSON.parse(localStorage.getItem("fieldwork-roster")),
  );
  assert.equal(saved[0].weaponId, "english-longbow");
  assert.equal(saved[0].sidearmId, "gladius");
  assert.equal(saved[10].weaponId, "halberd");
  assert.deepEqual(saved[0].defenses, [
    "gambeson",
    "kettle-hat",
    null,
    "pavise",
    null,
  ]);
  assert.equal(saved[2].defenses[4], "full-plate-barding");
  await p.click("#tools-close");
  await p.selectOption("#weapon-choice", "short-bow");
  await p.click("#apply-type");
  await p.waitForFunction(() =>
    document.querySelector("#equipment-info").textContent.includes("Short bow"),
  );
  await p.click("#game-tools-toggle");
  await p.click("#load-roster");
  await p.waitForFunction(() =>
    document
      .querySelector("#equipment-info")
      .textContent.includes("English longbow"),
  );
  await p.click("#tools-close");
  assert.match(await p.locator("#equipment-info").innerText(), /Pavise/);
  await p.click("#start");
  await p.waitForFunction(
    () => document.querySelector("#weapon-choice").disabled,
  );
  assert.deepEqual(errors, []);
  console.log("Deployment, inspection, switching and battle lock passed");
} finally {
  await b.close();
}
