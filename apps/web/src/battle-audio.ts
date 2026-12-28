import {
  FORMATIONS,
  PER_SIDE,
  PER_UNIT,
  UNIT_TYPES,
  UNIT_OFFSET as U,
  UNIT_STRIDE as S,
  META_OFFSET as M,
} from "../../../packages/protocol";
/** Procedural sound with a fixed voice budget. No audio runs before user input. */
export class BattleAudio {
  private context: AudioContext | null = null;
  private voices = 0;
  private lastStep = 0;
  private noise: AudioBuffer | null = null;
  constructor(private settings: () => { enabled: boolean; volume: number }) {}
  play(
    kind: "foot" | "hoof" | "arrow" | "gun" | "siege" | "shield" | "order",
    x = 0,
  ) {
    const settings = this.settings();
    if (!settings.enabled || settings.volume <= 0 || this.voices >= 12) return;
    const c = (this.context ??= new AudioContext());
    void c.resume();
    if (!this.noise) {
      this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const a = this.noise.getChannelData(0);
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    }
    const length = {
      foot: 0.07,
      hoof: 0.12,
      arrow: 0.2,
      gun: 0.3,
      siege: 0.65,
      shield: 0.18,
      order: 0.16,
    }[kind];
    const gain = c.createGain(),
      pan = c.createStereoPanner(),
      filter = c.createBiquadFilter();
    const tonal = kind === "order" || kind === "shield" || kind === "hoof";
    const source = tonal ? c.createOscillator() : c.createBufferSource();
    if (source instanceof OscillatorNode) {
      source.type = kind === "shield" ? "square" : "triangle";
      source.frequency.setValueAtTime(
        kind === "order" ? 480 : kind === "shield" ? 740 : 130,
        c.currentTime,
      );
      source.frequency.exponentialRampToValueAtTime(
        kind === "order" ? 360 : 60,
        c.currentTime + length,
      );
    } else source.buffer = this.noise;
    filter.type = "lowpass";
    filter.frequency.value = {
      foot: 300,
      hoof: 500,
      arrow: 2600,
      gun: 1800,
      siege: 400,
      shield: 3000,
      order: 1500,
    }[kind];
    gain.gain.setValueAtTime(
      settings.volume * (kind === "siege" ? 0.24 : 0.1),
      c.currentTime,
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + length);
    pan.pan.value = Math.max(-0.9, Math.min(0.9, x / 160));
    source.connect(filter).connect(gain).connect(pan).connect(c.destination);
    this.voices++;
    source.onended = () => {
      this.voices--;
      source.disconnect();
      filter.disconnect();
      gain.disconnect();
      pan.disconnect();
    };
    source.start();
    source.stop(c.currentTime + length);
  }
  update(s: Float32Array, previous: Float32Array | null, speed: number) {
    if (!previous || speed === 0 || s[M] !== 1 || s[M + 7] <= previous[M + 7])
      return;
    let events = 0;
    for (let id = 0; id < FORMATIONS && events < 3; id++) {
      const b = U + id * S;
      if (id >= PER_SIDE && !s[b + 23]) continue;
      if (s[b + 13] > previous[b + 13]) {
        const t = UNIT_TYPES[s[b + 5]];
        this.play(
          t.category === "siege"
            ? "siege"
            : t.weapon === "matchlock"
              ? "gun"
              : "arrow",
          s[b],
        );
        events++;
      }
    }
    if (performance.now() - this.lastStep > 300) {
      // Rotate the sample so a large army does not create one voice per soldier.
      const start = Math.floor(s[M + 7] / 9) % FORMATIONS;
      for (let n = 0; n < FORMATIONS; n++) {
        const id = (start + n) % FORMATIONS,
          b = U + id * S;
        if (!s[b + 6] || (id >= PER_SIDE && !s[b + 23])) continue;
        const moved =
          Math.hypot(s[b] - previous[b], s[b + 1] - previous[b + 1]) > 0.005;
        if (moved) {
          this.play(
            UNIT_TYPES[s[b + 5]].category === "cavalry" ? "hoof" : "foot",
            s[b],
          );
          break;
        }
      }
      for (let i = 0; i < s.length && i < FORMATIONS * PER_UNIT; i++) {
        const b = i * 8,
          u = U + Math.floor(i / PER_UNIT) * S;
        if (i / PER_UNIT >= PER_SIDE && !s[u + 23]) continue;
        if (s[b + 6] < 0 && previous[b + 6] >= 0) {
          this.play("shield", s[b]);
          break;
        }
      }
      this.lastStep = performance.now();
    }
  }
}
