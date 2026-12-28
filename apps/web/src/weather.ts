import * as THREE from "three/webgpu";
import rules from "../../../content/weather.json";
export { rules };
export const levels = ["Off", "Light", "Medium", "Heavy"];
export function sight(w: number[]) {
  return Math.min(
    rules.rain_sight[w[0]],
    rules.fog_sight[w[2]],
    rules.snow_sight[w[3]],
  );
}
export function moveFactor(w: number[], category: string) {
  const weight = category === "cavalry" ? 1.5 : category === "siege" ? 2 : 1;
  return Math.max(0.4, 1 - weight * rules.snow_slow[w[3]]);
}
export class WeatherLayer {
  private rainGeometry = new THREE.BufferGeometry();
  private snowGeometry = new THREE.BufferGeometry();
  private rain: THREE.LineSegments;
  private snow: THREE.Points;
  constructor(private scene: THREE.Scene) {
    this.rainGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(1600 * 6), 3),
    );
    this.snowGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(1600 * 3), 3),
    );
    this.rain = new THREE.LineSegments(
      this.rainGeometry,
      new THREE.LineBasicMaterial({
        color: "#c9dce6",
        transparent: true,
        opacity: 0.45,
      }),
    );
    this.snow = new THREE.Points(
      this.snowGeometry,
      new THREE.PointsMaterial({
        color: "#f6fbff",
        size: 0.5,
        transparent: true,
        opacity: 0.85,
      }),
    );
    this.rain.frustumCulled = false;
    this.snow.frustumCulled = false;
    scene.add(this.rain, this.snow);
  }
  update(w: number[], tick: number, reduced = false) {
    const fog = this.scene.fog as THREE.FogExp2;
    fog.density = 0.0008 + w[2] * 0.00035 + w[3] * 0.00008 + w[0] * 0.00004;
    fog.color.set(w[3] ? "#ccd7df" : w[0] ? "#98a7ae" : "#aebbb1");
    if (reduced) {
      this.rain.visible = false;
      this.snow.visible = false;
      return;
    }
    const t = tick / 30;
    const vector = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ][w[4]];
    const dx = vector[0] * w[1] * 2,
      dz = vector[1] * w[1] * 2;
    const wrap = (n: number, size: number) => ((n % size) + size) % size;
    for (const [geometry, level, fall] of [
      [this.rainGeometry, w[0], 24],
      [this.snowGeometry, w[3], 3],
    ] as const) {
      const count = level * 500;
      geometry.setDrawRange(0, count * (fall === 24 ? 2 : 1));
      const positions = geometry.getAttribute(
        "position",
      ) as THREE.BufferAttribute;
      for (let i = 0; i < count; i++) {
        const x = wrap(i * 73.37 + dx * t, 360) - 180,
          z = wrap(i * 47.71 + dz * t, 360) - 180,
          y = wrap(i * 13.13 - fall * t, 55);
        if (fall === 24) {
          positions.setXYZ(i * 2, x, y, z);
          positions.setXYZ(i * 2 + 1, x - dx * 0.08, y + 2, z - dz * 0.08);
        } else positions.setXYZ(i, x + Math.sin(t + i) * 0.6, y, z);
      }
      positions.needsUpdate = true;
    }
    if (!w[0] && w[1]) {
      const p = this.rainGeometry.getAttribute(
        "position",
      ) as THREE.BufferAttribute;
      this.rainGeometry.setDrawRange(0, w[1] * 100 * 2);
      for (let i = 0; i < w[1] * 100; i++) {
        const x = wrap(i * 73.37 + vector[0] * t * 20, 360) - 180,
          z = wrap(i * 47.71 + vector[1] * t * 20, 360) - 180,
          y = 4 + (i % 12);
        p.setXYZ(i * 2, x, y, z);
        p.setXYZ(i * 2 + 1, x - vector[0] * 3, y, z - vector[1] * 3);
      }
      p.needsUpdate = true;
    }
    (this.rain.material as THREE.LineBasicMaterial).opacity = w[0]
      ? 0.45
      : 0.15;
    this.rain.visible = w[0] > 0 || w[1] > 0;
    this.snow.visible = w[3] > 0;
  }
}
