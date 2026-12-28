import { publishInstances } from "./instance-upload";
import { Figures } from "./figure";
import {
  PER_SIDE,
  PER_UNIT,
  FORMATIONS,
  SOLDIERS as CAPACITY_SOLDIERS,
  META_OFFSET as CAPACITY_META,
} from "../../../packages/protocol";
import { armSwing } from "./soldier-pose";
import * as THREE from "three/webgpu";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import {
  PROJECTILE_CAP,
  PROJECTILE_OFFSET,
  UNIT_OFFSET,
  UNIT_STRIDE,
  SOLDIERS,
  UNIT_TYPES,
} from "../../../packages/protocol";
function box(w: number, h: number, d: number, x = 0, y = 0, z = 0) {
  return new THREE.BoxGeometry(w, h, d).translate(x, y, z);
}
function instances(
  geometry: THREE.BufferGeometry,
  color: string,
  count: number,
) {
  const mesh = new THREE.InstancedMesh(
    geometry,
    new THREE.MeshStandardMaterial({ color, roughness: 0.85 }),
    count > 256 ? Math.max(1001, count) : count,
  );
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  return mesh;
}
const horseGeometry = mergeGeometries([
  box(1.05, 0.85, 2, 0, 1.25, 0),
  box(0.6, 1.1, 0.55, 0, 1.8, -0.8),
  box(0.55, 0.5, 0.85, 0, 2.3, -1),
]);
const carriageGeometry = mergeGeometries([
  box(2, 0.4, 3, 0, 0.7, 0),
  box(0.3, 1.2, 1.2, -1.15, 0.65, 0),
  box(0.3, 1.2, 1.2, 1.15, 0.65, 0),
]);
const barrelGeometry = new THREE.CylinderGeometry(0.26, 0.4, 2.6, 8)
  .rotateX(Math.PI / 2)
  .translate(0, 1.1, -0.65);
