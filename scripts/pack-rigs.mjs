// Convert the licensed GLBs and BVH takes listed in packages/rigs/README.md.
// Run with node scripts/pack-rigs.mjs <input-dir>. Requires ffmpeg for the palette.
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { BVHLoader } from "three/addons/loaders/BVHLoader.js";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const input = (name) => readFileSync(join(process.argv[2], name));
const encode = (a) => Buffer.from(a.buffer).toString("base64");
const floats = (a) => encode(Float32Array.from(a));
const save = (name, data) =>
  writeFileSync("packages/rigs/" + name + ".json", JSON.stringify(data) + "\n");
async function pack(name, source, scale) {
  const b = input(source + ".glb"),
    len = b.readUInt32LE(12),
    g = JSON.parse(b.subarray(20, 20 + len));
  let rgb;
  if (g.images) {
    const view = g.bufferViews[g.images[0].bufferView],
      start = len + 28 + view.byteOffset;
    rgb = execFileSync(
      "ffmpeg",
      [
        "-loglevel",
        "error",
        "-i",
        "pipe:0",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "pipe:1",
      ],
      { input: b.subarray(start, start + view.byteLength) },
    );
    delete g.materials[0].pbrMetallicRoughness.baseColorTexture;
    b.fill(32, 20, len + 20);
    b.write(JSON.stringify(g), 20);
  }
  const { scene, animations } = await new GLTFLoader().parseAsync(
    Uint8Array.from(b).buffer,
    "",
  );
  scene.updateMatrixWorld(true);
  const meshes = [];
  scene.traverse((o) => {
    if (o.isSkinnedMesh) meshes.push(o);
  });
  const skeleton = meshes[0].skeleton;
  const origin = skeleton.bones[0].getWorldPosition(new T.Vector3());
  origin.y = new T.Box3().setFromObject(scene, true).min.y;
  const world = new T.Matrix4()
    .makeScale(-scale, scale, -scale)
    .multiply(new T.Matrix4().makeTranslation(-origin.x, -origin.y, -origin.z));
  const position = [],
    normal = [],
    indices = [],
    joint = [],
    weight = [],
    color = [],
    names = [],
    rest = [],
    inverses = [];
  const map = new Map();
  function index(bone) {
    if (!map.has(bone)) {
      map.set(bone, names.length);
      names.push(bone.name);
      const bind = world.clone().multiply(bone.matrixWorld);
      rest.push(...new T.Vector3().setFromMatrixPosition(bind).toArray());
      inverses.push(bind.invert());
    }
    return map.get(bone);
  }
  for (const m of meshes) {
    const a = m.geometry.attributes,
      base = position.length / 3,
      mat = world.clone().multiply(m.matrixWorld);
    for (let i = 0; i < a.position.count; i++) {
      const v = new T.Vector3()
        .fromBufferAttribute(a.position, i)
        .applyMatrix4(mat);
      position.push(...v.toArray());
      normal.push(
        ...new T.Vector3()
          .fromBufferAttribute(a.normal, i)
          .transformDirection(mat)
          .toArray(),
      );
      let tint = m.material.color;
      if (rgb) {
        const offset =
          3 *
          (Math.min(31, Math.max(0, Math.floor(a.uv.getY(i) * 32))) * 8192 +
            Math.min(8191, Math.max(0, Math.floor(a.uv.getX(i) * 8192))));
        tint = new T.Color()
          .fromArray(rgb, offset)
          .multiplyScalar(1 / 255)
          .convertSRGBToLinear();
      }
      color.push(...tint.toArray());
      for (let k = 0; k < 4; k++) {
        let w = a.skinWeight.getComponent(i, k);
        weight.push(w);
        joint.push(
          w ? index(m.skeleton.bones[a.skinIndex.getComponent(i, k)]) : 0,
        );
      }
    }
    for (const j of m.geometry.index.array) indices.push(j + base);
  }
  const clips = {};
  if (name === "horse") {
    // Bake the tack into the existing horse draw. The reins follow the
    // bridle and the withers, without a separate physics simulation.
    function strap(start, end, radius, tint, first, last = first) {
      const a = new T.Vector3(...start),
        b = new T.Vector3(...end);
      const delta = b.clone().sub(a);
      const g = new T.CylinderGeometry(radius, radius, delta.length(), 6)
        .applyQuaternion(
          new T.Quaternion().setFromUnitVectors(
            new T.Vector3(0, 1, 0),
            delta.clone().normalize(),
          ),
        )
        .translate(...a.clone().lerp(b, 0.5).toArray());
      const base = position.length / 3,
        ink = new T.Color(tint);
      for (let i = 0; i < g.attributes.position.count; i++) {
        const point = new T.Vector3().fromBufferAttribute(
          g.attributes.position,
          i,
        );
        position.push(...point.toArray());
        normal.push(
          ...new T.Vector3()
            .fromBufferAttribute(g.attributes.normal, i)
            .toArray(),
        );
        color.push(...ink.toArray());
        const endWeight = point.distanceTo(a) < point.distanceTo(b) ? 0 : 1;
        joint.push(names.indexOf(endWeight ? last : first), 0, 0, 0);
        weight.push(1, 0, 0, 0);
      }
      for (const j of g.index.array) indices.push(j + base);
    }
    for (const sign of [-1, 1]) {
      const bit = [sign * 0.126, 1.695, -1.408];
      strap(bit, [sign * 0.136, 2.025, -1.097], 0.016, 0x382216, "Head");
      strap(bit, [sign * 0.14, 1.74, -1.42], 0.031, 0xc89643, "Head");
      strap(
        bit,
        [sign * 0.215, 1.517, -0.84],
        0.011,
        0x2d1f17,
        "Head",
        "Torso3",
      );
      strap(
        [sign * 0.215, 1.517, -0.84],
        [sign * 0.22, 1.82, -0.24],
        0.011,
        0x2d1f17,
        "Torso3",
        "Torso2",
      );
      strap(
        [sign * 0.343, 1.21, -0.155],
        [sign * 0.3, 0.99, -0.155],
        0.035,
        0x34251a,
        "Torso2",
      );
      strap(
        [sign * 0.343, 1.21, -0.155],
        [sign * 0.25, 1.53, -0.155],
        0.035,
        0x34251a,
        "Torso2",
      );
    }
    strap([-0.126, 1.74, -1.42], [0.126, 1.74, -1.42], 0.016, 0x382216, "Head");
    const mix = new T.AnimationMixer(scene);
    for (const key of ["Idle", "Walk", "Gallop"]) {
      const clip = animations.find((a) => a.name === key),
        values = [];
      mix.stopAllAction();
      mix.clipAction(clip).play();
      for (let i = 0; i < 32; i++) {
        mix.setTime((clip.duration * i) / 32);
        scene.updateMatrixWorld(true);
        for (const [bone, id] of map) {
          const m = world
            .clone()
            .multiply(bone.matrixWorld)
            .multiply(inverses[id]);
          values.push(...m.elements);
        }
      }
      clips[key] = floats(values);
    }
  }
  console.log(
    name,
    names,
    rest.map((x) => +x.toFixed(2)).slice(0, 12),
    color.length / 3,
  );
  save(name, {
    names,
    rest,
    position: floats(position),
    normal: floats(normal),
    color: floats(color),
    joint: encode(Uint8Array.from(joint)),
    weight: floats(weight),
    indices: encode(Uint16Array.from(indices)),
    clips,
  });
}
await pack("knight", "isC73B8SKq", 0.414);
await pack("horse", "qvTrSG9pZF", 0.46);
// Retain root-relative joint paths. Discard world translation and the T-pose.
function take(file, start, end, loop) {
  const { skeleton: s, clip } = new BVHLoader().parse(
    input(file + ".bvh").toString(),
  );
  const root = s.bones[0],
    mix = new T.AnimationMixer(root);
  mix.clipAction(clip).play();
  const point = (name) =>
    s.getBoneByName(name).getWorldPosition(new T.Vector3());
  const rows = [];
  for (let i = 0; i <= 32; i++) {
    mix.setTime(start + ((end - start) * i) / 32);
    root.updateMatrixWorld(true);
    const p = point("Hips"),
      chest = point("Spine1").sub(p),
      l = point("LeftArm").sub(p),
      r = point("RightArm").sub(p);
    const row = [p.y, chest.x, chest.z, l.y - r.y, l.z - r.z];
    for (const limb of ["LeftFoot", "RightFoot", "LeftHand", "RightHand"])
      row.push(...point(limb).sub(p).toArray());
    rows.push(row);
  }
  const mean = rows.reduce((s, row) => s + row[0], 0) / rows.length;
  return rows.map((row, i) =>
    row.map(
      (v, k) =>
        +(
          (v -
            (k === 0 ? mean : 0) -
            (loop ? (rows[32][k] - rows[0][k]) * (i / 32 - 0.5) : 0)) *
          0.052
        ).toFixed(5),
    ),
  );
}
save("human", {
  walk: take("01", 1.11, 2.21, true),
  run: take("03", 0.405, 1.185, true),
  cut: take("07", 0.79, 1.66, false),
  slash: take("07", 4.35, 5.43, false),
});
