import { PoseBatches } from "./instances";
import { model } from "./mount";
import visibility from "./occlusion.json";
import { atlasU, atlasV, tile, maps } from "./textures";
import * as T from "three";
import { humanMesh } from "./human-mesh";
import knight from "./knight.json";
import horse from "./horse.json";
import captures from "./human.json";

// Each renderer uses its own small pool. Only the geometry and clip samples
// are shared. No animation mixer, skeleton traversal or file load per soldier.
function bytes(data: string) {
  const raw = atob(data),
    out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}
const floats = (data: string) => new Float32Array(bytes(data).buffer);
const humanBones = [...knight.names, "HemL", "HemR"];
const joints = Object.fromEntries(humanBones.map((key, i) => [key, i]));
function texturedMount() {
  const geo = model(horse),
    p = geo.attributes.position,
    n = geo.attributes.normal;
  // Project along the horse's flank in the bind pose. The skin carries
  // the coordinates with it during the gait.
  const uv = new T.BufferAttribute(new Float32Array(p.count * 2), 2);
  geo.computeBoundingBox();
  const bounds = geo.boundingBox!,
    span = bounds.getSize(new T.Vector3());
  for (let i = 0; i < p.count; i++) {
    const u = (p.getZ(i) - bounds.min.z) / span.z,
      v = (p.getY(i) - bounds.min.y) / span.y;
    uv.setXY(
      i,
      atlasU(
        tile.coat,
        0.86 * u + (0.14 * (p.getX(i) - bounds.min.x)) / span.x,
      ),
      atlasV(tile.coat, v),
    );
  }
  // Bay points, dark muzzle and a lighter barrel. Shade only coat vertices,
  // leaving the eyes, metal bit, leather and hooves untouched.
  const coat = geo.attributes.color;
  for (let i = 0; i < p.count; i++) {
    if (coat.getX(i) < 0.14 || coat.getZ(i) > 0.05) continue;
    const y = p.getY(i),
      z = p.getZ(i);
    const points = T.MathUtils.smoothstep(y, 0.21, 0.97);
    const nose = T.MathUtils.smoothstep(z, -1.58, -1.34);
    const shade =
      (0.22 + 0.78 * points) * (0.36 + 0.64 * nose) * (0.88 + 0.21 * n.getY(i));
    coat.setXYZ(
      i,
      coat.getX(i) * shade,
      coat.getY(i) * shade,
      coat.getZ(i) * shade,
    );
  }
  geo.setAttribute("uv", uv);
  return geo;
}
const armies = [
    humanMesh(false, joints, "plate"),
    humanMesh(true, joints, "plate"),
  ],
  mount = texturedMount();
