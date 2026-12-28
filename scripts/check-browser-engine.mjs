import { chromium } from "@playwright/test";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 4198 } });
let browser;
try {
  browser = await chromium.launch({
    channel: process.env.BATTLE_CHANNEL || "chrome",
  });
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.setDefaultTimeout(10000);
  await page.goto(server.resolvedUrls.local[0] + "engine/");
  for (const size of [25000, 10000, 4000, 2000]) {
    await page.selectOption("#capacity", String(size));
    await page.waitForFunction(
      (n) =>
        document.querySelector("#south").textContent ===
        "South · " + (n / 2).toLocaleString("en-US"),
      size,
    );
    await page.click("#toggle");
    await page.waitForFunction(
      () => document.querySelector("#status").textContent === "In battle",
    );
    await page.waitForFunction(
      () =>
        parseInt(document.querySelector("#clock").textContent.slice(5)) >= 10,
    );
    await page.click("#toggle");
    await page.waitForFunction(
      () => document.querySelector("#status").textContent === "Paused",
    );
    if (size === 10000)
      await page.screenshot({ path: "test-results/monitor.png" });
    console.log("Deployment, start and pause passed", size);
  }
  const result = await page.evaluate(async () => {
    const { createBattle } = await import("./fieldwork.js");
    const frames = [],
      notices = [];
    const battle = createBattle({
      size: 4000,
      onFrame: (f) =>
        frames.push([f.tick, f.meta[0], f.soldiers, f.formations[5]]),
      onEvent: (e) => notices.push(e.type),
    });
    const wait = async (test) => {
      for (let i = 0; i < 200; i++) {
        if (test()) return;
        await new Promise((resolve) => setTimeout(resolve, 25));
      }
      throw Error("No matching engine message");
    };
    const layout = await battle.ready;
    battle.send({ type: "configure", ids: [0], kind: 2 });
    battle.send({ type: "configure", ids: [999], kind: 0 });
    await wait(() => frames.at(-1)?.[3] === 2 && notices.includes("notice"));
    battle.send({ type: "begin", ai: true, both: true });
    battle.send({ type: "speed", value: 1 });
    await wait(() => frames.at(-1)?.[0] > 8);
    battle.send({ type: "speed", value: 0 });
    battle.send({ type: "reset" });
    await wait(() => frames.at(-1)?.[1] === 0);
    await new Promise((r) => setTimeout(r, 150));
    const count = frames.length;
    await new Promise((r) => setTimeout(r, 150));
    battle.close();
    return {
      size: layout.size,
      detached: frames.every((f) => !f[2].byteLength),
      idle: count === frames.length,
      reset: frames.at(-1)[0],
    };
  });
  assert.deepEqual(result, {
    size: 4000,
    detached: true,
    idle: true,
    reset: 0,
  });
  await page.goto(server.resolvedUrls.local[0] + "engine/agincourt.html");
  for (const team of ["0", "1"]) {
    await page.waitForFunction(
      () =>
        document.querySelector("#eng").textContent === "England · 7,050" &&
        document.querySelector("#fra").textContent === "France · 14,500",
    );
    await page.selectOption("#side", team);
    if (team === "0") {
      assert(await page.locator('#density option[value="2"]').isDisabled());
      await page.click("#sidearm");
      await page.waitForFunction(
        () => !document.querySelector("#density").options[2].disabled,
      );
      await page.selectOption("#density", "2");
      await page.waitForFunction(
        () => document.querySelector("#pace").options[1].disabled,
      );
      await page.click("#sidearm");
      await page.waitForFunction(
        () =>
          document.querySelector("#density").value === "1" &&
          document.querySelector("#density").options[2].disabled,
      );
    } else {
      await page.selectOption("#density", "0");
      await page.waitForFunction(
        () => document.querySelector("#density").value === "0",
      );
    }
    await page.click("#play");
    await page.waitForFunction(
      () => document.querySelector("#phase").textContent === "In battle",
    );
    assert.match(await page.locator("#stamina").textContent(), /Mean stamina/);
    assert.equal(await page.inputValue("#pace"), "walk");
    await page.selectOption("#pace", team === "1" ? "run" : "walk");
    await page.selectOption("#signal", "2");
    assert(await page.getByText("Move", { exact: true }).isDisabled());
    await page.selectOption("#signal", "1");
    await page.getByText("Move", { exact: true }).click();
    await page.locator("canvas").click();
    await page.waitForFunction(() =>
      document.querySelector("#info").textContent.includes("arrives"),
    );
    await page.click("#play");
    await page.waitForFunction(
      () => document.querySelector("#phase").textContent === "Paused",
    );
    const frozen = await page.locator("#report").textContent();
    await page.waitForTimeout(150);
    assert.equal(await page.locator("#report").textContent(), frozen);
    await page.click("#play");
    await page.waitForFunction(() =>
      document.querySelector("#message").textContent.includes("received Move"),
    );
    console.log(
      "Agincourt deployment, signals and pause passed for side",
      team,
    );
    await Promise.all([page.waitForNavigation(), page.click("#reset")]);
  }
  await page.waitForSelector("#watch:enabled");
  await page.click("#watch");
  await page.waitForFunction(() =>
    document.querySelector("#clock").textContent.startsWith("1 /"),
  );
  assert.equal(
    await page.locator("#follow").getAttribute("aria-pressed"),
    "true",
  );
  assert(await page.locator("#rally").isDisabled());
  assert.equal(await page.locator("#orders button:enabled").count(), 0);
  await page.click("#play");
  await page.waitForFunction(
    () => document.querySelector("#phase").textContent === "Paused",
  );
  await page.click("#focus");
  assert.equal(
    await page.locator("#follow").getAttribute("aria-pressed"),
    "false",
  );
  await page.click("#home");
  console.log("Spectator controls, follow camera and pause passed");
  assert.deepEqual(errors, []);
  console.log(
    "Independent workers, validation, recycling, idle state and reset passed",
  );
} finally {
  await browser?.close();
  server.httpServer.close();
}
