import { test, expect } from "@playwright/test";
test("troop animation changes for movement and combat and respects detail controls", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("#loading")).toBeHidden({ timeout: 45000 });
  await page.getByRole("button", { name: "Compact view", exact: true }).click();
  await expect(page.locator(".unit-detail")).toBeHidden();
  await page.getByRole("button", { name: "Compact view", exact: true }).click();
  await expect(page.locator(".unit-detail")).toBeVisible();
  const result = await page.evaluate(async () => {
    const { AnimationLayer } = await import(
      "/src/animation-layer.ts" as string
    );
    const scene = {
      children: [] as any[],
      add(...items: any[]) {
        this.children.push(...items);
      },
    };
    const layer = new AnimationLayer(scene);
    const s = new Float32Array(25012);
    s[4] = 100;
    s[16000 + 4] = 1;
    s[16000 + 16] = 1;
    s[24992 + 7] = 10;
    const pose = () => {
      layer.update(s, () => 0, false, true);
      return Array.from(scene.children[0].instanceMatrix.array.slice(0, 64));
    };
    const a = pose();
    s[24999] = 11;
    const b = pose();
    s[16004] = 0;
    s[16010] = 2;
    const melee = pose();
    s[16010] = 3;
    const fire = pose();
    layer.update(s, () => 0, false, false);
    const low = scene.children[0].visible;
    return {
      walkChanges: JSON.stringify(a) !== JSON.stringify(b),
      meleeChanges: JSON.stringify(b) !== JSON.stringify(melee),
      fireChanges: JSON.stringify(melee) !== JSON.stringify(fire),
      low,
    };
  });
  expect(result).toEqual({
    walkChanges: true,
    meleeChanges: true,
    fireChanges: true,
    low: true,
  });
});