const clips = {
  Idle: floats(horse.clips.Idle),
  Walk: floats(horse.clips.Walk),
  Gallop: floats(horse.clips.Gallop),
};
const rest = knight.names.map((_, i) =>
  new T.Vector3().fromArray(knight.rest, i * 3),
);
const bows = [humanMesh(false, joints, "bow"), humanMesh(true, joints, "bow")];
const crossbows = [
  humanMesh(false, joints, "crossbow"),
  humanMesh(true, joints, "crossbow"),
];
// Bake contact shading into the shared vertex tint once. The rest-pose
// occlusion follows skinning. It does not depend on the camera or army size.
mount.name = "Horse";
function shadeMesh(mesh: T.BufferGeometry) {
  const levels = bytes(visibility[mesh.name as keyof typeof visibility]);
  const c = mesh.attributes.color;
  if (levels.length !== c.count)
    throw Error("Rebake occlusion for " + mesh.name);
  for (let i = 0; i < c.count; i++) {
    const v = levels[i] / 255;
    c.setXYZ(i, c.getX(i) * v, c.getY(i) * v, c.getZ(i) * v);
  }
}
for (const mesh of [...armies, ...bows, ...crossbows, mount]) shadeMesh(mesh);
// Each variant is shared by all soldiers on a side. Only build requested kits.
function uniform(enemy: boolean, kit: string, id: number) {
  const type =
    kit === "bow" ? "bow" : kit === "crossbow" ? "crossbow" : "plate";
  const pool = type === "bow" ? bows : type === "crossbow" ? crossbows : armies;
  const slot = +enemy + 2 * (Math.imul(id, 0x9e3779b1) >>> 30);
  if (!pool[slot]) {
    const mesh = humanMesh(enemy, joints, type, slot >> 1);
    shadeMesh(mesh);
    pool[slot] = mesh;
  }
  return pool[slot];
}
const tau = 2 * Math.PI;
function sample(track: number[][], t: number, out: Float32Array, loop = false) {
  const f = Math.min(32, Math.max(0, t * 32)),
    k = Math.min(31, Math.floor(f));
  // Hermite interpolation keeps velocity continuous at pose boundaries.
  const a = track[k],
    b = track[k + 1],
    prev = track[k ? k - 1 : loop ? 31 : 0],
    next = track[k === 31 ? (loop ? 1 : 32) : k + 2];
  const u = f - k,
    s = u * u * (3 - 2 * u),
    v = u * (1 - u) * 0.5;
  for (let j = 0; j < out.length; j++)
    out[j] =
      a[j] +
      (b[j] - a[j]) * s +
      v * ((1 - u) * (b[j] - prev[j]) - u * (next[j] - a[j]));
}
// Root translation belongs to the simulation. The retained markers are
// hip heave, torso sway/lean/roll/twist, then both ankles and both wrists.
export class Capture {
  gait = new Float32Array(17);
  attack = new Float32Array(17);
  sample(angle: number, run: boolean, progress: number, id: number) {
    const t = angle / tau + 0.5;
    sample(
      run ? captures.run : captures.walk,
      t - Math.floor(t),
      this.gait,
      true,
    );
    sample(id % 2 ? captures.cut : captures.slash, progress, this.attack);
  }
}

const src = new T.Vector3(),
  dst = new T.Vector3(),
  pivot = new T.Vector3(),
  q = new T.Quaternion(),
  e = new T.Euler();
const identity = new T.Matrix4();
const armor = new T.MeshStandardMaterial({ vertexColors: true, ...maps });
const coats = [0xffffff, 0xe9aa88, 0x786a68, 0xf8d9ba, 0x564f4b, 0xc2a099].map(
  (color) => new T.MeshStandardMaterial({ color, vertexColors: true, ...maps }),
);
function make(scene: T.Scene | null, animal: boolean) {
  const bones = (animal ? horse.names : humanBones).map(() => new T.Bone());
  const mesh = new T.SkinnedMesh(
    animal ? mount : armies[0],
    animal ? coats[0] : armor,
  );
  mesh.bindMode = T.DetachedBindMode;
  mesh.bind(new T.Skeleton(bones), identity);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  mesh.matrixAutoUpdate = false;
  scene?.add(mesh);
  return mesh;
}

