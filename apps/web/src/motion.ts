import { SOLDIERS } from "../../../packages/protocol";

// Stable slot traits. Never advance the simulation RNG or depend on render order.
function trait(salt: number) {
  const data = new Float32Array(SOLDIERS);
  for (let i = 0; i < data.length; i++) {
    let n = Math.imul(i + 1, 0x9e3779b1) ^ salt;
    n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
    n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
    data[i] = ((n ^ (n >>> 16)) >>> 0) / 2147483648 - 1;
  }
  return data;
}
export const phase = trait(17),
  cadence = trait(577),
  stance = trait(3167),
  timing = trait(8171);

// Different peaks inside the same simulation event. Both endpoints stay fixed.
export function actionPulse(id: number, progress: number) {
  if (progress <= 0 || progress >= 1) return 0;
  const peak = 0.48 + 0.255 * timing[id];
  const t = progress < peak ? progress / peak : (1 - progress) / (1 - peak);
  return t * t * (3 - 2 * t);
}
export function reloadProgress(id: number, t: number) {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return t + 0.91 * timing[id] * t * (1 - t);
}
export function gait(id: number, distance: number, mounted: boolean) {
  return (
    phase[id] * Math.PI +
    distance * (mounted ? 1.98 : 4.15) * (1 + 0.065 * cadence[id])
  );
}

export { Nearest } from "../../../packages/rigs/nearest";
