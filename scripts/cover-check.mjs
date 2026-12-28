import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";

// Verify the bundled worker accepts tall grass and both renderers report the
// same deployment for each army. Run after building the portable engine.
const server = await preview({ preview: { host: "127.0.0.1", port: 5196 } });
let browser;
try {
  browser = await chromium.launch({
    channel: process.env.BATTLE_CHANNEL || "chrome",
  });
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  let expected;
  for (const mode of ["", "&flat"]) {
    await page.goto(
      server.resolvedUrls.local[0] + "engine/agincourt.html?region=8" + mode,
    );
    await page.waitForFunction(
      () => document.querySelector("#info").textContent.includes("Hidden"),
      null,
      { timeout: 10000 },
    );
    assert.equal(await page.locator("#home").isVisible(), !mode);
    const counts = [];
    for (const side of ["0", "1"]) {
      await page.selectOption("#side", side);
      const status = await page.locator("#info").innerText();
      const match = /Hidden (\d+)\/(\d+)/.exec(status);
      assert.ok(match && +match[1] > 0 && +match[1] < +match[2], status);
      counts.push(match[0]);
    }
    if (expected) assert.deepEqual(counts, expected);
    expected = counts;
    await page.selectOption("#side", "0");
    const statusIncludes = (text) =>
      page.waitForFunction(
        (t) => document.querySelector("#info").textContent.includes(t),
        text,
        { timeout: 20000 },
      );
    await page.click("#ambush");
    await statusIncludes("Holding fire");
    await page.click("#ambush");
    await page.waitForFunction(
      () =>
        !document.querySelector("#info").textContent.includes("Holding fire"),
    );
    await page.click("#ambush");
    await statusIncludes("Holding fire");
    await page.click("#play");
    await statusIncludes("Ambush ready");
    console.log(await page.locator("#info").innerText());
    await page.waitForFunction(
      () => parseInt(document.querySelector("#clock").textContent) >= 1,
      null,
      { timeout: 15000 },
    );
    if (mode === "&flat") {
      await page.getByRole("button", { name: "Attack", exact: true }).click();
      const canvas = page.locator("canvas").first();
      const box = await canvas.boundingBox();
      await canvas.click({
        position: { x: box.width * 0.2, y: box.height * 0.52 },
      });
      try {
        await statusIncludes("Ambush cooldown");
      } finally {
        console.log(
          await page.locator("#message").innerText(),
          await page.locator("#info").innerText(),
        );
      }
    }
    console.log(mode ? "2D" : "3D", counts);
  }
  await page.goto(
    server.resolvedUrls.local[0] + "engine/agincourt.html?region=8&flat",
  );
  await page.click("#watch");
  for (const side of ["0", "1"]) {
    await page.selectOption("#side", side);
    await page.waitForFunction(
      () =>
        /Moving to cover [1-9]|Waiting [1-9]/.test(
          document.querySelector("#info").textContent,
        ),
      null,
      { timeout: 15000 },
    );
    console.log("Observer", side, await page.locator("#info").innerText());
  }
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server.httpServer.close();
}
