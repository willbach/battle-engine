import { chromium } from "@playwright/test";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { port: 4203, host: "127.0.0.1" } });
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await b.newPage({ viewport: { width: 1240, height: 1100 } });
const errors = [];
p.on("pageerror", (e) => {
  errors.push(e.message);
  console.log(e.message);
});
p.on("console", (m) => {
  if (m.type() === "warning") console.log(m.text().slice(0, 120));
});
p.setDefaultTimeout(12000);
try {
  await p.goto(server.resolvedUrls.local[0] + "engine/agincourt.html");
  await p.waitForFunction(() =>
    document.querySelector("#eng").textContent.includes("7,050"),
  );
  assert(!p.url().includes("flat"));
  await p.screenshot({ path: "/tmp/field3d.png" });
  await p.click("#focus");
  await p.screenshot({ path: "/tmp/close3d.png" });
  await p.click("#home");
  await p.selectOption("#region", "1");
  await p.click("#generate");
  await p.waitForFunction(
    () =>
      document.querySelector("#eng").textContent.includes("7,050") &&
      document.querySelector("header small").textContent.includes("River"),
  );
  await p.screenshot({ path: "/tmp/river3d.png" });
  await p.click("#play");
  await p.waitForTimeout(6000);
  console.log(await p.locator("#report").innerText());
  assert.equal(
    await p
      .locator("#phase")
      .innerText()
      .then((x) => x.toLowerCase()),
    "in battle",
  );
  await p.click("#mode");
  await p.waitForFunction(
    () => document.querySelector("#mode").textContent === "3D map",
  );
  const scenario = await (
    await import("../content/agincourt.json", { with: { type: "json" } })
  ).default;
  scenario.title = "Test field";
  scenario.armies = ["South", "North"];
  scenario.groups = [scenario.groups[1], scenario.groups[5]];
  scenario.groups[0].count = 3;
  await p.setInputFiles("#file", {
    name: "test.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(scenario)),
  });
  await p.waitForFunction(
    () => document.querySelector("#eng").textContent === "South · 105",
  );
  assert.equal(await p.locator("#groups button").count(), 1);
  await p.click("#play");
  await p.waitForFunction(
    () =>
      document.querySelector("#report").textContent.includes("ticks") &&
      !document.querySelector("#report").textContent.includes("· 0 ticks"),
  );
  assert.deepEqual(errors, []);
} finally {
  await b.close();
  server.httpServer.close();
}