class Soldier {
  mesh: T.SkinnedMesh;
  constructor(scene: T.Scene | null) {
    this.mesh = make(scene, false);
  }
  // World-space offsets already include inverse bind transforms. Align the
  // bind segment exactly between the procedural joints, retaining its width.
  segment(
    a: number,
    b: number,
    x: number,
    y: number,
    z: number,
    X: number,
    Y: number,
    Z: number,
    tip?: number,
  ) {
    const m = this.mesh.skeleton.bones[a].matrixWorld;
    src.subVectors(rest[b], rest[a]);
    dst.set(X - x, Y - y, Z - z);
    const factor = dst.length() / src.length() - 1;
    q.setFromUnitVectors(src.normalize(), dst.normalize());
    m.makeRotationFromQuaternion(q);
    const r = m.elements;
    dst.copy(src).applyQuaternion(q).multiplyScalar(factor);
    for (let j = 0; j < 3; j++) {
      const v = src.getComponent(j);
      r[j * 4] += dst.x * v;
      r[j * 4 + 1] += dst.y * v;
      r[j * 4 + 2] += dst.z * v;
    }
    pivot.copy(rest[a]).applyMatrix4(m);
    m.setPosition(x - pivot.x, y - pivot.y, z - pivot.z);
    if (tip !== undefined) {
      const t = this.mesh.skeleton.bones[tip].matrixWorld;
      if (tip === joints.FotL || tip === joints.FotR) t.identity();
      else t.makeRotationFromQuaternion(q);
      pivot.copy(rest[tip]).applyMatrix4(t);
      t.setPosition(X - pivot.x, Y - pivot.y, Z - pivot.z);
    }
  }
  torso(
    hip: number,
    pitch: number,
    yaw: number,
    roll: number,
    phase: number,
    motion: number,
    hit: number,
    bias: number,
  ) {
    const bones = this.mesh.skeleton.bones,
      m = bones[joints.Root].matrixWorld;
    m.makeRotationFromEuler(e.set(pitch, yaw, roll, "YXZ"));
    pivot.copy(rest[joints.Root]).applyMatrix4(m);
    m.setPosition(-pivot.x, hip - pivot.y, -pivot.z);
    for (const name of ["Spine1", "Spine2", "ShoulderL", "ShoulderR", "Head"])
      bones[joints[name]].matrixWorld.copy(m);
    // Head lags a blow. Both hem panels trail the thighs on opposite beats.
    const head = bones[joints.Head].matrixWorld;
    pivot.copy(rest[joints.Head]).applyMatrix4(m);
    head.makeRotationFromEuler(
      e.set(
        pitch * 0.72 + hit * 0.24,
        yaw * 0.42 + hit * bias * 0.31 + bias * 0.085 * (1 - motion),
        roll + hit * bias * 0.19,
        "YXZ",
      ),
    );
    head.setPosition(pivot.sub(dst.copy(rest[joints.Head]).applyMatrix4(head)));
    const flap =
      motion * (0.19 * Math.sin(phase - 0.65) + 0.045 * Math.sin(phase * 2));
    for (let i = 0; i < 2; i++) {
      const panel = bones[joints.HemL + i].matrixWorld;
      panel.makeRotationFromEuler(
        e.set(
          (i ? flap : -flap) - motion * 0.11 + hit * 0.13,
          yaw * 0.48,
          roll * 0.35,
          "YXZ",
        ),
      );
      pivot.set(0, 1.055, 0).applyMatrix4(panel);
      panel.setPosition(
        -pivot.x,
        hip + 1.055 - rest[joints.Root].y - pivot.y,
        -pivot.z,
      );
    }
  }
  limb(
    arm: boolean,
    side: number,
    x: number,
    y: number,
    z: number,
    ex: number,
    ey: number,
    ez: number,
    hx: number,
    hy: number,
    hz: number,
  ) {
    const s = side < 0 ? "L" : "R",
      a = joints[(arm ? "UpperArm" : "UpperLeg") + s],
      b = joints[(arm ? "LowerArm" : "LowerLeg") + s],
      c = joints[(arm ? "Hand" : "Fot") + s];
    const bones = this.mesh.skeleton.bones;
    if (arm) {
      // Attach the sleeve to the moving socket while preserving the grip.
      pivot.copy(rest[a]).applyMatrix4(bones[joints.Spine2].matrixWorld);
      ex += (pivot.x - x) * 0.5;
      ey += (pivot.y - y) * 0.5;
      ez += (pivot.z - z) * 0.5;
      x = pivot.x;
      y = pivot.y;
      z = pivot.z;
    } else {
      // Move the panel over the advancing thigh. Lift its edge as the knee bends.
      const panel =
        bones[side < 0 ? joints.HemL : joints.HemR].matrixWorld.elements;
      const advance = Math.max(0, z - ez);
      panel[14] -= 0.51 * advance;
      panel[13] += 0.22 * advance;
      panel[12] += (ex - x) * 0.48;
    }
    this.segment(a, b, x, y, z, ex, ey, ez);
    this.segment(b, c, ex, ey, ez, hx, hy, hz, c);
    if (!arm) {
      // Toe trails during the swing and rolls flat at contact.
      const foot = bones[c].matrixWorld;
      foot.makeRotationX(
        -T.MathUtils.clamp((hy - y + 0.82) * 2.1, 0, 0.65) *
          T.MathUtils.smoothstep(hz, -0.24, 0.19),
      );
      pivot.copy(rest[c]).applyMatrix4(foot);
      foot.setPosition(hx - pivot.x, hy - pivot.y, hz - pivot.z);
    }
  }
}

