import { test, expect } from "@playwright/test";
test("render poses interpolate across angle wrap and remain stable when paused", async ({
  page,
}) => {
  await page.goto("/");
  const result = await page.evaluate(async () => {
    const { interpolatePose } = await import("/src/soldier-pose.ts" as string);
    const a = new Float32Array(8),
      b = new Float32Array(8),
      out = new Float32Array(8),
      motion = new Float32Array(1);
    a[2] = Math.PI - 0.1;
    b[2] = -Math.PI + 0.1;
    b[0] = 10;
    interpolatePose(a, b, out, motion, 0.5);
    const mid = Array.from(out);
    interpolatePose(b, b, out, motion, 1);
    return { mid, stopped: motion[0], end: out[0] };
  });
  expect(result.mid[0]).toBe(5);
  expect(Math.abs(result.mid[2])).toBeCloseTo(Math.PI);
  expect(result.stopped).toBe(0);
  expect(result.end).toBe(10);
});

test("action timers move smoothly without crossing strike or guard boundaries", async ({
  page,
}) => {
  await page.goto("/drill.html");
  const timers = await page.evaluate(async () => {
    const { interpolatePose } = await import("/src/soldier-pose.ts" as string);
    const a = new Float32Array(8),
      b = new Float32Array(8),
      out = new Float32Array(8);
    return [
      [0.36, 0.32],
      [-0.2, -0.16],
      [0.04, 0],
      [0, 0.4],
      [0.01, 0.4],
      [-0.12, 0.4],
      [0.16, -0.3],
    ].map(([from, to]) => {
      a[6] = from;
      b[6] = to;
      interpolatePose(a, b, out, new Float32Array(1), 0.5);
      return +out[6].toFixed(3);
    });
  });
  expect(timers).toEqual([0.34, -0.18, 0.02, 0.4, 0.4, 0.4, -0.3]);
});
