import { test, expect } from "@playwright/test";
// Opt-in: measures frame timing without other test workers competing for the GPU.
test("capacity audit: population, close view, weather and battle speed", async ({
  page,
}) => {
  test.skip(process.env.CAPACITY_AUDIT !== "1", "Run with CAPACITY_AUDIT=1");
  test.setTimeout(240000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator("#loading")).toBeHidden({ timeout: 45000 });
  // A live UI can report 60 FPS while WebGPU draws no scene. Reject that run.
  await expect
    .poll(
      async () => {
        const text = await page.locator("#frame-time").innerText();
        return Number(text.match(/· (\d+) draw calls/)?.[1] ?? 0);
      },
      {
        message: "The renderer must draw the battlefield before timing it",
        timeout: 45000,
      },
    )
    .toBeGreaterThan(0);
  const rows: any[] = [];
  for (const scenario of [
    { name: "480 siege", kind: 4 },
    { name: "cavalry roster", kind: 1 },
    { name: "1536 mixed", kind: -1 },
    { name: "2000 infantry", kind: 0 },
    { name: "2000 crossbows", kind: 10 },
    { name: "2000 infantry heavy weather 4x", kind: 0 },
  ]) {
    await page.locator("#reset").click();
    await page.getByRole("button", { name: "Pause", exact: true }).click();
    if (scenario.kind >= 0) {
      await page.locator("#setup-toggle").click();
      for (let i = 0; i < 20; i++)
        await page
          .locator(`[data-roster="${i}"]`)
          .selectOption(String(scenario.kind));
      await page.locator("#setup-close").click();
    }
    if (scenario.name.includes("heavy")) {
      await page.locator("#weather-toggle").click();
      for (const name of ["Rain", "Wind", "Fog", "Snow"])
        await page.getByLabel(name, { exact: true }).selectOption("3");
      await page.locator("#weather-toggle").click();
    }
    await page.locator("#auto-battle").click();
    if (scenario.name.includes("heavy"))
      await page.getByRole("button", { name: "4×", exact: true }).click();
    // Zoom in so limbs are enabled. The default camera omits limb detail.
    await page.mouse.move(700, 350);
    await page.mouse.wheel(0, -550);
    await page.waitForTimeout(3000);
    const start = await page.evaluate(() =>
      (window as any).battleDiagnostics(),
    );
    const wallStart = Date.now();
    const samples: number[] = [],
      sim: number[] = [];
    let previousTick = start.tick;
    let maxGap = 0;
    for (let n = 0; n < 15; n++) {
      await page.waitForTimeout(1000);
      const d = await page.evaluate(() => (window as any).battleDiagnostics());
      samples.push(...d.frameSamples.slice(-30));
      sim.push(d.simMs);
      maxGap = Math.max(maxGap, d.tick - previousTick);
      previousTick = d.tick;
    }
    const end = await page.evaluate(() => (window as any).battleDiagnostics());
    samples.sort((a, b) => a - b);
    sim.sort((a, b) => a - b);
    rows.push({
      scenario: scenario.name,
      wallMs: Date.now() - wallStart,
      startPhase: start.meta[0],
      endPhase: end.meta[0],
      backend: end.backend,
      roster: Array.from({ length: 20 }, (_, i) => start.units[i * 40 + 5]),
      startAlive: start.meta[3] + start.meta[4],
      endAlive: end.meta[3] + end.meta[4],
      p50Frame: samples[Math.floor(samples.length * 0.5)],
      p95Frame: samples[Math.floor(samples.length * 0.95)],
      p99Frame: samples[Math.floor(samples.length * 0.99)],
      simP95: sim[Math.floor(sim.length * 0.95)],
      dropped: end.dropped - start.dropped,
      ticks: end.tick - start.tick,
      memory: end.memory,
      frameSamples: samples.length,
    });
    await page.screenshot({
      path: test.info().outputPath(scenario.name.replaceAll(" ", "-") + ".png"),
    });
    await page.locator("#camera-reset").click();
  }
  await test.info().attach("capacity.json", {
    body: JSON.stringify({ rows, errors }, null, 2),
    contentType: "application/json",
  });
  console.log(JSON.stringify({ rows, errors }));
  expect(errors).toEqual([]);
});
