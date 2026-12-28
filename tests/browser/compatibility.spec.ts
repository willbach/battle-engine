import { test, expect } from "@playwright/test";
test("browser fallback renders and accepts battle orders", async ({ page }) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/?webgl");
  await expect(page.locator("#loading")).toBeHidden({ timeout: 60000 });
  await expect(page.locator("#backend")).toHaveText("WEBGL 2");
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page
    .getByRole("button", { name: "Select formation I", exact: true })
    .click();
  await page.locator("#game-tools-toggle").click();
  await page.locator("#guard-order").click();
  await expect
    .poll(() =>
      page.evaluate(() => (window as any).battleDiagnostics().controlData[0]),
    )
    .toBe(2);
  await page.locator("#quality").selectOption("low");
  await page.locator("#reduce-motion").check();
  await page.locator("#tools-close").click();
  await page.locator("#start").click();
  await expect
    .poll(() =>
      page.evaluate(() => (window as any).battleDiagnostics().meta[0]),
    )
    .toBe(1);
  await page.screenshot({ path: test.info().outputPath("compatibility.png") });
  expect(errors).toEqual([]);
});