const catapultGeometry = mergeGeometries([
  box(2, 0.4, 2.8, 0, 0.6, 0),
  box(0.25, 1.7, 0.4, -0.8, 1.25, 0),
  box(0.25, 1.7, 0.4, 0.8, 1.25, 0),
]);
export class BattleLayer {
  private horses = instances(horseGeometry, "#69503c", SOLDIERS);
  private spears = instances(
    new THREE.CylinderGeometry(0.035, 0.055, 3.1, 4).translate(0.55, 1.5, 0),
    "#c1ad7e",
    SOLDIERS,
  );
  private pikes = instances(
    box(0.07, 0.07, 5.2, 0.4, 1.3, -1.8),
    "#c1ad7e",
    SOLDIERS,
  );
  private swords = instances(
    mergeGeometries([
      box(0.12, 1.1, 0.08, 0.5, 1.5, 0),
      box(0.4, 0.07, 0.12, 0.5, 0.95, 0),
    ]),
    "#c5cccd",
    SOLDIERS,
  );
  private axes = instances(
    mergeGeometries([
      box(0.08, 1.4, 0.08, 0.5, 1.3, 0),
      box(0.55, 0.38, 0.15, 0.7, 1.8, 0),
    ]),
    "#a9b0a7",
    SOLDIERS,
  );
  private crossbows = instances(
    mergeGeometries([
      box(0.12, 0.12, 1.1, 0.42, 1.3, -0.3),
      box(1, 0.09, 0.12, 0.42, 1.3, -0.65),
    ]),
    "#bfa778",
    SOLDIERS,
  );
  private bows = instances(
    new THREE.TorusGeometry(0.55, 0.035, 3, 12, Math.PI)
      .rotateZ(Math.PI / 2)
      .translate(0.48, 1.2, -0.35),
    "#d6bd86",
    SOLDIERS,
  );
  private guns = instances(
    box(0.14, 0.14, 1.65, 0.38, 1.25, -0.65),
    "#544735",
    SOLDIERS,
  );
  private cannon = instances(
    mergeGeometries([carriageGeometry, barrelGeometry]),
    "#4d5754",
    FORMATIONS * Math.ceil(PER_UNIT / 6),
  );
  private catapultArms = instances(
    mergeGeometries([
      box(0.2, 3, 0.22, 0, 1, 0),
      box(0.85, 0.15, 0.85, 0, 2.4, 0),
    ]),
    "#8c6542",
    FORMATIONS * Math.ceil(PER_UNIT / 6),
  );
  private catapults = instances(
    catapultGeometry,
    "#8c6542",
    FORMATIONS * Math.ceil(PER_UNIT / 6),
  );
  private shots = instances(
    new THREE.IcosahedronGeometry(0.28, 0),
    "#ead69c",
    PROJECTILE_CAP,
  );
  private flashes = instances(
    new THREE.IcosahedronGeometry(0.5, 0),
    "#ffca75",
    SOLDIERS,
  );
  private range: THREE.Line;
  private previousTick = -1;
  private lastShots = new Float32Array(FORMATIONS);
  private lastFired = new Float32Array(FORMATIONS).fill(-10000);
  private object = new THREE.Object3D();
  private shotColors = [
    "#e8dfa9",
    "#e8dfa9",
    "#e8dfa9",
    "#ffdf99",
    "#4b4237",
    "#ef9b53",
  ].map((c) => new THREE.Color(c));
  private machines: Figures;
  constructor(scene: THREE.Scene) {
    this.machines = new Figures(scene, 24);
    for (const mesh of [
      this.horses,
      this.spears,
      this.pikes,
      this.swords,
      this.axes,
      this.bows,
      this.crossbows,
      this.guns,
      this.cannon,
      this.catapults,
      this.catapultArms,
      this.shots,
      this.flashes,
    ])
      scene.add(mesh);
    this.range = new THREE.Line(
      new THREE.BufferGeometry().setAttribute(
        "position",
        new THREE.BufferAttribute(new Float32Array(65 * 3), 3),
      ),
      new THREE.LineBasicMaterial({
        color: "#e4cc8a",
        transparent: true,
        opacity: 0.6,
        depthTest: false,
      }),
    );
    scene.add(this.range);
  }
  update(
    state: Float32Array,
    height: (x: number, z: number) => number,
    selected: Set<number>,
    ranges: number[],
    movement?: Float32Array,
    reduced = false,
    meleeModes: number[] = [],
    close?: Uint8Array,
    camera?: THREE.Vector3,
    arms?: Float32Array,
    elevation?: Float32Array,
  ) {
    let horses = 0,
      spears = 0,
      pikes = 0,
      swords = 0,
      axes = 0,
      bows = 0,
      crossbows = 0,
      guns = 0,
      cannons = 0,
      cats = 0,
      flashes = 0;
    if (state[CAPACITY_META + 7] < this.previousTick) {
      this.lastShots.fill(0);
      this.lastFired.fill(-10000);
    }
    this.previousTick = state[CAPACITY_META + 7];
    const o = this.object;
    for (let i = 0; i < SOLDIERS; i++) {
      const b = i * 8;
      if (
        close?.[i] ||
        state[b + 4] <= 0 ||
        (i >= CAPACITY_SOLDIERS / 2 &&
          state[UNIT_OFFSET + Math.floor(i / PER_UNIT) * UNIT_STRIDE + 23] ===
            0)
      )
        continue;
      const x = state[b],
        z = state[b + 1],
        angle = state[b + 2],
        kind = state[b + 5];
      o.position.set(x, elevation?.[i] ?? height(x, z), z);
      o.rotation.set(0, angle, 0);
      o.scale.set(1, 1, 1);
      o.updateMatrix();
      if (UNIT_TYPES[kind].base_kind === 1)
        this.horses.setMatrixAt(horses++, o.matrix);
      const u = UNIT_OFFSET + Math.floor(i / PER_UNIT) * UNIT_STRIDE;
      const swing =
        arms?.[i] ??
        armSwing(
          state[CAPACITY_META + 7],
          i,
          movement ? movement[i] > 0.015 : state[u + 4] > 0,
          !!state[u + 16],
          state[u + 10],
          state[u + 20] > 0,
          reduced,
          state[b + 6],
        );
      // Rotate equipment around the same shoulder pivot as the arm pose.
      const pivot = 1.6;
      o.rotation.set(swing, angle, 0, "YXZ");
      o.position.y += pivot * (1 - Math.cos(swing));
      o.position.x -= Math.sin(angle) * pivot * Math.sin(swing);
      o.position.z -= Math.cos(angle) * pivot * Math.sin(swing);
      o.updateMatrix();
      if (UNIT_TYPES[kind].base_kind <= 1) {
        if (UNIT_TYPES[kind].base_kind === 1) o.position.y += 1.4;
        o.updateMatrix();
        this.spears.setMatrixAt(spears++, o.matrix);
      }
      const weapon = meleeModes[Math.floor(i / PER_UNIT)]
        ? UNIT_TYPES[kind].sidearm
        : UNIT_TYPES[kind].weapon;
      if (weapon === "pike") this.pikes.setMatrixAt(pikes++, o.matrix);
      if (weapon === "sword" || weapon === "dagger") {
        if (weapon === "dagger") {
          o.scale.z = 0.58;
          o.updateMatrix();
        }
        this.swords.setMatrixAt(swords++, o.matrix);
      }
      if (weapon === "axe") {
        if (!UNIT_TYPES[kind].shield) {
          o.scale.set(1.2, 1.2, 1.2);
          o.updateMatrix();
        }
        this.axes.setMatrixAt(axes++, o.matrix);
      }
      if (weapon === "crossbow")
        this.crossbows.setMatrixAt(crossbows++, o.matrix);
      if (weapon === "bow") this.bows.setMatrixAt(bows++, o.matrix);
      if (UNIT_TYPES[kind].base_kind === 3) {
        this.guns.setMatrixAt(guns++, o.matrix);
        if (state[b + 6] > 0.38) {
          o.position.add(
            new THREE.Vector3(
              -Math.sin(angle) * 1.45,
              1.25,
              -Math.cos(angle) * 1.45,
            ),
          );
          o.scale.setScalar(0.45);
          o.updateMatrix();
          this.flashes.setMatrixAt(flashes++, o.matrix);
        }
      }
    }
    this.machines.begin();
    let detailed = 0;
    for (let i = 0; i < FORMATIONS; i++) {
      const b = UNIT_OFFSET + i * UNIT_STRIDE,
        kind = state[b + 5];
      if (
        (i >= PER_SIDE && state[b + 23] === 0) ||
        UNIT_TYPES[kind].category !== "siege" ||
        state[b + 6] <= 0 ||
        state[b + 10] === 7
      )
        continue;
      const x = state[b],
        z = state[b + 1],
        angle = state[b + 2];
      for (let j = 0; j < Math.ceil(state[b + 6] / 6); j++) {
        const shift = (j - (Math.ceil(state[b + 6] / 6) - 1) / 2) * 4;
        o.position.set(
          x + Math.cos(angle) * shift,
          height(x, z) + 0.1,
          z - Math.sin(angle) * shift,
        );
        o.rotation.set(0, angle, 0);
        o.scale.set(1, 1, 1);
        o.updateMatrix();
        if (state[b + 13] < this.lastShots[i]) this.lastFired[i] = -10000;
        if (state[b + 13] > this.lastShots[i])
          this.lastFired[i] = state[CAPACITY_META + 7];
        this.lastShots[i] = state[b + 13];
        const elapsed = Math.max(
          0,
          (state[CAPACITY_META + 7] - this.lastFired[i]) / 30,
        );
        const firing = state[b + 13] > 0 && state[b + 12] > 0 && elapsed < 1;
        if (
          camera &&
          detailed < 24 &&
          camera.distanceToSquared(o.position) < 90 ** 2
        ) {
          const { x, z } = o.position;
          this.machines.place(x, height(x, z), z, angle);
          this.machines.machine(
            UNIT_TYPES[kind].base_kind === 4,
            reduced ? 10 : elapsed,
            reduced ? 0 : -x * Math.sin(angle) - z * Math.cos(angle),
          );
          detailed++;
          continue;
        }
        if (UNIT_TYPES[kind].base_kind === 4) {
          const recoil =
            firing && !reduced ? Math.sin(Math.PI * elapsed) * 0.5 : 0;
          o.position.x += Math.sin(angle) * recoil;
          o.position.z += Math.cos(angle) * recoil;
          o.updateMatrix();
          this.cannon.setMatrixAt(cannons++, o.matrix);
        } else {
          this.catapults.setMatrixAt(cats, o.matrix);
          o.position.y += 1.25;
          o.rotation.set(
            -0.55 +
              (firing && !reduced ? Math.sin(Math.PI * elapsed) * 1.2 : 0),
            angle,
            0,
            "YXZ",
          );
          o.updateMatrix();
          this.catapultArms.setMatrixAt(cats++, o.matrix);
        }
      }
    }
    this.machines.end();
    let shots = 0;
    for (let i = 0; i < PROJECTILE_CAP; i++) {
      const b = PROJECTILE_OFFSET + i * 8;
      if (!state[b + 7]) break;
      const kind = state[b + 3];
      o.position.set(state[b], state[b + 1], state[b + 2]);
      o.rotation.set(0, 0, 0);
      o.scale.setScalar(
        UNIT_TYPES[kind].category === "siege"
          ? 2
          : UNIT_TYPES[kind].base_kind === 3
            ? 0.55
            : 0.75,
      );
      o.updateMatrix();
      this.shots.setMatrixAt(shots, o.matrix);
      this.shots.setColorAt(
        shots++,
        this.shotColors[
          UNIT_TYPES[kind].base_kind === 10 ? 2 : UNIT_TYPES[kind].base_kind
        ],
      );
    }
    for (const [mesh, count] of [
      [this.horses, horses],
      [this.spears, spears],
      [this.pikes, pikes],
      [this.swords, swords],
      [this.axes, axes],
      [this.bows, bows],
      [this.crossbows, crossbows],
      [this.guns, guns],
      [this.cannon, cannons],
      [this.catapults, cats],
      [this.catapultArms, cats],
      [this.shots, shots],
      [this.flashes, flashes],
    ] as const) {
      publishInstances(mesh, count);
    }

    const id = selected.values().next().value;
    this.range.visible = id !== undefined && !meleeModes[id] && ranges[id] > 0;
    if (this.range.visible && id !== undefined) {
      const b = UNIT_OFFSET + id * UNIT_STRIDE,
        x = state[b],
        z = state[b + 1],
        r = ranges[id];
      const positions = this.range.geometry.getAttribute("position");
      for (let i = 0; i < 65; i++) {
        const a = (i / 64) * Math.PI * 2,
          px = x + Math.sin(a) * r,
          pz = z + Math.cos(a) * r;
        positions.setXYZ(i, px, height(px, pz) + 0.5, pz);
      }
      positions.needsUpdate = true;
      this.range.geometry.computeBoundingSphere();
    }
  }
}
