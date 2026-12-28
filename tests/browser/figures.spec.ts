import { test, expect } from "@playwright/test";

test("the studio renders all unit drills and holds the scrubbed pose", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/drill.html");
  await page.getByRole("button", { name: "Pause" }).click();
  const unit = page.locator("#unit");
  await expect(unit.locator("option")).toHaveCount(12);
  for (let i = 0; i < 12; i++) {
    await unit.selectOption(String(i));
    const action = page.locator("#action");
    for (const v of await action.locator("option").allTextContents()) {
      await action.selectOption(v);
      await page.locator("input").fill("0.89");
      await expect(page.locator("output")).toHaveText("0.89 s");
    }
  }
  await unit.selectOption("2");
  const frame = () => page.locator("canvas").screenshot();
  await page.locator("input").fill("0.9");
  const drawn = await frame();
  expect(await frame()).toEqual(drawn);
  await page.locator("input").fill("1.5");
  expect((await frame()).equals(drawn)).toBeFalsy();
  expect(errors).toEqual([]);
});

test("all roster entries have finite joint matrices and bounded batches", async ({
  page,
}) => {
  await page.goto("/drill.html");
  const result = await page.evaluate(async () => {
    const { Figures } = await import("/src/figure.ts" as string);
    const batches: any[] = [];
    const f = new Figures(
      {
        add(m: any) {
          batches.push(m);
        },
      },
      1,
    );
    const poses = new Set();
    const { UNIT_TYPES } = await import("/src/drill.ts" as string);
    for (const { id, base_kind: k, weapon } of UNIT_TYPES) {
      for (const phase of [0, 0.5, 1]) {
        f.begin();
        f.place(1, 2, -1, 0.3);
        f.draw({
          id,
          seconds: 1,
          travel: phase,
          moving: true,
          run: true,
          weapon,
          mount: k === 1 ? "horse" : "foot",
          shield: 2,
          two: k === 9,
          brace: k === 0,
          rout: false,
          tired: 0.4,
          strike: phase,
          guard: phase,
          recoil: phase,
          load: phase,
          aim: true,
          hit: phase,
          reduced: false,
          enemy: false,
        });
        const values = batches.flatMap((b) =>
          Array.from(b.instanceMatrix.array.slice(0, b.count * 16)),
        );
        if (!values.length || !values.every(Number.isFinite))
          throw Error("Invalid rig " + id);
        poses.add(JSON.stringify(values));
      }
    }
    return poses.size;
  });
  expect(result).toBeGreaterThan(33);
});

for (const backend of ["/", "/?webgl"])
  test(
    "close view swaps models and respects detail limits " + backend,
    async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => {
        if (/Shader Error|INVALID_OPERATION|batch exhausted/.test(m.text()))
          errors.push(m.text());
      });
      await page.goto(backend);
      await expect(page.locator("#loading")).toBeHidden({ timeout: 45000 });
      const count = () =>
        page.evaluate(() => (window as any).battleDiagnostics().nearby);
      await expect.poll(count).toBe(0);
      await page.locator('[data-unit="2"]').first().click();
      await page.locator("#inspect-ranks").click();
      await expect.poll(count).toBeGreaterThan(0);
      expect(await count()).toBeLessThanOrEqual(160);
      await page.locator("#mount-view").click();
      await expect(page.locator("#mount-view")).toHaveText("Show riders");
      await page.locator("#game-tools-toggle").click();
      await page.locator("#quality").selectOption("low");
      await page.locator("#reduce-motion").check();
      await page.locator("#tools-close").click();
      await expect.poll(count).toBeLessThanOrEqual(48);
      await page.locator("#camera-reset").click();
      await expect.poll(count).toBe(0);
      expect(errors).toEqual([]);
    },
  );
