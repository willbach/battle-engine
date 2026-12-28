import { test, expect, type Page } from "@playwright/test";
const diagnostics = (page: Page) =>
  page.evaluate(() => (window as any).battleDiagnostics());
for (const backend of ["webgpu", "webgl"]) {
  test(`${backend}: deployment, formation orders, and combat`, async ({
    page,
  }) => {
    test.setTimeout(backend === "webgl" ? 300000 : 180000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(backend === "webgl" ? "/?webgl" : "/");
    await expect(page.locator("#loading")).toBeHidden({ timeout: 45000 });
    if ((await diagnostics(page)).backend === "WEBGL 2")
      test.setTimeout(360000);
    expect((await diagnostics(page)).meta.slice(3, 5)).toEqual([768, 768]);
    if (backend === "webgl")
      await expect(page.locator("#backend")).toHaveText("WEBGL 2");
    await page.getByRole("button", { name: "Pause", exact: true }).click();
    await page
      .getByRole("button", { name: "Select formation I", exact: true })
      .click();
    await expect(page.locator("#formation-info")).toContainText(
      "Braced against frontal attacks",
    );
    for (let kind = 0; kind < 11; kind++) {
      await page
        .getByLabel("Unit type", { exact: true })
        .selectOption(String(kind));
      await page.getByRole("button", { name: "Set type", exact: true }).click();
      await expect
        .poll(async () => (await diagnostics(page)).units[5])
        .toBe(kind);
      await expect(page.locator("#unit-stats strong")).toHaveCount(6);
      await expect(page.locator("#unit-stats")).toContainText("Attack skill");
      await expect(page.locator("#unit-stats")).toContainText("Defense skill");
      await expect(page.locator("#unit-stats")).toContainText(
        `Stamina${[100, 120, 90, 90, 70, 70, 100, 100, 100, 100, 90][kind]} / ${[100, 120, 90, 90, 70, 70, 100, 100, 100, 100, 90][kind]}`,
      );
    }
    await expect(page.locator('#density option[value="2"]')).toBeDisabled();
    await page.locator("#sidearm").click();
    await expect(page.locator("#equipment-info")).toContainText("axe");
    await page
      .getByLabel("Formation density", { exact: true })
      .selectOption("2");
    await expect.poll(async () => (await diagnostics(page)).units[17]).toBe(2);
    await expect(page.locator("#formation-info")).toContainText("Close");
    await expect(page.locator("#formation-info")).toContainText("10 abreast");
    await expect(page.locator("#run")).toBeDisabled();
    await page.locator("#sidearm").click();
    await expect(page.locator("#density")).toHaveValue("1");
    await expect(page.locator("#run")).toBeEnabled();
    await expect(page.locator("#equipment-info")).toContainText("crossbow");
    await page.fill("#unit-count", "23");
    await page.click("#apply-type");
    await expect.poll(async () => (await diagnostics(page)).units[6]).toBe(23);
    await page.getByRole("button", { name: "Reset field" }).click();
    await expect.poll(async () => (await diagnostics(page)).units[5]).toBe(0);
    await page
      .getByRole("button", { name: "Select formation I", exact: true })
      .click();
    await page.getByRole("button", { name: "Walk", exact: true }).click();
    await expect(page.locator("#walk")).toHaveAttribute("aria-pressed", "true");
    await expect.poll(async () => (await diagnostics(page)).units[16]).toBe(0);
    await page.getByRole("button", { name: "Run", exact: true }).click();
    await expect(page.locator("#run")).toHaveAttribute("aria-pressed", "true");
    await expect.poll(async () => (await diagnostics(page)).units[16]).toBe(1);
    const before = (await diagnostics(page)).units[1];
    await page.getByRole("button", { name: "Advance", exact: true }).click();
    await expect
      .poll(async () => (await diagnostics(page)).units[1])
      .toBeLessThan(before - 1);
    await page.getByRole("button", { name: "Pause", exact: true }).click();
    await page.waitForTimeout(100);
    const tick = (await diagnostics(page)).tick;
    await page.waitForTimeout(250);
    expect((await diagnostics(page)).tick).toBe(tick);
    await page.getByRole("button", { name: "1×", exact: true }).click();
    await page.getByRole("button", { name: "Hold H", exact: true }).click();
    await page.waitForTimeout(100);
    const held = (await diagnostics(page)).units.slice(0, 2);
    await page.waitForTimeout(250);
    expect((await diagnostics(page)).units.slice(0, 2)).toEqual(held);
    await page.mouse.move(600, 350);
    await page.mouse.down({ button: "right" });
    await page.mouse.move(770, 370, { steps: 5 });
    await page.mouse.up({ button: "right" });
    await expect
      .poll(async () => (await diagnostics(page)).units[3])
      .not.toBe(10);
    await page.keyboard.press("Space");
    expect((await diagnostics(page)).speed).toBe(0);
    await page.keyboard.press("Space");
    expect((await diagnostics(page)).speed).toBe(1);
    await page
      .getByRole("button", { name: "Select formation VI", exact: true })
      .click();
    await expect(page.locator("#unit-info")).toContainText("Ammo");
    await page.getByRole("button", { name: /Fire at will/ }).click();
    await expect
      .poll(async () => (await diagnostics(page)).units[5 * 40 + 14])
      .toBe(0);
    await page
      .getByRole("button", { name: "Select formation I", exact: true })
      .click();
    await page.getByRole("button", { name: "Start battle" }).click();
    await expect(
      page.getByRole("button", { name: "Set type", exact: true }),
    ).toBeDisabled();
    const target = (await diagnostics(page)).unitScreens[10];
    await page.mouse.click(target.x, target.y, { button: "right" });
    await expect(page.locator("#status")).toContainText("Attack order sent");
    await expect.poll(async () => (await diagnostics(page)).units[11]).toBe(10);
    await page
      .getByRole("button", { name: "Auto battle", exact: true })
      .click();
    await page.getByRole("button", { name: "4×", exact: true }).click();
    await expect
      .poll(async () => (await diagnostics(page)).meta[5], { timeout: 20000 })
      .toBeGreaterThan(0);
    await expect
      .poll(
        async () => {
          const d = await diagnostics(page);
          return d.meta[3] + d.meta[4];
        },
        { timeout: 25000 },
      )
      .toBeLessThan(1536);
    await page.screenshot({ path: `test-results/${backend}-combat.png` });
    console.log(
      JSON.stringify(
        await page.evaluate(() => {
          const d = (window as any).battleDiagnostics();
          return {
            backend: d.backend,
            tick: d.tick,
            survivors: d.meta[3] + d.meta[4],
            impacts: d.meta[5],
            simMs: d.simMs,
            dropped: d.dropped,
          };
        }),
      ),
    );
    await page.getByRole("button", { name: "Reset field" }).click();
    await expect.poll(async () => (await diagnostics(page)).meta[0]).toBe(0);
    await expect(page.locator("#result")).toBeHidden();
    await expect.poll(async () => (await diagnostics(page)).meta[3]).toBe(768);
    expect(errors).toEqual([]);
  });
}
test("battle result freezes play and deployment can restart", async ({
  page,
}) => {
  test.setTimeout(180000);
  await page.goto("/");
  await expect(page.locator("#loading")).toBeHidden({ timeout: 60000 });
  await page.getByRole("button", { name: "Auto battle", exact: true }).click();
  await page.getByRole("button", { name: "4×", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Battle result" })).toBeVisible(
    { timeout: 90000 },
  );
  await expect(page.locator("#result-title")).toHaveText(/Victory|Defeat|Draw/);
  const tick = (await diagnostics(page)).tick;
  await page.waitForTimeout(250);
  expect((await diagnostics(page)).tick).toBe(tick);
  await page.getByRole("button", { name: "Deploy again", exact: true }).click();
  await expect.poll(async () => (await diagnostics(page)).meta[0]).toBe(0);
  await page.waitForTimeout(700);
  await expect(page.locator("#result")).toBeHidden();
  await expect(
    page.getByRole("button", { name: "Start battle" }),
  ).toBeEnabled();
  expect((await diagnostics(page)).meta.slice(3, 5)).toEqual([768, 768]);
});

for (const backend of ["webgpu", "webgl"]) {
  test(`${backend}: weather levels combine and reset`, async ({ page }) => {
    test.setTimeout(90000);
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(backend === "webgl" ? "/?webgl" : "/");
    await expect(page.locator("#loading")).toBeHidden({ timeout: 45000 });
    await page.getByRole("button", { name: "Weather", exact: true }).click();
    for (let level = 1; level <= 3; level++) {
      for (const name of ["Rain", "Wind", "Fog", "Snow"])
        await page
          .getByLabel(name, { exact: true })
          .selectOption(String(level));
      await expect
        .poll(async () => (await diagnostics(page)).meta.slice(8, 12))
        .toEqual([level, level, level, level]);
    }
    await page.getByLabel("Wind direction", { exact: true }).selectOption("3");
    await expect.poll(async () => (await diagnostics(page)).meta[12]).toBe(3);
    await expect(page.locator("#weather-effects")).toContainText(
      "Targeting sight: 75",
    );
    await page
      .getByRole("button", { name: "Select formation I", exact: true })
      .click();
    await expect(page.locator("#unit-stats")).toContainText(
      `${(6.5 * 0.92 * 0.7).toFixed(1)} units/s`,
    );
    await page.screenshot({ path: `test-results/${backend}-weather.png` });
    await page.getByRole("button", { name: "Reset field" }).click();
    await expect
      .poll(async () => (await diagnostics(page)).meta.slice(8, 13))
      .toEqual([0, 0, 0, 0, 1]);
    await expect(page.locator("#weather-effects")).toHaveText(
      "Clear weather. No weather penalties.",
    );
    expect(errors).toEqual([]);
  });
}
test("battle setup, army presets, groups, search, and ambush controls", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator("#loading")).toBeHidden({ timeout: 45000 });
  await page.getByRole("button", { name: "Battle setup", exact: true }).click();
  await page.getByLabel("Battlefield", { exact: true }).selectOption("2");
  await expect(page.locator("#map-name")).toHaveText("Highland Crossing");
  await page.getByLabel("Difficulty", { exact: true }).selectOption("2");
  await page.getByLabel("Objective", { exact: true }).selectOption("1");
  await expect(page.locator("#objective-status")).toContainText(
    "Control point",
  );
  await page
    .getByLabel("Allied preset", { exact: true })
    .selectOption("infantry");
  await expect
    .poll(async () => (await diagnostics(page)).units[40 + 5])
    .toBe(6);
  await page.getByLabel("Enemy formation 1", { exact: true }).selectOption("8");
  await expect
    .poll(async () => (await diagnostics(page)).units[10 * 40 + 5])
    .toBe(8);
  await page.screenshot({ path: "test-results/battle-setup.png" });
  await page.locator("#setup-close").click();
  await page
    .getByRole("button", { name: "Select formation I", exact: true })
    .click();
  await page.getByRole("button", { name: "Save group", exact: true }).click();
  await page
    .getByRole("button", { name: "Select formation II", exact: true })
    .click();
  await page.getByRole("button", { name: "Recall group", exact: true }).click();
  await expect
    .poll(async () => (await diagnostics(page)).selected)
    .toEqual([0]);
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page.locator("#order-feedback")).toContainText("Searching");
  await page
    .getByRole("button", { name: "Ambush / hold fire", exact: true })
    .click();
  await expect.poll(async () => (await diagnostics(page)).units[29]).toBe(1);
  await expect.poll(async () => (await diagnostics(page)).units[14]).toBe(0);
  await page.getByLabel("Queue orders", { exact: true }).check();
  await page.getByRole("button", { name: "Turn right", exact: true }).click();
  await expect.poll(async () => (await diagnostics(page)).units[29]).toBe(0);
  await page
    .getByRole("button", { name: "Start battle", exact: false })
    .click();
  await page.getByRole("button", { name: "Battle setup", exact: true }).click();
  await expect(page.getByLabel("Battlefield", { exact: true })).toBeDisabled();
  expect(errors).toEqual([]);
});
