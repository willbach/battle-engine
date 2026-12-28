import { test, expect } from "@playwright/test";
const data = (page: any) =>
  page.evaluate(() => (window as any).battleDiagnostics());
test("crossbows support equipment, saved armies and replays", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator("#loading")).toBeHidden({ timeout: 45000 });
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page
    .getByRole("button", { name: "Select formation I", exact: true })
    .click();
  await page.getByLabel("Unit type", { exact: true }).selectOption("10");
  await page.locator("#unit-count").fill("34");
  await page.getByRole("button", { name: "Set type", exact: true }).click();
  await expect.poll(async () => (await data(page)).units[5]).toBe(10);
  await expect(page.locator("#equipment-info")).toContainText(
    "Ranged armor penetration 85% at 0–40 yards → 10% at 95 yards",
  );
  await page.locator("#game-tools-toggle").click();
  for (const size of [0, 1, 2, 3]) {
    await page.locator("#shield-size").selectOption(String(size));
    await page.locator("#apply-shield").click();
    await expect.poll(async () => (await data(page)).shieldSizes[0]).toBe(size);
    await expect(page.locator("#equipment-info")).toContainText(
      ["None", "Small", "Medium", "Large"][size] + " shield",
    );
  }
  await page.locator("#save-roster").click();
  await page.locator("#shield-size").selectOption("0");
  await page.locator("#apply-shield").click();
  await expect.poll(async () => (await data(page)).shieldSizes[0]).toBe(0);
  await page.locator("#load-roster").click();
  await expect.poll(async () => (await data(page)).units[6]).toBe(34);
  await expect.poll(async () => (await data(page)).units[5]).toBe(10);
  await expect.poll(async () => (await data(page)).shieldSizes[0]).toBe(3);
  await page.locator("#tools-close").click();
  await page.locator("#setup-toggle").click();
  await page.getByLabel("Enemy shield 1", { exact: true }).selectOption("1");
  await expect.poll(async () => (await data(page)).shieldSizes[10]).toBe(1);
  await page.locator("#setup-close").click();
  await page.locator("#start").click();
  await expect.poll(async () => (await data(page)).meta[0]).toBe(1);
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page.locator("#game-tools-toggle").click();
  await expect(page.locator("#apply-shield")).toBeDisabled();
  const save = page.waitForEvent("download");
  await page.locator("#save-battle").click();
  const file = await save;
  const path = test.info().outputPath("shields.json");
  await file.saveAs(path);
  await page.locator("#load-battle").setInputFiles(path);
  await expect.poll(async () => (await data(page)).replaying).toBe(true);
  await page.locator("#replay-timeline").evaluate((el: any) => {
    el.value = el.max;
    el.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await expect.poll(async () => (await data(page)).shieldSizes[0]).toBe(3);
  await expect.poll(async () => (await data(page)).shieldSizes[10]).toBe(1);
  await expect.poll(async () => (await data(page)).units[5]).toBe(10);
  expect(errors).toEqual([]);
});
