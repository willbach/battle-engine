import { test, expect } from "@playwright/test";

test("zoom transitions keep positions and colors without duplicate soldiers", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("#loading")).toBeHidden({ timeout: 45000 });
  const result = await page.evaluate(async () => {
    const { AnimationLayer } = await import(
      "/src/animation-layer.ts" as string
    );
    const { publishInstances } = await import(
      "/src/instance-upload.ts" as string
    );
    const scene = {
      children: [] as any[],
      add(...items: any[]) {
        for (const mesh of items) mesh.parent = this;
        this.children.push(...items);
      },
    };
    new AnimationLayer(scene);
    const full = scene.children[0];
    const siblings = () =>
      scene.children.filter((m) => m.geometry === full.geometry);
    const frames = [2048, 2049, 0, 1, 4000, 2].map((n, i) => {
      full.instanceMatrix.array[12] = i;
      full.setColorAt(0, full.material.color);
      full.instanceColor.array[0] = i / 8;
      publishInstances(full, n);
      return siblings()
        .filter((m) => m.visible)
        .map((m) => [
          m.count,
          m === full,
          m.instanceMatrix.array[12],
          m.instanceColor.array[0],
        ]);
    });
    return { frames, buffers: siblings().length };
  });
  expect(result).toEqual({
    frames: [
      [[2048, false, 0, 0]],
      [[2049, true, 1, 1 / 8]],
      [],
      [[1, false, 3, 3 / 8]],
      [[4000, true, 4, 4 / 8]],
      [[2, false, 5, 5 / 8]],
    ],
    buffers: 2,
  });
});
