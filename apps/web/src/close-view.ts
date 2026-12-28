import { approach, Reactions, envelope } from "../../../packages/locomotion";
import {
  actionPulse,
  timing,
  stance,
  gait,
  reloadProgress,
  Nearest,
} from "./motion";
import { armSwing } from "./soldier-pose";
import * as T from "three/webgpu";
import { Figures, limit, pulse, style } from "./figure";
import { byKey } from "./weapons";
import {
  UNIT_TYPES,
  PER_UNIT,
  SOLDIERS,
  UNIT_OFFSET,
  UNIT_STRIDE,
  META_OFFSET,
  PROJECTILE_OFFSET,
  defaultShield,
} from "../../../packages/protocol";
const budget = 160;
function contactDisc() {
  const g = new T.CircleGeometry(1, 16).rotateX(-Math.PI / 2);
  const c = new Float32Array(g.attributes.position.count * 4);
  for (let i = 0; i < g.attributes.position.count; i++)
    c.set([1, 1, 1, i === 0 ? 1 : 0], i * 4);
  g.setAttribute("color", new T.BufferAttribute(c, 4));
  return g;
}
export class CloseView {
  private reactions = new Reactions();
  private blend = new Float32Array(SOLDIERS);
  private sampled = new Float32Array(SOLDIERS).fill(-1000);
  private figures: Figures;
  private fallen = new Float32Array(SOLDIERS).fill(-1000);
  private shadows = new T.InstancedMesh(
    contactDisc(),
    new T.MeshBasicMaterial({
      color: 0x171219,
      transparent: true,
      opacity: 0.68,
      vertexColors: true,
      depthWrite: false,
    }),
    budget,
  );
  private frustum = new T.Frustum();
  private matrix = new T.Matrix4();
  private bound = new T.Sphere(new T.Vector3(), 3.5);
  readonly stride = new Float32Array(SOLDIERS);
  readonly arm = new Float32Array(SOLDIERS);
  private travel = new Float64Array(SOLDIERS);
  private last = new Float32Array(2 * SOLDIERS);
  private lastTick = -1;
  private nearest = new Nearest(budget);
  // The other layers skip both detailed and out-of-view slots.
  // 0 = simplified, 1 = detailed, 2 = outside the camera.
  mask = new Uint8Array(SOLDIERS);
  elevation = new Float32Array(SOLDIERS);
  nearby = 0;
  carts = new Set<number>();
  constructor(scene: T.Scene) {
    this.figures = new Figures(scene, budget);
    this.shadows.frustumCulled = false;
    scene.add(this.shadows);
  }
  update(
    camera: T.PerspectiveCamera,
    s: Float32Array,
    height: (x: number, z: number) => number,
    motion: Float32Array,
    reduced: boolean,
    low: boolean,
    keys: number[],
    melee: number[],
    shields: number[],
    hits: Float32Array,
    contact: number[],
  ) {
    const tick = s[META_OFFSET + 7],
      f = this.figures;
    const reset = this.lastTick < 0 || this.lastTick > tick;
    if (reset) {
      this.fallen.fill(-1000);
      this.travel.fill(0);
      this.sampled.fill(-1000);
      this.reactions.reset();
    }
    if (!reduced)
      this.reactions.incoming(s, PROJECTILE_OFFSET, tick, height, META_OFFSET);
    this.nearest.reset(low ? 48 : budget);
    f.begin();
    this.shadows.count = 0;
    camera.updateMatrixWorld();
    this.frustum.setFromProjectionMatrix(
      this.matrix.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
      camera.coordinateSystem,
    );
    for (let i = 0; i < SOLDIERS; i++) {
      const b = i * 8,
        u = UNIT_OFFSET + Math.floor(i / PER_UNIT) * UNIT_STRIDE;
      const wasNear = this.mask[i] === 1;
      this.mask[i] = 0;
      if (i >= SOLDIERS / 2 && !s[u + 23]) continue;
      if (s[b + 4] <= 0) {
        if (reduced || s[b + 7] || reset) continue;
        if (wasNear && this.fallen[i] < 0) {
          this.fallen[i] = tick;
          this.reactions.mark(s[b], s[b + 1], tick, 1);
        }
        if (tick - this.fallen[i] >= 150) continue;
      } else this.fallen[i] = -1000;
      const x = s[b],
        z = s[b + 1],
        dx = x - camera.position.x,
        dz = z - camera.position.z;
      if (!reset && tick !== this.lastTick && motion[i] > 0.015)
        this.travel[i] += Math.min(
          1,
          Math.hypot(x - this.last[2 * i], z - this.last[2 * i + 1]),
        );
      this.last[2 * i] = x;
      this.last[2 * i + 1] = z;

      const y = height(x, z),
        d = dx * dx + dz * dz + (camera.position.y - y) ** 2;
      this.elevation[i] = y;
      this.bound.center.set(x, y + 1, z);
      this.bound.radius = UNIT_TYPES[s[b + 5]].base_kind === 6 ? 5.8 : 3.7;
      if (!this.frustum.intersectsSphere(this.bound)) {
        this.mask[i] = 2;
        continue;
      }
      const moving = motion[i] > 0.015;
      const mounted = UNIT_TYPES[s[b + 5]].category === "cavalry";
      const stride =
        moving && !reduced ? Math.sin(gait(i, this.travel[i], mounted)) : 0;
      this.stride[i] = stride;
      this.arm[i] = armSwing(
        tick,
        i,
        moving,
        !!s[u + 16],
        s[u + 10],
        !!(contact[Math.floor(i / PER_UNIT)] & 1),
        reduced,
        s[b + 6],
        stride,
      );
      if (d <= (low ? 38 : 90) ** 2)
        this.nearest.add(i, d + (s[b + 4] <= 0 ? 250 : 0));
    }
    this.lastTick = tick;
    this.nearby = this.nearest.count;
    for (let j = 0; j < this.nearby; j++) {
      const i = this.nearest.ids[j],
        b = i * 8,
        id = Math.floor(i / PER_UNIT),
        u = UNIT_OFFSET + id * UNIT_STRIDE;
      const type = UNIT_TYPES[s[b + 5]],
        state = s[u + 10],
        secondary = !!melee[id];
      const rating = byKey.get(keys[id * 2 + Number(secondary)]);
      const weapon =
        type.category === "siege"
          ? type.weapon
          : style(
              rating?.family ?? "",
              secondary ? (type.sidearm ?? "sword") : type.weapon,
            );
      const kit = secondary
        ? style(byKey.get(keys[id * 2])?.family ?? "", type.weapon)
        : weapon;
      const mount =
        type.category === "cavalry"
          ? this.carts.has(id)
            ? "chariot"
            : "horse"
          : "foot";
      const action = s[b + 6],
        ranged = type.range > 0 && !secondary && state !== 2;
      const cycle = rating?.stats.cycle || type.reload || 1;
      const progress = ranged ? reloadProgress(i, 1 - s[u + 12] / cycle) : 1;
      const load = ranged ? pulse(progress) : 0;
      const x = s[b],
        z = s[b + 1],
        y = this.elevation[i];
      const falling = s[b + 4] <= 0;
      const fall = falling
        ? limit((tick - this.fallen[i]) / (18 + 5 * timing[i]))
        : 0;
      const scale = mount === "chariot" ? 0.52 : 1;
      this.matrix
        .makeRotationY(s[b + 2])
        .scale(
          this.bound.center.set(0.68, 0.01, mount === "foot" ? 0.62 : 1.62),
        )
        .setPosition(x + 0.13, y + 0.035, z - 0.07);
      this.shadows.setMatrixAt(this.shadows.count++, this.matrix);
      // Aim toward the assigned formation, bounded by the current facing.
      // No opposing soldier lookup or weapon collision tests.
      const target = s[u + 11];
      let yaw = s[b + 2];
      if (
        !falling &&
        !reduced &&
        target >= 0 &&
        (state === 2 || state === 3 || state === 4)
      ) {
        const t = UNIT_OFFSET + target * UNIT_STRIDE;
        if (s[t + 6] > 0 && (target < SOLDIERS / (2 * PER_UNIT) || s[t + 23])) {
          const dx = x - s[t],
            dz = z - s[t + 1];
          const side = dx * Math.cos(yaw) - dz * Math.sin(yaw);
          const forward = dx * Math.sin(yaw) + dz * Math.cos(yaw);
          if (forward > 0)
            yaw += Math.max(-0.42, Math.min(0.42, Math.atan2(side, forward)));
        }
      }
      if (!reduced)
        yaw +=
          stance[i] *
          (falling
            ? fall * 0.92
            : state === 6
              ? 0.15
              : state === 2
                ? 0.12
                : 0.035);
      f.place(x, y, z, yaw, scale, fall * fall);

      const moving = !falling && motion[i] > 0.015;
      const elapsed = tick - this.sampled[i];
      this.blend[i] = approach(this.blend[i], Number(moving), elapsed);
      this.sampled[i] = tick;
      f.draw({
        id: i,
        seconds: tick / 30,
        kit,
        rigged:
          !low &&
          (kit === "bow" ||
            kit === "crossbow" ||
            mount !== "foot" ||
            (!type.range &&
              type.load === "heavy" &&
              type.category === "infantry")),
        attackPhase: 1 - action / 0.4,
        travel: reduced ? 0 : this.travel[i] / scale,
        moving,
        movement: this.blend[i],
        alarm: falling ? 0 : this.reactions.response(x, z, tick, stance[i]),
        recovery: ranged
          ? 0
          : envelope(
              (1 - action / 0.4 - 0.48 - 0.255 * timing[i]) /
                (0.52 - 0.255 * timing[i]),
              0.5,
            ),
        run: !!s[u + 16] || state === 6,
        weapon,
        mount: falling ? "foot" : mount,
        shield:
          mount === "chariot" ? 0 : (shields[id] ?? defaultShield(s[b + 5])),
        two: type.base_kind === 9,
        brace: !!(contact[id] & 1) && (weapon === "spear" || weapon === "pike"),
        rout: state === 6,
        tired: limit(s[u + 8] / 100),
        strike: ranged ? 0 : actionPulse(i, 1 - action / 0.4),
        guard: actionPulse(i, 1 + action / 0.3),
        recoil: ranged ? limit((action - 0.2) / 0.35) : 0,
        load,
        cycle: progress,
        aim:
          !!(contact[id] & 2) ||
          state === 2 ||
          state === 3 ||
          state === 4 ||
          state === 8,
        hit: actionPulse(i, (tick - hits[i]) / 8),
        reduced,
        enemy: i >= SOLDIERS / 2,
      });
      this.mask[i] = 1;
    }
    this.shadows.instanceMatrix.needsUpdate = true;
    f.end();
  }
}
