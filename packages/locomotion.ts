// Reuse one sample per rig. Forward is local -Z. Rates are radians per metre.
const tau = 2 * Math.PI;
export class Step {
  z = 0;
  lift = 0;
  sample(angle: number, rate: number, support: number, height: number) {
    const t = angle / tau - Math.floor(angle / tau);
    const swing = Math.max(0, (t - support) / (1 - support));
    // Keep the planted foot fixed in world space. Match velocity at toe-off
    // and touchdown, including the short arc beyond the support interval.
    this.z = ((t - support / 2 - swing * swing * (3 - 2 * swing)) * tau) / rate;
    this.lift = height * 16 * swing * swing * (1 - swing) * (1 - swing);
    return this;
  }
  hoof(angle: number, side: number, end: number, run: boolean, rate: number) {
    // Hind pair leads the fore pair. The last forefoot leaves before suspension.
    const delay = run
      ? (end < 0 ? 0.39 : 0) + (side < 0 ? 0.15 : 0)
      : (end < 0 ? 0.25 : 0) + (side < 0 ? 0.5 : 0);
    return this.sample(
      angle - tau * delay,
      rate,
      run ? 0.25 : 0.55,
      run ? 0.39 : 0.21,
    );
  }
}

export function approach(current: number, target: number, ticks: number) {
  return (
    current + (target - current) * (1 - Math.exp(-Math.max(0, ticks) * 0.37))
  );
}

export function envelope(t: number, peak: number) {
  if (t <= 0 || t >= 1) return 0;
  const u = t < peak ? t / peak : (1 - t) / (1 - peak);
  return u * u * (3 - 2 * u);
}

// One event per 3 m cell. Query only detailed figures. Never modify combat state.
export class Reactions {
  private when = new Float32Array(128 * 128).fill(-1000);
  private strength = new Float32Array(128 * 128);
  private last = -1;
  reset() {
    this.when.fill(-1000);
    this.last = -1;
  }
  private cell(x: number, z: number) {
    return 64 + Math.floor(x / 3) + 128 * (64 + Math.floor(z / 3));
  }
  mark(x: number, z: number, tick: number, power: number) {
    if (Math.abs(x) >= 189 || Math.abs(z) >= 189) return;
    const c = this.cell(x, z);
    if (tick - this.when[c] < 14 && power <= this.strength[c]) return;
    this.when[c] = tick;
    this.strength[c] = power;
  }
  incoming(
    shots: Float32Array,
    offset: number,
    tick: number,
    height: (x: number, z: number) => number,
    end = shots.length,
  ) {
    if (tick < this.last) this.reset();
    if (tick - this.last < 1) return;
    this.last = tick;
    for (let i = offset; i + 7 < end && shots[i + 7]; i += 8) {
      if (shots[i + 5] < 0.5 * (shots[i + 6] - 0.25)) continue;
      const x = shots[i],
        z = shots[i + 2];
      if (shots[i + 1] - height(x, z) < 2.8) this.mark(x, z, tick, 0.55);
    }
  }
  response(x: number, z: number, tick: number, bias: number) {
    if (Math.abs(x) >= 189 || Math.abs(z) >= 189) return 0;
    const c = this.cell(x, z),
      age = tick - this.when[c] - (1 + bias) * 2;
    return envelope(age / 12, 0.27) * this.strength[c] * (0.76 + 0.23 * bias);
  }
}
