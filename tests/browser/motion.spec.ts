import { test, expect } from "@playwright/test";

test("equal commands produce varied poses inside fixed event windows", async ({
  page,
}) => {
  await page.goto("/drill.html?formation&unit=7&action=Skirmish");
  await expect(page.locator("#view")).toHaveValue("formation");
  await expect(page.locator("#action")).toHaveValue("Skirmish");
  const result = await page.evaluate(async () => {
    const { actionPulse, gait, reloadProgress } = await import(
      "/src/motion.ts" as string
    );
    const { armSwing } = await import("/src/soldier-pose.ts" as string);
    const ids = Array.from({ length: 100 }, (_, i) => i);
    const histogram = (fn: (id: number) => number) =>
      new Set(ids.map((i) => Math.round(fn(i) * 100))).size;
    const events = ids.every((i) => {
      let prev = 0;
      for (let j = 0; j <= 100; j++) {
        const progress = reloadProgress(i, j / 100);
        if (progress < prev || progress > 1) return false;
        prev = progress;
      }
      return (
        actionPulse(i, 0) === 0 &&
        actionPulse(i, 1) === 0 &&
        reloadProgress(i, 0) === 0 &&
        prev === 1
      );
    });
    const poses = ids.map((i) =>
      armSwing(7, i, false, false, 2, false, false, 0.2),
    );
    const replay = ids
      .slice()
      .reverse()
      .map((i) => armSwing(7, i, false, false, 2, false, false, 0.2))
      .reverse();
    return {
      events,
      repeat: poses.every((x, i) => x === replay[i]),
      bins: [
        histogram((i) => Math.sin(gait(i, 10, false))),
        histogram((i) => Math.sin(gait(i, 10, true))),
        histogram((i) => actionPulse(i, 0.32)),
        histogram((i) => reloadProgress(i, 0.5)),
        histogram((i) => poses[i]),
      ],
    };
  });
  expect(result.events).toBe(true);
  expect(result.repeat).toBe(true);
  for (const n of result.bins) expect(n).toBeGreaterThan(24);
});

test("bounded nearest selection matches a full sort for dense, tied and sparse views", async ({
  page,
}) => {
  await page.goto("/drill.html");
  const pass = await page.evaluate(async () => {
    const { Nearest } = await import("/src/motion.ts" as string);
    const heap = new Nearest(160);
    for (const count of [25_000, 0, 9, 203, 160, 1_000]) {
      const ids = Array.from({ length: count }, (_, i) => count - i - 1);
      const d = (i: number) => (i * 31) % 177;
      const sorted = ids.slice().sort((a, b) => d(a) - d(b) || a - b);
      for (const k of [160, 48, 1]) {
        heap.reset(k);
        for (const i of ids) heap.add(i, d(i));
        const got = Array.from(
          heap.ids.slice(0, heap.count) as Uint32Array,
        ).sort((a, b) => d(a) - d(b) || a - b);
        if (JSON.stringify(got) !== JSON.stringify(sorted.slice(0, k)))
          return false;
      }
    }
    return true;
  });
  expect(pass).toBe(true);
});

test("formation drills keep the selected action and scrub time across view changes", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/drill.html?formation&unit=7&action=Skirmish");
  const slider = page.locator("input");
  await slider.fill("0.84");
  // Exclude the toolbar. Keyboard focus moves from the slider to the view menu.
  const frame = () =>
    page.screenshot({ clip: { x: 0, y: 150, width: 1440, height: 700 } });
  await expect(page.locator("output")).toHaveText("0.84 s");
  const before = await frame();
  await page.locator("#view").selectOption("solo");
  expect((await frame()).equals(before)).toBeFalsy();
  await page.locator("#view").selectOption("formation");
  await expect(page.locator("#action")).toHaveValue("Skirmish");
  await expect(page.locator("output")).toHaveText("0.84 s");
  expect((await frame()).equals(before)).toBe(true);
  for (let i = 0; i < 12; i++) {
    await page.locator("#unit").selectOption(String(i));
    await slider.fill("1.52");
    await expect(page.locator("output")).toHaveText("1.52 s");
  }
  expect(errors).toEqual([]);
});
