import { test } from "node:test";
import assert from "node:assert/strict";
import { preview } from "vite";
import { chromium } from "@playwright/test";

test(
  "the built site runs Agincourt without an API or external assets",
  { timeout: 150000 },
  async (t) => {
    const server = await preview({
      preview: { host: "127.0.0.1", port: 0, open: false },
    });
    t.after(() => server.close());
    const origin = "http://127.0.0.1:" + server.httpServer.address().port;
    const browser = await chromium.launch({
      channel: process.env.BATTLE_CHANNEL || undefined,
      args: ["--enable-unsafe-swiftshader"],
    });
    t.after(() => browser.close());
    const errors = [];
    for (const mode of ["3d", "flat"]) {
      const page = await browser.newPage({
        viewport: { width: 1440, height: 900 },
      });
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("response", (r) => {
        if (!r.ok()) errors.push(r.status() + " " + r.url());
      });
      await page.route("**/*", (route) => {
        const url = new URL(route.request().url());
        if (url.origin === origin && !url.pathname.startsWith("/api/"))
          return route.continue();
        errors.push(url.href);
        return route.abort();
      });
      await page.goto(
        origin + "/engine/agincourt.html" + (mode === "flat" ? "?flat=1" : ""),
      );
      try {
        await page.waitForSelector("#watch:enabled", { timeout: 30000 });
        assert.equal(
          await page.textContent("#mode"),
          mode === "flat" ? "3D map" : "2D map",
        );
        for (const [id, count] of [
          ["eng", 7050],
          ["fra", 14500],
        ]) {
          assert.equal(
            Number((await page.textContent("#" + id)).replace(/\D/g, "")),
            count,
          );
        }
        if (mode === "flat") {
          await page.selectOption("#side", "1");
          await page.click("#play");
        } else await page.click("#watch");
        await page.waitForFunction(
          () => parseInt(document.querySelector("#clock").textContent) >= 1,
        );
        await page.click("#play");
        await page.waitForSelector("#play:text('Resume')");
      } finally {
        if (errors.length) t.diagnostic(errors.join("\n"));
        await page.close();
      }
    }
    assert.deepEqual(errors, []);
  },
);
