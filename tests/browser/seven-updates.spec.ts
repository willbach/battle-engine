import { test, expect } from "@playwright/test";
test("training choices, morale reasons, and AI control work together", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("#loading")).toBeHidden({ timeout: 45000 });
  await page.locator(".unit").first().click();
  await expect(page.locator("#unit-type option")).toHaveCount(33);
  await page.locator("#unit-type").selectOption("22");
  await page.locator("#apply-type").click();
  await expect
    .poll(() =>
      page.evaluate(() => (window as any).battleDiagnostics().units[5]),
    )
    .toBe(22);
  await page.locator("#auto-battle").click();
  await expect(page.locator("#morale-feedback")).toContainText("Training");
  await expect
    .poll(() => page.evaluate(() => (window as any).battleDiagnostics().tick))
    .toBeGreaterThan(60);
  await page.locator("#hold").click();
  await expect
    .poll(() =>
      page.evaluate(() => (window as any).battleDiagnostics().units[4]),
    )
    .toBe(0);
});
test("larger battle sizes have valid layouts and render moving troops", async ({
  page,
}, info) => {
  test.skip(process.env.LARGE_AUDIT !== "1", "Run with LARGE_AUDIT=1");
  test.setTimeout(180000);
  const rows: any[] = [];
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const size of [2000, 4000, 10000]) {
    await page.goto(`/?size=${size}`);
    await expect(page.locator("#loading")).toBeHidden({ timeout: 45000 });
    await expect(page.locator(".unit")).toHaveCount(size / 200);
    await page.locator("#setup-toggle").click();
    await page.locator('[data-preset="0"]').selectOption("infantry");
    await page.locator('[data-preset="1"]').selectOption("infantry");
    await page.locator("#setup-close").click();
    await page.locator("#compact-view").click();
    await page.locator("#auto-battle").click();
    await page.waitForTimeout(2500);
    const start = await page.evaluate(() =>
      (window as any).battleDiagnostics(),
    );
    const wall = Date.now();
    await page.waitForTimeout(10000);
    const d = await page.evaluate(() => (window as any).battleDiagnostics());
    expect(d.soldiers).toBe(size);
    expect(d.units.length).toBe((size / 100) * 40);
    expect(d.tick).toBeGreaterThan(start.tick);
    expect(
      Number(
        (await page.locator("#frame-time").innerText()).match(
          /· (\d+) draw calls/,
        )?.[1] ?? 0,
      ),
    ).toBeGreaterThan(0);
    const times = d.frameSamples.sort((a: number, b: number) => a - b);
    rows.push({
      size,
      actual: d.meta[3] + d.meta[4],
      elapsedMs: Date.now() - wall,
      ticks: d.tick - start.tick,
      dropped: d.dropped,
      p95Frame: times[Math.floor(times.length * 0.95)],
      simMs: d.simMs,
      backend: d.backend,
    });
    await page.screenshot({
      path: `docs/seven-updates-2026-09-15/browser-${size}.png`,
    });
  }
  expect(errors).toEqual([]);
  await info.attach("capacity", {
    body: JSON.stringify(rows, null, 2),
    contentType: "application/json",
  });
  const { writeFile } = await import("node:fs/promises");
  await writeFile(
    "docs/seven-updates-2026-09-15/browser-capacity.json",
    JSON.stringify(rows, null, 2),
  );
});

test("combat poses use soldier events and audio has a voice limit", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("#loading")).toBeHidden();
  const result = await page.evaluate(async () => {
    // @ts-ignore Browser module imports use the Vite root.
    const { armSwing } = await import("/src/soldier-pose.ts");
    // @ts-ignore Browser module imports use the Vite root.
    const { BattleAudio } = await import("/src/battle-audio.ts");
    const audio = new BattleAudio(() => ({ enabled: true, volume: 0.1 }));
    for (let i = 0; i < 30; i++) audio.play("shield");
    const voices = audio.voices;
    await new Promise((resolve) => setTimeout(resolve, 500));
    return {
      attack: armSwing(10, 1, false, false, 2, false, false, 0.2),
      idle: armSwing(10, 1, false, false, 2, false, false, 0),
      block: armSwing(10, 1, false, false, 2, false, false, -0.15),
      voices,
      ended: audio.voices,
    };
  });
  expect(result.attack).not.toBe(result.idle);
  expect(result.block).not.toBe(result.idle);
  expect(result.voices).toBe(12);
  expect(result.ended).toBe(0);
});
