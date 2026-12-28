import { maps, mapPart, tile } from "../../../packages/rigs/textures";
import { Capture, RigPool } from "../../../packages/rigs";
import { Step } from "../../../packages/locomotion";
import { gait, phase, stance, cadence, timing } from "./motion";
import * as T from "three/webgpu";

// Local axes match battle-core. Forward is -Z. Pose time is simulation time.
export interface Pose {
  id: number;
  seconds: number;
  travel: number;
  moving: boolean;
  rigged?: boolean;
  kit?: string;
  attackPhase?: number;
  movement?: number;
  alarm?: number;
  recovery?: number;
  run: boolean;
  weapon: string;
  mount: "foot" | "horse" | "chariot";
  shield: number;
  two: boolean;
  brace: boolean;
  rout: boolean;
  tired: number;
  strike: number;
  guard: number;
  recoil: number;
  load: number;
  cycle?: number;
  aim: boolean;
  hit: number;
  reduced: boolean;
  enemy: boolean;
}
const reds = [0x96392a, 0x993b2b, 0xa5442d, 0x872e22],
  blues = [0x225779, 0x235b70, 0x285e7b, 0x245065];
const wood = 0x87512c,
  leather = 0x482d22,
  bronze = 0xdaa855,
  iron = 0x495766,
  steel = 0xa7b7bf,
  skin = 0xc38a61,
  linen = 0xe7d7ac,
  dark = 0x241e20;
const { sin, cos, PI } = Math;
const up = new T.Vector3(0, 1, 0);
export const limit = (v: number) => Math.max(0, Math.min(1, v));
export function pulse(v: number) {
  return sin(PI * limit(v));
}
export function style(family: string, fallback: string) {
  switch (family) {
    case "Sword":
    case "Sabre":
      return "sword";
    case "Dagger":
      return "dagger";
    case "Club":
    case "Mace":
    case "Hammer":
      return "mace";
    case "Axe":
      return "axe";
    case "Pike":
      return "pike";
    case "Spear":
    case "Polearm":
    case "Lance":
    case "Bayonet":
      return "spear";
    case "Bow":
      return "bow";
    case "Crossbow":
      return "crossbow";
    case "Javelin":
    case "Throwing blade":
    case "Thrown object":
    case "Thrower":
    case "Grenade":
      return "throw";
    case "Sling":
      return "sling";
    case "Pistol":
    case "Revolver":
    case "Self-loading pistol":
      return "pistol";
    case "Rifle":
    case "Breechloader":
    case "Repeater":
    case "Musket":
    case "Hand cannon":
    case "Matchlock":
    case "Shotgun":
      return "matchlock";
    default:
      return fallback;
  }
}

