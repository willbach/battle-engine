import { test, expect } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
test("10000 soldiers with heavy weather at four times speed", async ({
  page,
}) => {
  test.skip(process.env.LARGE_STRESS !== "1", "Run with LARGE_STRESS=1");
  test.setTimeout(90000);
  const output =
    process.env.BATTLE_AUDIT_DIR ?? "docs/seven-updates-2026-09-15";
  const label = process.env.BATTLE_AUDIT_LABEL ?? "large-stress";
  await mkdir(output, { recursive: true });
  if (process.env.BATTLE_BASELINE_DIR)
    await page.route("**/battle-10000.wasm", (route) =>
      route.fulfill({
        path: `${process.env.BATTLE_BASELINE_DIR}/battle-10000.wasm`,
        contentType: "application/wasm",
      }),
    );
  await page.goto("/?size=10000");
  await expect(page.locator("#loading")).toBeHidden({ timeout: 45000 });
  await page.locator("#setup-toggle").click();
  await page.locator('[data-preset="0"]').selectOption("infantry");
  await page.locator('[data-preset="1"]').selectOption("infantry");
  await page.locator("#setup-close").click();
  await page.locator("#weather-toggle").click();
  for (const name of ["Rain", "Wind", "Fog", "Snow"])
    await page.getByLabel(name, { exact: true }).selectOption("3");
  await page.locator("#weather-toggle").click();
  await page.locator("#auto-battle").click();
  await page.getByRole("button", { name: "4×", exact: true }).click();
  await page.mouse.move(700, 350);
  await page.mouse.wheel(0, -500);
  await page.waitForTimeout(2500);
  const start = await page.evaluate(() => (window as any).battleDiagnostics());
  const wall = Date.now();
  await page.waitForTimeout(10000);
  const d = await page.evaluate(() => (window as any).battleDiagnostics());
  expect(d.tick).toBeGreaterThan(start.tick);
  expect(d.ready).toBe(true);
  const samples = d.frameSamples.sort((a: number, b: number) => a - b);
  await writeFile(
    `${output}/${label}.json`,
    JSON.stringify(
      {
        size: 10000,
        elapsedMs: Date.now() - wall,
        ticks: d.tick - start.tick,
        dropped: d.dropped - start.dropped,
        p95Frame: samples[Math.floor(samples.length * 0.95)],
        simMs: d.simMs,
        backend: d.backend,
      },
      null,
      2,
    ),
  );
  await page.screenshot({
    path: `${output}/${label}.png`,
  });
});
