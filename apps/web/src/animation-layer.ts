import { publishInstances } from "./instance-upload";
import {
  PER_SIDE,
  PER_UNIT,
  FORMATIONS,
  SOLDIERS as CAPACITY_SOLDIERS,
  META_OFFSET as CAPACITY_META,
} from "../../../packages/protocol";
import { gait } from "./motion";
import { armSwing } from "./soldier-pose";
import * as THREE from "three/webgpu";
import {
  SOLDIERS,
  UNIT_TYPES,
  UNIT_OFFSET as U,
  UNIT_STRIDE as S,
  META_OFFSET as M,
} from "../../../packages/protocol";
export class AnimationLayer {
  private limbs = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.18, 0.7, 0.2).translate(0, -0.35, 0),
    new THREE.MeshStandardMaterial({ color: "#8b795b" }),
    SOLDIERS * 4,
  );
  private fallen = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.65, 0.25, 1.6),
    new THREE.MeshStandardMaterial({ color: "#64574c" }),
    SOLDIERS,
  );
  private horseLegs = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.2, 1.1, 0.25).translate(0, -0.55, 0),
    new THREE.MeshStandardMaterial({ color: "#69503c" }),
    SOLDIERS * 4,
  );
  private old = new Float32Array(SOLDIERS);
  private death = new Float32Array(SOLDIERS).fill(-1000);
  private where = new Float32Array(SOLDIERS * 3);
  private object = new THREE.Object3D();
  private tick = 0;

  constructor(scene: THREE.Scene) {
    scene.add(this.limbs, this.fallen, this.horseLegs);
    this.horseLegs.frustumCulled = false;
    this.limbs.frustumCulled = false;
    this.fallen.frustumCulled = false;
  }
  update(
    s: Float32Array,
    height: (x: number, z: number) => number,
    reduced: boolean,
    detail: boolean,
    movement?: Float32Array,
    close?: Uint8Array,
    elevation?: Float32Array,
    strides?: Float32Array,
    arms?: Float32Array,
  ) {
    const tick = s[M + 7];
    if (tick < this.tick) {
      this.death.fill(-1000);
      this.old.fill(0);
    }
    this.tick = tick;
    let fallenCount = 0,
      limbCount = 0,
      horseCount = 0;
    const o = this.object;
    for (let i = 0; i < SOLDIERS; i++) {
      const b = i * 8,
        u = U + Math.floor(i / PER_UNIT) * S,
        alive = s[b + 4] > 0,
        visible = i < CAPACITY_SOLDIERS / 2 || s[u + 23] > 0;
      if (!alive && this.old[i] > 0 && visible && !s[b + 7]) {
        this.death[i] = tick;
        this.where.set([s[b], s[b + 1], s[b + 2]], i * 3);
      }
      this.old[i] = s[b + 4];
      const active = alive && visible && !close?.[i],
        state = s[u + 10],
        moving = movement ? movement[i] > 0.015 : s[u + 4] > 0;
      const mounted = active && UNIT_TYPES[s[b + 5]].category === "cavalry";
      const running = !!s[u + 16];
      const stride =
        active && moving && !reduced
          ? (strides?.[i] ??
            Math.sin(gait(i, tick * (running ? 0.132 : 0.077), mounted)))
          : 0;
      const rightArm =
        active && detail
          ? (arms?.[i] ??
            armSwing(
              tick,
              i,
              moving,
              running,
              state,
              s[u + 20] > 0,
              reduced,
              s[b + 6],
              stride,
            ))
          : 0;
      for (let limb = 0; active && limb < (detail ? 4 : 2); limb++) {
        o.scale.setScalar(1);
        const side = limb % 2 ? 1 : -1,
          arm = limb >= 2;
        const swing = arm
          ? side === 1
            ? rightArm
            : state === 1 && !mounted
              ? -rightArm
              : rightArm * 0.55
          : mounted
            ? 0.25
            : -side * stride * (running ? 0.8 : 0.4);
        o.rotation.set(swing, s[b + 2], 0, "YXZ");
        const dx = side * (arm ? 0.45 : 0.2),
          dz = 0;
        o.position.set(
          s[b] + dx * Math.cos(s[b + 2]) + dz * Math.sin(s[b + 2]),
          (elevation?.[i] ?? height(s[b], s[b + 1])) +
            (arm ? 1.6 : 0.7) +
            (UNIT_TYPES[s[b + 5]].category === "cavalry" ? 1.4 : 0),
          s[b + 1] - dx * Math.sin(s[b + 2]) + dz * Math.cos(s[b + 2]),
        );
        o.updateMatrix();
        this.limbs.setMatrixAt(limbCount++, o.matrix);
      }
      if (active && UNIT_TYPES[s[b + 5]].category === "cavalry")
        for (let leg = 0; leg < 4; leg++) {
          const dx = leg % 2 ? 0.37 : -0.37,
            dz = leg < 2 ? -0.65 : 0.65;
          const swing = stride * (leg === 0 || leg === 3 ? 0.65 : -0.65);
          o.scale.setScalar(1);
          o.rotation.set(swing, s[b + 2], 0, "YXZ");
          o.position.set(
            s[b] + dx * Math.cos(s[b + 2]) + dz * Math.sin(s[b + 2]),
            (elevation?.[i] ?? height(s[b], s[b + 1])) + 1.1,
            s[b + 1] - dx * Math.sin(s[b + 2]) + dz * Math.cos(s[b + 2]),
          );
          o.updateMatrix();
          this.horseLegs.setMatrixAt(horseCount++, o.matrix);
        }
      const show =
        tick - this.death[i] < 150 && !alive && !close?.[i] && visible;
      if (!show || reduced) continue;
      o.scale.setScalar(show ? 1 : 0);
      const x = this.where[i * 3],
        z = this.where[i * 3 + 1];
      const fall = Math.min(1, Math.max(0, (tick - this.death[i]) / 18));
      o.position.set(x, height(x, z) + 0.13 + (1 - fall) * 0.8, z);
      o.rotation.set(((1 - fall) * Math.PI) / 2, this.where[i * 3 + 2], 0);
      o.updateMatrix();
      this.fallen.setMatrixAt(fallenCount++, o.matrix);
    }
    publishInstances(this.fallen, fallenCount);
    publishInstances(this.limbs, limbCount);
    publishInstances(this.horseLegs, horseCount);
  }
}