// Each figure submits parts to shared batches. No per-soldier scene graph.
export class Figures {
  private rigs: RigPool;
  private harness = new T.Matrix4();
  private capture = new Capture();
  private foot = new Step();
  private root = new T.Matrix4();
  private local = new T.Matrix4();
  private q = new T.Quaternion();
  private rotation = new T.Euler();
  private edge = new T.Quaternion().setFromAxisAngle(up, 0.64);
  private v = new T.Vector3();
  private dims = new T.Vector3();
  private color = new T.Color();
  private batches: T.InstancedMesh[] = [];
  constructor(scene: T.Scene, capacity: number) {
    this.rigs = new RigPool(scene);
    const material = new T.MeshStandardMaterial({
      roughness: 0.82,
    });
    const plate = new T.MeshStandardMaterial({
      roughness: 0.37,
      metalness: 0.34,
    });
    // Build the blade and bow once. Their long axes run along local Y.
    const blade = new T.CylinderGeometry(0.31, 0.5, 1, 4, 8);
    const bladePos = blade.attributes.position;
    for (let i = 0; i < bladePos.count; i++) {
      if (bladePos.getY(i) > 0.49) bladePos.setXYZ(i, 0, 0.5, 0);
    }
    blade.computeVertexNormals();
    const stave = new T.TubeGeometry(
      new T.CatmullRomCurve3(
        [-1, -0.8, -0.52, 0, 0.52, 0.8, 1].map(
          (t) => new T.Vector3(0, t * 0.8, 0.22 * t * t),
        ),
      ),
      24,
      0.017,
      7,
      false,
    );
    const shapes = [
      new T.BoxGeometry(),
      new T.CylinderGeometry(0.43, 0.5, 1, 7),
      new T.SphereGeometry(0.5, 8, 6),
      new T.TorusGeometry(0.5, 0.052, 5, 20),
      new T.ConeGeometry(0.5, 1, 6),
      new T.CylinderGeometry(0.445, 0.5, 1, 10),
      new T.SphereGeometry(0.5, 12, 8),
      new T.CylinderGeometry(0.48, 0.5, 1, 36),
      blade,
      stave,
    ];
    const kit = new T.MeshStandardMaterial(maps);
    shapes.forEach((g, i) => {
      if (i >= 7) mapPart(g, [tile.shield, tile.steel, tile.wood][i - 7]);
      // In Three r180 a batch of 257–1000 matrices can exceed WebGL's
      // 16 KiB uniform limit. Larger buffers use instanced attributes.
      const count = capacity * [30, 78, 40, 4, 1, 16, 10, 2, 1, 1][i];
      const mesh = new T.InstancedMesh(
        g,
        i >= 7 ? kit : i >= 5 ? plate : material,
        count > 256 ? Math.max(1001, count) : count,
      );
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mesh.setColorAt(0, this.color);
      mesh.instanceColor!.setUsage(T.DynamicDrawUsage);
      mesh.frustumCulled = false;
      mesh.count = 0;
      scene.add(mesh);
      this.batches.push(mesh);
    });
  }
  begin() {
    this.rigs.reset();
    for (const mesh of this.batches) mesh.count = 0;
  }
  end() {
    for (const mesh of this.batches) {
      for (const attr of [mesh.instanceMatrix, mesh.instanceColor!]) {
        attr.clearUpdateRanges();
        if (mesh.count) {
          attr.addUpdateRange(0, mesh.count * attr.itemSize);
          attr.needsUpdate = true;
        }
      }
    }
  }
  place(x: number, y: number, z: number, yaw: number, scale = 1, fall = 0) {
    this.root
      .makeRotationFromEuler(this.rotation.set(-fall * 1.52, yaw, 0, "YXZ"))
      .scale(this.dims.setScalar(scale))
      .setPosition(x, y + 0.22 * fall, z);
  }
  private put(
    shape: number,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const mesh = this.batches[shape],
      i = mesh.count++;
    if (i >= mesh.instanceMatrix.count) throw Error("Figure batch exhausted");
    this.local
      .compose(this.v.set(x, y, z), this.q, this.dims.set(w, h, d))
      .premultiply(this.root);
    mesh.setMatrixAt(i, this.local);
    mesh.setColorAt(i, this.color.setHex(c));
  }
  private part(
    shape: number,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    pitch = 0,
    yaw = 0,
    roll = 0,
  ) {
    this.q.setFromEuler(this.rotation.set(pitch, yaw, roll, "YXZ"));
    this.put(shape, c, x, y, z, w, h, d);
  }
  private bone(
    c: number,
    r: number,
    x: number,
    y: number,
    z: number,
    X: number,
    Y: number,
    Z: number,
  ) {
    const delta = this.v.set(X - x, Y - y, Z - z),
      len = delta.length();
    if (len < 0.0001) return;
    this.q.setFromUnitVectors(up, delta.multiplyScalar(1 / len));
    this.put(1, c, (x + X) / 2, (y + Y) / 2, (z + Z) / 2, r, len + 0.01, r);
  }
  private horse(
    x: number,
    z: number,
    a: number,
    walk: number,
    run: boolean,
    rate: number,
    coat: number,
    team: number,
  ) {
    const lift = walk * (run ? 0.085 * cos(a + 0.36) : 0.038 * sin(2 * a));
    this.part(2, coat, x, 1.26 + lift, z, 0.84, 0.91, 1.99);
    this.part(2, coat, x, 1.24 + lift, z + 0.63, 0.85, 0.96, 0.96);
    this.part(2, team, x, 1.52 + lift, z, 0.91, 0.45, 1.14);
    this.part(2, leather, x, 1.67 + lift, z, 0.83, 0.3, 0.86);
    const nod = walk * 0.09 * cos(a);
    this.bone(coat, 0.6, x, 1.27 + lift, z - 0.59, x, 2.01 + nod, z - 1.09);
    this.bone(dark, 0.23, x, 1.67 + lift, z - 0.55, x, 2.19 + nod, z - 1);
    this.part(2, coat, x, 1.94 + nod, z - 1.31, 0.45, 0.51, 0.89, -0.53);
    this.part(2, leather, x, 1.77 + nod, z - 1.61, 0.39, 0.35, 0.37);
    this.part(0, bronze, x, 1.86 + nod, z - 1.48, 0.447, 0.42, 0.055, -0.52);
    for (const side of [-1, 1]) {
      this.part(
        2,
        dark,
        x + side * 0.201,
        2.05 + nod,
        z - 1.32,
        0.08,
        0.08,
        0.08,
      );
      this.part(
        1,
        coat,
        x + side * 0.133,
        2.26 + nod,
        z - 1.13,
        0.098,
        0.26,
        0.1,
        0.23,
        0,
        -side * 0.19,
      );
      for (const pair of [-1, 1]) {
        const sample = this.foot.hoof(a, side, pair, run, rate);
        const stride = walk * sample.z,
          rise = walk * sample.lift;
        const X = x + side * 0.26,
          Z = z + pair * 0.645,
          knee = Z + stride * 0.42 + pair * (0.105 + rise * 0.42);
        this.bone(coat, 0.255, X, 1.29 + lift, Z, X, 0.63 + rise * 0.45, knee);
        this.bone(
          leather,
          0.143,
          X,
          0.63 + rise * 0.45,
          knee,
          X,
          0.115 + rise,
          Z + stride,
        );
        this.part(
          0,
          dark,
          X,
          0.085 + rise,
          Z + stride - 0.03,
          0.165,
          0.17,
          0.24,
        );
      }
    }
    this.bone(
      dark,
      0.2,
      x,
      1.5 + lift,
      z + 0.98,
      x + 0.14 * sin(a),
      0.54 + lift,
      z + 1.24 + 0.32 * walk,
    );
    return lift;
  }
  private cart(p: Pose, phase: number, walk: number, team: number) {
    for (const s of [-1, 1]) {
      if (p.rigged) {
        this.harness.makeTranslation(0.56 * s, 0, -2.16).premultiply(this.root);
        this.rigs.ride(
          this.harness,
          phase + 0.36 * s,
          p.reduced ? 0 : p.seconds,
          p.run,
          walk,
          p.id * 2 + (s > 0 ? 1 : 0),
        );
      } else
        this.horse(
          0.56 * s,
          -2.16,
          phase + 0.36 * s,
          walk,
          p.run,
          1.98 * (1 + 0.065 * cadence[p.id]),
          s === 1 ? 0x945034 : 0x684334,
          team,
        );
      this.part(3, wood, 0.87 * s, 0.62, 0, 1.23, 1.23, 1.23, 0, PI / 2);
      for (let i = 0; i < 4; i++) {
        const a = (i * PI) / 4 - p.travel / 0.62;
        this.bone(
          bronze,
          0.05,
          0.87 * s,
          0.62 + sin(a) * 0.59,
          cos(a) * 0.59,
          0.87 * s,
          0.62 - sin(a) * 0.59,
          -cos(a) * 0.59,
        );
      }
      this.part(0, team, 0.68 * s, 1.02, -0.16, 0.09, 0.75, 0.93);
      this.bone(leather, 0.032, -0.24, 1.82, -0.4, 0.56 * s, 1.84, -3.66);
    }
    this.part(0, wood, 0, 0.62, 0, 1.55, 0.17, 1.25);
    this.part(0, team, 0, 1.07, -0.6, 1.48, 0.86, 0.12);
    this.part(0, bronze, 0, 1.5, -0.6, 1.49, 0.07, 0.14);
    this.bone(wood, 0.13, 0, 0.65, -0.55, 0, 1.4, -2.75);
    this.bone(wood, 0.105, -1, 1.4, -2.75, 1, 1.4, -2.75);
  }
  machine(cannon: boolean, elapsed: number, travel: number) {
    const kick = cannon ? 0.39 * pulse(Math.sqrt(limit(elapsed / 0.82))) : 0;
    for (const side of [-1, 1]) {
      const X = side * 0.82;
      this.part(3, iron, X, 0.63, kick, 1.22, 1.22, 1.22, 0, PI / 2);
      this.part(2, bronze, X, 0.63, kick, 0.29, 0.26, 0.26);
      for (let i = 0; i < 5; i++) {
        const a = (i * PI) / 5 - (travel - kick) / 0.61;
        this.bone(
          wood,
          0.073,
          X,
          0.63 + sin(a) * 0.59,
          kick + cos(a) * 0.59,
          X,
          0.63 - sin(a) * 0.59,
          kick - cos(a) * 0.59,
        );
      }
      this.part(0, wood, 0.49 * side, 0.59, kick + 0.41, 0.22, 0.33, 2.52);
      this.bone(
        wood,
        0.19,
        0.49 * side,
        0.6,
        kick + 0.91,
        0.49 * side,
        0.14,
        kick + 1.62,
      );
      if (!cannon) {
        this.bone(
          wood,
          0.165,
          0.49 * side,
          0.58,
          -0.54,
          0.49 * side,
          1.97,
          -0.45,
        );
        this.bone(
          wood,
          0.155,
          0.49 * side,
          1.97,
          -0.45,
          0.49 * side,
          0.58,
          0.67,
        );
      }
    }
    this.bone(iron, 0.21, -0.91, 0.63, kick, 0.91, 0.63, kick);
    if (cannon) {
      this.bone(iron, 0.68, 0, 0.92, kick + 0.69, 0, 1.24, kick - 1.81);
      this.part(2, iron, 0, 0.92, kick + 0.69, 0.66, 0.66, 0.65);
      for (const z of [-1.76, -0.85, 0.44])
        this.part(
          1,
          bronze,
          0,
          1.01 - 0.128 * z,
          kick + z,
          0.708,
          0.098,
          0.708,
          PI / 2 + 0.128,
        );
      this.part(
        1,
        dark,
        0,
        1.25,
        kick - 1.83,
        0.47,
        0.055,
        0.47,
        PI / 2 + 0.128,
      );
      if (elapsed < 0.13)
        this.part(2, 0xffb93c, 0, 1.3, -2.14, 0.47, 0.47, 0.88);
    } else {
      this.bone(wood, 0.21, -0.62, 1.97, -0.45, 0.62, 1.97, -0.45);
      const t =
        0.28 +
        1.55 *
          (1 - limit((elapsed - 0.24) / 2.3)) *
          Math.sin((limit(elapsed / 0.21) * PI) / 2);
      const y = 0.76 + 1.93 * sin(t),
        z = 1.93 * cos(t);
      this.bone(wood, 0.19, 0, 0.76, 0, 0, y, z);
      this.part(2, bronze, 0, y, z, 0.73, 0.19, 0.72, -t);
      if (elapsed > 2.65 || elapsed < 0.144)
        this.part(2, iron, 0, y + 0.2, z, 0.49, 0.48, 0.48);
    }
  }
  draw(p: Pose) {
    const team = (p.enemy ? reds : blues)[p.id & 3];
    const time = p.reduced ? 0 : p.seconds,
      walk = p.reduced ? 0 : (p.movement ?? Number(p.moving));
    const mounted = p.mount === "horse",
      cart = p.mount === "chariot";
    const a = gait(p.id, p.reduced ? 0 : p.travel, mounted || cart);
    const bias = stance[p.id];
    const breath = sin(time * (2.7 + 0.42 * cadence[p.id]) + phase[p.id] * PI);
    const shift = p.reduced
      ? 0
      : sin(time * (1.55 + 0.33 * timing[p.id]) + phase[p.id] * PI);
    const rest = (bias * 0.105 + shift * 0.07) * (p.brace ? 0.3 : 1);
    // Idle guards rise and settle between attacks without fabricating a strike.
    const ready =
      p.aim && !p.rout && !p.reduced && p.mount === "foot"
        ? 0.5 *
          (1 + sin(time * (3.25 + 0.75 * cadence[p.id]) + PI * phase[p.id])) *
          (1 - p.strike) *
          (1 - p.guard)
        : 0;
    // Vary the arc across successive blows without restarting a clip.
    const line = 0.68 * bias + 0.32 * sin(time * 1.86 + phase[p.id] * PI);
    const rig = p.rigged
      ? this.rigs.soldier(this.root, p.enemy, p.kit ?? p.weapon, p.id)
      : undefined;
    this.capture.sample(a, p.run, p.attackPhase ?? 0, p.id);
    const markers = this.capture.gait,
      cut = this.capture.attack;
    let base = 0;
    if (mounted && rig) {
      const offset = this.rigs.ride(this.root, a, time, p.run, walk, p.id);
      base = 0.795 + offset;
      this.part(2, leather, 0, 1.58 + offset, 0, 0.78, 0.23, 0.79);
    } else if (mounted)
      base =
        0.92 +
        this.horse(
          0,
          0,
          a,
          walk,
          p.run,
          1.98 * (1 + 0.065 * cadence[p.id]),
          [0x874329, 0x603e31, 0xb88559, 0x614435][p.id % 4],
          team,
        );
    if (cart) {
      this.cart(p, a, walk, team);
      base = 0.71;
    }
    const alarm = p.reduced ? 0 : (p.alarm ?? 0);
    const hit = p.reduced ? 0 : p.hit;
    const draw =
      p.weapon === "bow" && p.aim
        ? T.MathUtils.smoothstep(p.reduced ? 1 : (p.cycle ?? 1), 0.58, 0.9) *
          (1 - (p.reduced ? 0 : p.recoil))
        : 0;
    const recovery = p.reduced ? 0 : (p.recovery ?? 0);
    if (mounted) base += walk * 0.042 * sin(a - 0.55);
    const attack = p.reduced ? 0 : p.strike,
      guard = p.reduced ? 0 : Math.max(p.guard, alarm * 0.73);
    const recoil = p.reduced ? 0 : p.recoil;
    const brace = p.brace && !p.rout;
    const step = mounted || cart ? 0 : walk;
    const hip =
      base +
      0.91 +
      step * (markers[0] * 0.85 - 0.026) -
      0.08 * alarm -
      0.048 * attack -
      (brace ? 0.13 : 0) -
      0.055 * guard -
      0.075 * hit +
      0.014 * shift;
    const lean =
      step * markers[2] * 0.75 +
      (p.rout ? 0.32 : 0.045 + walk * (p.run ? 0.165 : 0.053)) +
      0.13 * alarm +
      (mounted ? walk * 0.088 * cos(a - 0.4) : 0) +
      0.13 * p.tired +
      (0.18 + 0.05 * line) * attack +
      0.1 * Number(brace) -
      (0.31 + 0.07 * bias) * (p.reduced ? 0 : p.hit);
    const chest = hip + 0.52 + 0.021 * breath - lean * 0.15,
      front = -lean * 0.63;
    const roll =
      step * (markers[3] * 1.3 + markers[1]) +
      0.065 * line * attack +
      hit * 0.17 * bias;
    const twist =
      step * markers[4] * 1.5 +
      (0.16 + 0.14 * line + cut[4]) * attack -
      0.13 * recovery +
      hit * 0.21 * line -
      0.44 * draw;
    if (rig) rig.torso(hip + 0.033, -lean, twist, roll, a, walk, hit, bias);
    else {
      this.part(
        1,
        team,
        0,
        hip + 0.05,
        0,
        0.67,
        0.39,
        0.48,
        -lean,
        -twist * 0.45,
        roll,
      );
      this.part(
        5,
        iron,
        0,
        hip + 0.33,
        front * 0.5,
        0.57,
        0.53,
        0.42,
        -lean,
        twist,
        roll,
      );
      this.part(
        1,
        leather,
        0,
        hip + 0.16,
        front * 0.27,
        0.604,
        0.09,
        0.46,
        -lean,
      );
      this.part(
        0,
        bronze,
        0,
        hip + 0.16,
        front * 0.27 - 0.232,
        0.112,
        0.084,
        0.026,
      );
      this.part(2, skin, 0, chest + 0.236, front - 0.047, 0.354, 0.42, 0.365);
      const archer = p.weapon === "bow" || p.weapon === "crossbow";
      const brim = archer ? 0.59 : 0.47;
      this.part(
        6,
        steel,
        0,
        chest + 0.35,
        front,
        0.416,
        0.352 + 0.034 * bias,
        0.452,
      );
      this.part(5, iron, 0, chest + 0.075, front, 0.394, 0.153, 0.391);
      this.part(5, steel, 0, chest + 0.105, front, 0.398, 0.033, 0.397);
      if (!archer)
        this.part(
          6,
          iron,
          0,
          chest + 0.181,
          front - 0.124,
          0.334,
          0.158,
          0.268,
        );
      this.part(5, steel, 0, chest + 0.335, front - 0.016, 0.452, 0.03, 0.478);
      this.part(
        5,
        iron,
        0,
        chest + 0.312,
        front - 0.02,
        brim,
        0.054,
        brim + 0.02,
      );

      this.part(0, dark, 0, chest + 0.267, front - 0.202, 0.271, 0.06, 0.044);
      this.part(0, bronze, 0, chest + 0.256, front - 0.239, 0.043, 0.15, 0.035);
    }
    for (const s of [-1, 1]) {
      const foot = this.foot.sample(
        a + (s < 0 ? PI : 0),
        4.15 * (1 + 0.065 * cadence[p.id]),
        p.run ? 0.41 : 0.57,
        p.run ? 0.265 : 0.135,
      );
      const stride =
          step *
          (foot.z + foot.lift * (-markers[s < 0 ? 7 : 10] - foot.z) * 1.8),
        lift =
          step *
          foot.lift *
          (0.8 + 1.6 * Math.max(0, 0.84 + markers[s < 0 ? 6 : 9]));
      const footY = base + 0.084 + lift + (mounted ? 0.09 : 0),
        footZ = mounted
          ? -0.04
          : stride + s * (brace ? 0.28 : 0.075 + 0.085 * bias);
      const X = (mounted ? 0.48 : 0.175) * s;
      // Solve the bend from the hip-to-ankle chord, with the knee forward.
      const dy = hip - footY,
        len = Math.hypot(dy, footZ),
        bend = Math.sqrt(Math.max(0.004, 0.445 ** 2 - (len * len) / 4));
      const kneeZ = footZ / 2 - (bend * dy) / len,
        kneeY = (hip + footY) / 2 - (bend * footZ) / len;
      if (rig) {
        rig.limb(
          false,
          s,
          s * (mounted ? 0.245 : 0.145),
          hip - 0.025,
          0,
          X,
          kneeY,
          kneeZ,
          X,
          footY - 0.04,
          footZ,
        );
        continue;
      }
      this.bone(iron, 0.21, s * 0.17, hip, 0, X, kneeY, kneeZ);
      this.bone(leather, 0.171, X, kneeY, kneeZ, X, footY, footZ);
      this.part(
        0,
        dark,
        X,
        footY,
        footZ - 0.065,
        0.166,
        0.155,
        0.31,
        -lift * 0.95,
      );
      this.part(2, team, 0.296 * s, chest, front, 0.24, 0.25, 0.28);
      this.part(6, steel, 0.308 * s, chest + 0.049, front, 0.259, 0.179, 0.31);
      this.part(
        5,
        iron,
        0.32 * s,
        chest + 0.005,
        front,
        0.256,
        0.052,
        0.302,
        0,
        0,
        s * 0.14,
      );
      this.part(6, iron, X, kneeY, kneeZ - 0.038, 0.2, 0.201, 0.19);
      this.part(
        0,
        steel,
        0.164 * s,
        chest + 0.195,
        front - 0.118,
        0.067,
        0.185,
        0.126,
        -lean,
      );
      this.part(
        0,
        leather,
        0.164 * s,
        chest + 0.213,
        front - 0.077,
        0.063,
        0.171,
        0.156,
        -lean,
      );
    }
    const w = p.weapon,
      load = p.reduced ? 0 : p.load;
    let rx = 0.365,
      ry = chest - 0.36,
      rz = front - 0.32 + 0.2 * step * cos(a),
      lx = -0.38,
      ly = chest - 0.37 + rest * 0.55,
      lz = front - 0.34 - 0.17 * step * cos(a);
    if (mounted || cart) {
      ly = chest - 0.31;
      lz = front - 0.43;
      lx = -0.24;
      if (!rig)
        this.bone(leather, 0.028, lx, ly, lz, 0, 1.83, cart ? -3.32 : -1.45);
    }
    if (w === "bow") {
      if (!rig) {
        this.bone(
          leather,
          0.192,
          -0.16,
          hip + 0.1,
          0.22,
          0.21,
          chest + 0.13,
          0.23,
        );
        for (let i = 0; i < 3; i++)
          this.bone(
            wood,
            0.028,
            0.16 + i * 0.046,
            chest,
            0.24,
            0.27 + i * 0.049,
            chest + 0.28,
            0.23,
          );
      }
      // Open the string at release, reach to the quiver, then nock and draw.
      const cycle = p.reduced ? 1 : (p.cycle ?? 1);
      const pull = draw;
      const nock = pulse((cycle - 0.11) / 0.43) ** 2;
      const snap = T.MathUtils.smoothstep(recoil, 0, 0.75);

      lx = -0.17 + 0.155 * pull;
      ly = chest - 0.26 + 0.39 * pull - hit * 0.21;
      lz = front - 0.55 - 0.14 * pull;
      const stringX = lx + 0.09 * pull,
        stringZ = lz + 0.22 + 0.38 * pull;
      rx = stringX + 0.48 * nock + 0.39 * snap;
      ry = ly + 0.55 * nock + 0.12 * snap;
      rz = stringZ + 0.55 * nock + 0.32 * snap;
      this.part(9, wood, lx, ly, lz, 1, 1, 1);
      for (const s of [-1, 1]) {
        this.bone(
          linen,
          0.012,
          lx,
          ly + s * 0.8,
          lz + 0.22,
          stringX,
          ly,
          stringZ,
        );
      }
      if (p.aim && !recoil && cycle > 0.52) {
        const dz = stringZ - lz;
        this.bone(bronze, 0.022, stringX, ly, stringZ, lx, ly, lz - (1 - dz));
      }
    } else if (w === "crossbow" || w === "matchlock" || w === "pistol") {
      const pistol = w === "pistol",
        cross = w === "crossbow";
      rx = 0.19;
      ry = chest - 0.13;
      rz = front - 0.32 + recoil * 0.16;
      const angle =
        (p.aim ? 0 : -0.32) + recoil * 0.28 + load * (cross ? -0.78 : 1.28);
      const Y = sin(angle),
        Z = -cos(angle),
        length = pistol ? 0.45 : cross ? 0.84 : 1.21;
      lx = 0.075;
      const grip = pistol
        ? 0.025
        : cross
          ? 0.34 - 0.28 * load
          : 0.34 + 0.23 * load;
      ly = ry + grip * Y;
      lz = rz + grip * Z;
      this.bone(
        wood,
        0.13,
        rx,
        ry,
        rz,
        rx,
        ry - (pistol ? 0.2 : 0.32 * Y),
        rz - (pistol ? 0 : 0.32 * Z),
      );
      this.bone(iron, 0.094, rx, ry, rz, rx, ry + length * Y, rz + length * Z);
      if (cross) {
        this.bone(
          wood,
          0.069,
          -0.34,
          ry + 0.62 * Y,
          rz + 0.62 * Z,
          0.72,
          ry + 0.62 * Y,
          rz + 0.62 * Z,
        );
        const slack = limit(recoil * 1.6 + load);
        for (const x of [-0.34, 0.72])
          this.bone(
            linen,
            0.016,
            x,
            ry + 0.62 * Y,
            rz + 0.62 * Z,
            rx,
            ry + slack * 0.61 * Y,
            rz + slack * 0.61 * Z,
          );
      } else if (recoil > 0.66)
        this.part(
          2,
          0xffcb61,
          rx,
          ry + length * Y,
          rz + length * Z,
          0.27,
          0.25,
          0.31,
        );
    } else if (w === "spear" || w === "pike") {
      const level = !cart && (brace || p.aim || w === "pike");
      const angle =
        (level ? 1.46 : cart ? 0.69 : 0.32) +
        0.12 * attack +
        0.04 * walk * cos(a) +
        rest * (1 - attack) +
        line * 0.19 * attack;
      rx = mounted ? 0.51 : w === "pike" ? 0.19 : 0.365;
      ry = chest - 0.28 + (0.14 + 0.22 * line) * attack + rest * 0.47;
      rz =
        front -
        (w === "pike" ? 0.075 : 0.21) -
        (cart ? 0.12 : w === "pike" ? 0.24 : 0.41) * attack;
      const Y = cos(angle),
        Z = -sin(angle),
        reach = w === "pike" ? 4.2 : mounted ? 2.75 : 2.16;
      this.bone(
        wood,
        0.065,
        rx,
        ry - Y * 0.98,
        rz - Z * 0.98,
        rx,
        ry + Y * reach,
        rz + Z * reach,
      );
      this.part(
        4,
        steel,
        rx,
        ry + Y * (reach + 0.16),
        rz + Z * (reach + 0.16),
        0.15,
        0.33,
        0.13,
        -angle,
      );
      if (w === "pike") {
        lx = rx;
        ly = ry + 0.19 * Y;
        lz = rz + 0.19 * Z;
      }
    } else if (w === "throw" || w === "sling") {
      ry = chest + 0.32;
      rz = front + 0.34 - 0.92 * recoil;
      const t = w === "sling" ? time * 13 : 1.42;
      if (!recoil)
        this.bone(
          wood,
          w === "sling" ? 0.025 : 0.048,
          rx,
          ry,
          rz,
          rx,
          ry + 0.75 * cos(t),
          rz - 0.75 * sin(t),
        );
    } else if (w === "cannon" || w === "catapult") {
      ry = ly = chest - 0.32 + (0.29 + 0.09 * bias) * load + rest * 0.65;
      rz = lz = front - 0.43 - 0.19 * load;
      this.bone(wood, 0.06, -0.31, ly, lz, 0.31, ry, rz);
    } else {
      const heavy = p.two,
        axe = w === "axe",
        dagger = w === "dagger";
      const captureWeight = heavy || dagger ? 0 : attack;
      const angle =
        (dagger ? 1.18 : 0.29) +
        (dagger ? 0.35 : 1.68 + 0.46 * line) * attack -
        0.35 * recovery -
        0.61 * guard -
        0.36 * ready +
        0.43 * hit +
        rest;
      const sweep =
        axe || heavy || dagger
          ? 0
          : 0.68 * Math.tanh(line * 4) * (sin(attack * PI) - 0.8 * recovery);
      rx = heavy ? 0.11 : 0.37 - (0.32 + 0.17 * line) * attack;
      ry =
        chest -
        0.28 +
        sin(attack * PI) * (0.38 + 0.16 * line) +
        0.15 * recovery +
        0.19 * guard +
        0.225 * ready -
        hit * 0.15 +
        rest * 0.52;
      rz = front - 0.32 - 0.34 * attack;
      if (!heavy && !dagger) {
        rx += captureWeight * (-cut[14] - 0.23) * 0.55;
        ry += captureWeight * (cut[15] - 0.2) * 0.7 + step * markers[15] * 0.24;
        rz +=
          captureWeight * (0.22 - cut[16]) * 0.75 - step * markers[16] * 0.48;
      }
      const Y = cos(angle) * cos(sweep),
        Z = -sin(angle) * cos(sweep),
        length = dagger ? 0.36 : heavy ? 1.26 : 0.87;
      if (heavy) {
        lx = rx;
        ly = ry - Y * 0.18;
        lz = rz - Z * 0.18;
      }
      const dx = sin(sweep);
      this.bone(
        leather,
        0.043,
        rx - dx * 0.205,
        ry - Y * 0.205,
        rz - Z * 0.205,
        rx,
        ry,
        rz,
      );
      this.part(
        6,
        bronze,
        rx - dx * 0.21,
        ry - Y * 0.21,
        rz - Z * 0.21,
        0.066,
        0.066,
        0.066,
      );
      if (axe || w === "mace")
        this.bone(
          wood,
          0.048,
          rx,
          ry,
          rz,
          rx + length * dx,
          ry + length * Y,
          rz + length * Z,
        );
      else {
        this.q
          .setFromEuler(this.rotation.set(-angle, 0, -sweep, "XYZ"))
          .multiply(this.edge);
        this.put(
          8,
          steel,
          rx + length * dx * 0.5,
          ry + length * Y * 0.5,
          rz + length * Z * 0.5,
          dagger ? 0.047 : 0.069,
          length,
          0.021,
        );
        this.put(5, bronze, rx, ry, rz, dagger ? 0.15 : 0.255, 0.033, 0.042);
      }
      if (axe) {
        this.part(
          0,
          iron,
          rx,
          ry + length * Y,
          rz + length * Z,
          0.124,
          0.19,
          0.32,
          -angle,
        );
        this.part(
          0,
          steel,
          rx,
          ry + length * Y - 0.193 * sin(angle),
          rz + length * Z - 0.193 * cos(angle),
          0.083,
          0.315,
          0.13,
          -angle,
        );
      } else if (w === "mace")
        this.part(
          2,
          iron,
          rx + length * sin(sweep),
          ry + length * Y,
          rz + length * Z,
          0.24,
          0.27,
          0.24,
        );
    }
    if (p.shield) {
      ly += 0.095 * ready + (0.32 + 0.085 * bias) * guard + (brace ? 0.15 : 0);
      lz -= 0.17 * guard - hit * 0.09;
      ly += hit * (0.1 + 0.12 * bias);
      const size = [0, 0.53, 0.82, 1.02][p.shield];
      this.part(7, bronze, lx, ly, lz - 0.088, size, 0.064, size, PI / 2);
      this.part(
        7,
        team,
        lx,
        ly,
        lz - 0.12,
        size * 0.94,
        0.048,
        size * 0.94,
        PI / 2,
      );
      this.part(6, bronze, lx, ly, lz - 0.146, size * 0.24, size * 0.24, 0.109);
    }
    this.arm(-1, chest, front + 0.25 * twist, lx, ly, lz, rig);
    this.arm(1, chest, front - 0.25 * twist, rx, ry, rz, rig, draw);
  }
  private arm(
    s: number,
    h: number,
    f: number,
    x: number,
    y: number,
    z: number,
    rig?: ReturnType<RigPool["soldier"]>,
    draw = 0,
  ) {
    const shoulder = (rig ? 0.258 : 0.3) * s,
      dy = h - y,
      dz = f - z,
      reach = Math.max(0.001, Math.hypot(dy, dz));
    const bend = Math.sqrt(
      Math.max(0.002, 0.345 ** 2 - ((shoulder - x) ** 2 + reach ** 2) / 4),
    );
    // At full draw the elbow tracks back along the arrow, level with the hand.
    const ex = (x + shoulder) / 2 + s * 0.07 + draw * 0.07,
      ey = (y + h) / 2 - ((bend * dz) / reach) * (1 - draw) + draw * 0.1,
      ez = (z + f) / 2 + ((bend * dy) / reach) * (1 - draw) + draw * 0.28;
    if (rig) {
      rig.limb(true, s, shoulder, h + 0.066, f, ex, ey, ez, x, y, z);
      return;
    }
    this.bone(iron, 0.155, shoulder, h, f, ex, ey, ez);
    this.bone(leather, 0.137, ex, ey, ez, x, y, z);
    this.part(2, skin, x, y, z, 0.139, 0.149, 0.158);
  }
}
