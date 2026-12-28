import { actionPulse, cadence, phase, stance, timing } from "./motion";
export function armSwing(
  tick: number,
  id: number,
  moving: boolean,
  running: boolean,
  state: number,
  braced: boolean,
  reduced: boolean,
  action?: number,
  stride?: number,
) {
  if (action !== undefined && action < 0)
    return reduced
      ? -0.8
      : -0.8 - actionPulse(id, 1 + action / 0.3) * (0.35 + 0.1 * stance[id]);
  if (action !== undefined && action > 0 && state === 2)
    return reduced
      ? -0.5
      : -0.2 - actionPulse(id, 1 - action / 0.4) * (1.08 + 0.22 * stance[id]);
  const rest = reduced ? 0 : stance[id] * 0.105;
  if (braced) return -0.65 + rest * 0.35;
  if (state === 2) return -0.2 + rest;
  if (state === 3) return -1.2 + rest * 0.4;
  if (state === 4)
    return reduced
      ? -0.5
      : -0.5 +
          rest +
          Math.sin(tick * (0.15 + 0.018 * timing[id]) + phase[id] * Math.PI) *
            0.21;
  if (reduced) return 0;
  if (!moving) return rest;
  return (
    (stride ??
      Math.sin(
        tick * (running ? 0.55 : 0.32) * (1 + 0.065 * cadence[id]) +
          phase[id] * Math.PI,
      )) * (running ? 0.8 : 0.4)
  );
}
export function interpolatePose(
  previous: Float32Array,
  current: Float32Array,
  out: Float32Array,
  movement: Float32Array,
  alpha: number,
) {
  out.set(current);
  for (let i = 0; i < movement.length; i++) {
    const b = i * 8;
    movement[i] = Math.hypot(
      current[b] - previous[b],
      current[b + 1] - previous[b + 1],
    );
    out[b] = previous[b] + (current[b] - previous[b]) * alpha;
    out[b + 1] = previous[b + 1] + (current[b + 1] - previous[b + 1]) * alpha;
    // A positive countdown drives strikes and a negative one drives guards.
    // Interpolate only inside a single event. A reset begins a new pose.
    const from = previous[b + 6],
      to = current[b + 6];
    if (
      (from > 0 && to >= 0 && to < from) ||
      (from < 0 && to <= 0 && to > from)
    )
      out[b + 6] = from + (to - from) * alpha;
    const delta = Math.atan2(
      Math.sin(current[b + 2] - previous[b + 2]),
      Math.cos(current[b + 2] - previous[b + 2]),
    );
    out[b + 2] = previous[b + 2] + delta * alpha;
  }
}
