import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
const diag = (page: any) =>
  page.evaluate(() => (window as any).battleDiagnostics());
test("orders, saved replay, roster, settings and new objectives", async ({
  page,
}) => {
  test.setTimeout(180000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator("#loading")).toBeHidden({ timeout: 45000 });
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page
    .getByRole("button", { name: "Select formation I", exact: true })
    .click();
  await page.locator("#game-tools-toggle").click();
  await page
    .getByRole("button", { name: "Select formation II", exact: true })
    .click({ modifiers: ["Shift"] });
  await page.locator("#ground-order").selectOption("1");
  await page.locator("#group-pace").check();
  await page.locator("#advance").click();
  await expect.poll(async () => (await diag(page)).controlData[0]).toBe(1);
  await expect.poll(async () => (await diag(page)).controlData[12]).toBe(1);
  const goals = (await diag(page)).controlData;
  expect(Math.abs(goals[1] - goals[13])).toBeGreaterThan(10);
  await page.locator("#guard-order").click();
  await expect.poll(async () => (await diag(page)).controlData[0]).toBe(2);
  await page.locator("#quality").selectOption("low");
  await page.locator("#reduce-motion").check();
  await page.locator("#save-roster").click();
  await expect(page.locator("#status")).toContainText("saved");
  await page.locator("#army-budget").selectOption("1600");
  await page.locator("#start").click();
  await expect(page.locator("#status")).toContainText("budget");
  expect((await diag(page)).meta[0]).toBe(0);
  await page.locator("#ui-size").selectOption("1.3");
  await page.locator("#team-patterns").check();
  await page.locator("#tutorial-start").click();
  await expect(page.locator("#tutorial-text")).toContainText("1/7");
  await page.locator("#ui-size").selectOption("1");
  await page.locator("#weather-time").fill("1");
  await page.locator("#weather-plan").selectOption("fog");
  await page.locator("#schedule-weather").click();
  await page.locator("#army-budget").selectOption("0");
  await page.locator("#start").click();
  await expect.poll(async () => (await diag(page)).meta[0]).toBe(1);
  await expect.poll(async () => (await diag(page)).meta[10]).toBe(3);
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page.waitForTimeout(100);
  const before = await diag(page);
  const saved = page.waitForEvent("download");
  await page.locator("#save-battle").click();
  const file = await saved;
  const path = test.info().outputPath("battle.json");
  await file.saveAs(path);
  const tape = JSON.parse(await readFile(path, "utf8"));
  expect(tape.version).toBe(1);
  expect(tape.events.length).toBeGreaterThan(0);
  await page.locator("#load-battle").setInputFiles(path);
  await expect.poll(async () => (await diag(page)).replaying).toBe(true);
  await page.locator("#replay-timeline").evaluate((el: any, frame: number) => {
    el.value = String(frame);
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }, tape.frames);
  await expect
    .poll(async () => (await diag(page)).replayFrame)
    .toBe(tape.frames);
  await expect.poll(async () => (await diag(page)).units).toEqual(before.units);
  await page.locator("#take-control").click();
  await expect.poll(async () => (await diag(page)).replaying).toBe(false);
  await page.locator("#sound-enabled").check();
  await page.locator("#sound-volume").press("ArrowLeft");
  await page.locator("#hold-key").fill("j");
  await page.locator("#battle").focus();
  await page.keyboard.press("j");
  await expect.poll(async () => (await diag(page)).controlData[0]).toBe(0);
  const reportDownload = page.waitForEvent("download");
  await page.locator("#report-export").click();
  const reportFile = await reportDownload;
  const reportPath = test.info().outputPath("report.json");
  await reportFile.saveAs(reportPath);
  const report = JSON.parse(await readFile(reportPath, "utf8"));
  expect(report.units.length).toBeGreaterThanOrEqual(10);
  expect(report.units[0]).toHaveProperty("friendlyDamage");
  await page
    .locator("#load-battle")
    .setInputFiles({
      name: "bad.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify({ ...tape, engine: "wrong-build" })),
    });
  await expect(page.locator("#status")).toContainText("same game build");
  expect((await diag(page)).replaying).toBe(false);
  await page.locator("#tools-close").click();
  await page.locator("#reset").click();
  await page.locator("#setup-toggle").click();
  await page.getByLabel("Battlefield", { exact: true }).selectOption("3");
  await expect.poll(async () => (await diag(page)).meta[13]).toBe(3);
  await page.getByLabel("Objective", { exact: true }).selectOption("2");
  await expect(page.locator("#objective-status")).toContainText("Breakthrough");
  expect(errors).toEqual([]);
});