export class RigPool {
  private people: Soldier[] = [];
  readonly headPose = new T.Matrix4();
  private horses: T.SkinnedMesh[] = [];
  private used = 0;
  private ridden = 0;
  constructor(
    private scene: T.Scene,
    private cap = 160,
    instanced = false,
  ) {
    if (instanced)
      this.batches = new PoseBatches(
        scene,
        cap * 3,
        Math.max(humanBones.length, horse.names.length),
        armor,
      );
  }
  private batches?: PoseBatches;
  finish() {
    if (!this.batches) return;
    for (let i = 0; i < this.used; i++) this.batches.add(this.people[i].mesh);
    for (let i = 0; i < this.ridden; i++) this.batches.add(this.horses[i]);
    this.batches.finish();
  }
  reset() {
    this.batches?.reset();
    for (let i = 0; i < this.used; i++) this.people[i].mesh.visible = false;
    for (let i = 0; i < this.ridden; i++) this.horses[i].visible = false;
    this.used = this.ridden = 0;
  }
  soldier(root: T.Matrix4, enemy: boolean, kit = "", id = 0) {
    if (!this.scene.isScene || this.used >= this.cap) return;
    const i = this.used++,
      s = (this.people[i] ??= new Soldier(this.batches ? null : this.scene));
    s.mesh.geometry = uniform(enemy, kit, id);
    s.mesh.visible = true;
    s.mesh.matrix.copy(root);
    s.mesh.matrixWorldNeedsUpdate = true;
    return s;
  }
  ride(
    root: T.Matrix4,
    phase: number,
    seconds: number,
    run: boolean,
    amount: number,
    id: number,
  ) {
    if (this.batches && this.ridden >= this.cap * 2)
      throw RangeError("Horse capacity exceeded");
    const i = this.ridden++,
      mesh = (this.horses[i] ??= make(this.batches ? null : this.scene, true));
    mesh.material = coats[(Math.imul(id, 0x45d9f3b) >>> 16) % coats.length];
    mesh.visible = true;
    mesh.matrix.copy(root);
    mesh.matrixWorldNeedsUpdate = true;
    const bones = mesh.skeleton.bones,
      span = bones.length * 16;
    const a = (phase / tau - Math.floor(phase / tau)) * 32,
      b = ((seconds / 4.5 + id * 0.377) % 1) * 32;
    const ai = Math.floor(a),
      bi = Math.floor(b);
    const from = ai * span,
      to = ((ai + 1) % 32) * span,
      idle = bi * span,
      next = ((bi + 1) % 32) * span;
    const motion = run ? clips.Gallop : clips.Walk;
    for (let j = 0; j < bones.length; j++) {
      const m = bones[j].matrixWorld.elements;
      for (let k = 0; k < 16; k++) {
        const n = j * 16 + k;
        const y =
          clips.Idle[idle + n] +
          (clips.Idle[next + n] - clips.Idle[idle + n]) * (b - bi);
        const x =
          motion[from + n] + (motion[to + n] - motion[from + n]) * (a - ai);
        m[k] = y + (x - y) * amount;
      }
    }
    this.headPose.copy(bones[horse.names.indexOf("Head")].matrixWorld);
    const spine = bones[horse.names.indexOf("Torso2")].matrixWorld;
    return pivot.set(0, 1.58, 0).applyMatrix4(spine).y - 1.58;
  }
}
