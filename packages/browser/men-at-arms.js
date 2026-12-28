import { maps, mapPart, tile } from "../rigs/textures.ts";
import { Capture, RigPool } from "../rigs/index.ts";
import { Step, envelope } from "../locomotion.ts";
// Articulated near models. All soldiers share a small set of part meshes.
// Local forward is -Z, as in the battle core. Dimensions are field units.
import * as T from "three";
import roster from "../../content/unit-types.json";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
const steel = 0x9caabb,
  trim = 0xd6e0e5,
  iron = 0x435064,
  mail = 0x303743,
  leather = 0x4c3025,
  gold = 0xd6a356,
  wood = 0x925432,
  linen = 0xe6dcc0;
function color(g, tint, x, y, z) {
  g.translate(x, y, z);
  const c = new T.Color(tint),
    v = new Float32Array(3 * g.attributes.position.count);
  // Bake gentle underside shading into shared vertices. No extra shadow pass.
  for (let i = 0; i < v.length; i += 3) {
    const light = 0.84 + 0.16 * g.attributes.normal.getY(i / 3);
    v[i] = c.r * light;
    v[i + 1] = c.g * light;
    v[i + 2] = c.b * light;
  }
  g.setAttribute("color", new T.BufferAttribute(v, 3));
  return g;
}
const block = (c, x, y, z, w, h, d, pitch = 0, roll = 0) =>
  color(new T.BoxGeometry(w, h, d).rotateX(pitch).rotateZ(roll), c, x, y, z);
const round = (c, x, y, z, w, h, d, pitch = 0) =>
  color(
    new T.SphereGeometry(1, 10, 7).scale(w, h, d).rotateX(pitch),
    c,
    x,
    y,
    z,
  );
const band = (c, y, top, bottom, h, depth = 1, x = 0, z = 0) =>
  color(
    new T.CylinderGeometry(top, bottom, h, 10).scale(1, 1, depth),
    c,
    x,
    y,
    z,
  );
function torso(cloth, archer) {
  const kit = [
    band(mail, 0.99, 0.188, 0.255, 0.24, 0.8),
    band(cloth, 1.016, 0.205, 0.26, 0.18, 0.84),
    band(archer ? cloth : steel, 1.28, 0.268, 0.185, 0.37, 0.79),
    round(archer ? cloth : steel, 0, 1.4, -0.014, 0.269, 0.145, 0.207),
    band(leather, 1.105, 0.215, 0.213, 0.071, 0.86),
    block(gold, 0, 1.1, -0.192, 0.073, 0.056, 0.02),
    band(mail, 1.525, 0.135, 0.209, 0.118, 0.89),
    band(iron, 1.555, 0.152, 0.175, 0.038),
    round(archer ? 0xb67951 : iron, 0, 1.685, 0, 0.148, 0.176, 0.155),
    round(steel, 0, 1.776, 0.012, 0.17, 0.148, 0.191),
    band(iron, 1.745, 0.165, archer ? 0.248 : 0.175, 0.045, 1.08),
    band(trim, 1.761, 0.166, 0.17, 0.019, 1.12),
    ...[-1, 1].map((s) =>
      round(archer ? cloth : steel, s * 0.263, 1.428, 0, 0.123, 0.114, 0.151),
    ),
  ];
  if (archer) {
    kit.push(
      block(leather, 0, 1.317, -0.201, 0.049, 0.46, 0.023, 0, 0.63),
      block(leather, 0.13, 1.29, 0.223, 0.126, 0.55, 0.124, 0, -0.28),
    );
    for (let i = 0; i < 5; i++) {
      const x = 0.148 + i * 0.024;
      kit.push(
        block(wood, x, 1.615, 0.225, 0.013, 0.235, 0.013, 0, -0.28),
        block(linen, x + 0.024, 1.715, 0.225, 0.017, 0.089, 0.045, 0, -0.28),
      );
    }
  } else {
    kit.push(
      band(steel, 1.83, 0.038, 0.168, 0.184, 1.12),
      block(0x121821, 0, 1.702, -0.15, 0.237, 0.045, 0.047),
      round(steel, 0, 1.641, -0.098, 0.159, 0.079, 0.139),
      block(trim, 0, 1.666, -0.221, 0.015, 0.106, 0.019, -0.38),
      band(trim, 1.17, 0.23, 0.213, 0.031, 0.8),
      block(cloth, 0, 1.33, -0.218, 0.16, 0.34, 0.023),
      block(linen, 0, 1.345, -0.232, 0.026, 0.188, 0.013),
      block(linen, 0, 1.382, -0.233, 0.108, 0.029, 0.012),
    );
    for (let s of [-1, 1])
      for (let i = 1; i <= 3; i++)
        kit.push(
          block(
            mail,
            s * i * 0.032,
            1.647,
            -0.237 + i * i * 0.0035,
            0.012,
            0.032,
            0.009,
          ),
        );
  }
  return kit;
}
function shield(cloth, english, pattern) {
  // A continuous heater shield outline avoids steps along the rim.
  function face(w, h, d, z, tint) {
    const path = new T.Shape();
    path.moveTo(-w, h);
    path.lineTo(w, h);
    path.bezierCurveTo(w, -0.07, w * 0.93, -0.25, 0, -h - 0.06);
    path.bezierCurveTo(-w * 0.93, -0.25, -w, -0.07, -w, h);
    const g = new T.ExtrudeGeometry(path, {
      depth: d,
      bevelEnabled: false,
      curveSegments: 12,
    });
    g.setIndex(
      Array.from({ length: g.attributes.position.count }, (_, i) => i),
    );
    return color(g, tint, 0, 0, z);
  }
  const kit = [
    face(0.3, 0.365, 0.038, -0.022, 0x997345),
    face(0.287, 0.352, 0.009, -0.031, cloth),
  ];
  kit.push(block(leather, 0, 0, 0.033, 0.067, 0.5, 0.036));
  const paint = english ? linen : gold;
  if (pattern === 1) {
    kit.push(block(paint, 0, 0.1, -0.035, 0.535, 0.092, 0.008));
    for (const x of [-0.11, 0, 0.11])
      kit.push(round(paint, x, -0.036, -0.036, 0.031, 0.031, 0.005));
  } else if (pattern === 2) {
    for (const sign of [-1, 1])
      kit.push(
        block(paint, 0, 0.062, -0.035, 0.064, 0.607, 0.008, 0, sign * 0.74),
      );
  } else if (english)
    kit.push(
      block(linen, 0, 0.041, -0.034, 0.098, 0.672, 0.006),
      block(linen, 0, 0.12, -0.034, 0.55, 0.098, 0.006),
    );
  else
    for (const [x, y] of [
      [-0.124, 0.17],
      [0.124, 0.17],
      [0, -0.12],
    ]) {
      kit.push(
        block(gold, x, y, -0.034, 0.04, 0.2, 0.006),
        block(gold, x, y - 0.029, -0.034, 0.133, 0.026, 0.006),
      );
      for (let s of [-1, 1])
        kit.push(
          block(
            gold,
            x + 0.043 * s,
            y + 0.014,
            -0.034,
            0.031,
            0.117,
            0.007,
            0,
            -s * 0.63,
          ),
        );
    }
  return kit;
}
function horse(cloth) {
  return [
    round(0x75422c, 0, 1.15, 0.06, 0.37, 0.42, 0.903),
    round(0x72402c, 0, 1.52, -0.65, 0.23, 0.62, 0.278, -0.55),
    round(0x845032, 0, 1.86, -1, 0.19, 0.2, 0.344, -0.51),
    round(leather, 0, 1.72, -1.23, 0.155, 0.137, 0.16),
    block(0x302320, 0, 1.67, -0.505, 0.139, 1.04, 0.17, -0.55),
    block(0x302320, 0, 0.96, 0.96, 0.115, 0.93, 0.14, -0.27),
    round(cloth, 0, 1.19, 0.08, 0.409, 0.433, 0.53),
    round(leather, 0, 1.55, 0.09, 0.364, 0.13, 0.412),
    ...[-1, 1].flatMap((s) => [
      block(0x542a20, 0.104 * s, 2.073, -0.872, 0.068, 0.216, 0.082, 0.24),
      round(0x161219, 0.177 * s, 1.922, -1.018, 0.027, 0.03, 0.039),
      block(leather, 0.18 * s, 1.84, -1.12, 0.025, 0.048, 0.8, -0.52),
      block(gold, 0.192 * s, 1.794, -1.206, 0.03, 0.084, 0.085),
    ]),
  ];
}
export function createFigures(scene) {
  const meshes = [],
    limit = 1500;
  const polished = new T.MeshPhongMaterial({
    vertexColors: true,
    specular: 0x555968,
    shininess: 42,
    flatShading: false,
  });
  const kit = new T.MeshStandardMaterial({ ...maps, vertexColors: true });
  function painted(cloth, english, pattern) {
    const shapes = shield(cloth, english, pattern);
    for (const [i, g] of shapes.entries()) {
      if (i < 2) {
        const { position: p, uv } = g.attributes;
        for (let j = 0; j < p.count; j++)
          uv.setXY(j, p.getX(j) / 0.61 + 0.5, p.getY(j) / 0.87 + 0.51);
      }
      mapPart(g, i === 1 ? tile.wood : tile.plain);
    }
    return part(shapes, 1, kit);
  }
  function part(shapes, multiple = 1, material = polished) {
    const m = new T.InstancedMesh(
      mergeGeometries(shapes),
      material,
      limit * multiple,
    );
    m.frustumCulled = false;
    m.count = 0;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(m);
    meshes.push(m);
    return m;
  }
  const foot = new Step(),
    rigs = new RigPool(scene, 64, true),
    capture = new Capture();
  const armies = [0x285979, 0x9d3025].map((c, i) => ({
    foot: part(torso(c, false)),
    archer: part(torso(c, true)),
    shield: [
      painted(c, !i, 0),
      painted(i ? 0x742728 : 0x273c5c, !i, 1),
      painted(i ? 0x964732 : 0x376771, !i, 2),
    ],
    horse: part(horse(c)),
    fallen: part([
      ...torso(c, false),
      ...[-1, 1].flatMap((s) => [
        block(mail, 0.15 * s, 0.53, 0, 0.181, 0.82, 0.19, 0, s * 0.086),
        block(leather, 0.19 * s, 0.143, -0.04, 0.18, 0.27, 0.25),
        block(iron, 0.376 * s, 1.171, 0, 0.154, 0.62, 0.152, 0, s * 0.31),
      ]),
    ]),
  }));
  const blade = part([
    band(leather, 0, 0.023, 0.023, 0.25),
    band(gold, -0.134, 0.043, 0.039, 0.08),
    block(gold, 0, 0.126, 0, 0.274, 0.038, 0.046),
    block(trim, 0, 0.512, 0, 0.066, 0.759, 0.034),
    block(steel, 0, 0.51, 0.019, 0.016, 0.757, 0.01),
    band(trim, 0.945, 0.001, 0.04, 0.125, 0.54),
  ]);
  const axe = part([
    band(wood, 0.17, 0.025, 0.025, 0.74),
    block(iron, 0, 0.47, -0.07, 0.064, 0.17, 0.23),
    block(trim, 0, 0.47, -0.191, 0.046, 0.21, 0.03),
  ]);
  const lance = part([
    band(wood, 0.79, 0.026, 0.031, 3.54),
    band(steel, 2.72, 0.002, 0.071, 0.32),
    band(gold, 2.54, 0.038, 0.042, 0.08),
  ]);
  const bow = part([
    color(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(
          [-1, -0.75, -0.5, 0, 0.5, 0.75, 1].map(
            (t) => new T.Vector3(0, 0.938 * t, 0.19 * t * t),
          ),
        ),
        24,
        0.016,
        7,
        false,
      ),
      wood,
      0,
      0,
      0,
    ),
  ]);
  const crossbow = part([
    block(wood, 0, 0, 0, 0.067, 0.085, 0.83),
    block(iron, 0, 0, -0.305, 0.86, 0.036, 0.054),
    block(steel, 0, 0.052, -0.14, 0.017, 0.018, 0.65),
  ]);
  const string = part([band(linen, 0, 0.005, 0.005, 1)], 2);
  const shaft = part([
    block(wood, 0, 0, -0.43, 0.017, 0.017, 0.86),
    block(iron, 0, 0, -0.868, 0.04, 0.032, 0.073),
  ]);
  const sleeves = [mail, 0x77523c].map((c) =>
    part([band(c, 0, 0.087, 0.084, 1)], 2),
  );
  const arms = [steel, leather].map((c) =>
    part(
      [band(c, 0, 0.072, 0.089, 1), band(iron, 0.34, 0.078, 0.078, 0.11)],
      2,
    ),
  );
  const glove = part([round(leather, 0, 0, 0, 0.079, 0.088, 0.09)], 2);
  const thighs = part([band(mail, 0, 0.104, 0.09, 1)], 2);
  const shin = part(
    [band(leather, 0, 0.087, 0.063, 1), band(iron, 0.39, 0.099, 0.098, 0.25)],
    2,
  );
  const boots = part(
    [
      block(0x302320, 0, 0, -0.045, 0.16, 0.126, 0.284),
      band(leather, 0.05, 0.077, 0.081, 0.099),
    ],
    2,
  );
  // Merge the seat, bound saddle blanket, girth and irons into the existing
  // saddle instance. All dimensions below are relative to the moving seat.
  const tack = [
    round(leather, 0, 0, 0, 0.343, 0.115, 0.405),
    round(0x39251a, 0, 0.09, 0.296, 0.298, 0.172, 0.074, -0.25),
    round(0x563325, 0, 0.085, -0.292, 0.234, 0.147, 0.079, 0.32),
  ];
  for (const sign of [-1, 1]) {
    const curve = (tint, radius, points) =>
      color(
        new T.TubeGeometry(
          new T.CatmullRomCurve3(
            points.map(([x, y, z]) => new T.Vector3(x * sign, y, z)),
          ),
          12,
          radius,
          6,
          false,
        ),
        tint,
        0,
        0,
        0,
      );
    // Draped wool follows the back and flares over the ribs.
    const cloth = new T.PlaneGeometry(1, 1, 16, 10);
    const pos = cloth.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const z = -sign * pos.getX(i) * 0.97 + 0.045,
        t = 0.5 - pos.getY(i);
      pos.setXYZ(
        i,
        sign *
          (0.09 +
            0.033 * Math.max(0, (z - 0.18) / 0.35) * Math.sin(Math.PI * t) +
            0.312 * Math.sin(t * 1.52) +
            0.009 * Math.sin(24 * z) * t),
        0.046 +
          0.112 * Math.max(0, (z - 0.18) / 0.35) * (1 - t * t) -
          0.505 * t * t +
          0.115 * t ** 4 * (z * 2) ** 4,
        z,
      );
    }

    cloth.computeVertexNormals();
    tack.push(
      color(cloth, 0x672c24, 0, 0, 0),
      curve(
        0xc29d5e,
        0.013,
        [-0.44, -0.25, 0, 0.27, 0.53].map((z) => [
          0.406 + 0.009 * Math.sin(24 * z),
          -0.45 + 0.115 * (2 * z) ** 4,
          z,
        ]),
      ),
      curve(leather, 0.027, [
        [0.25, 0, -0.17],
        [0.417, -0.26, -0.17],
        [0.39, -0.47, -0.17],
        [0.285, -0.64, -0.17],
        [0.04, -0.7, -0.17],
      ]),
      curve(0x34251a, 0.022, [
        [0.283, 0, 0.07],
        [0.42, -0.22, 0.025],
        [0.445, -0.48, -0.17],
        [0.435, -0.57, -0.25],
      ]),
      curve(iron, 0.012, [
        [0.326, -0.73, -0.25],
        [0.34, -0.6, -0.25],
        [0.41, -0.55, -0.25],
        [0.49, -0.6, -0.25],
        [0.502, -0.73, -0.25],
      ]),
      block(iron, sign * 0.414, -0.73, -0.25, 0.192, 0.025, 0.085),
      block(0xb59053, sign * 0.448, -0.438, -0.134, 0.026, 0.057, 0.058, 0.61),
    );
  }
  for (const piece of tack)
    mapPart(piece, piece.type === "PlaneGeometry" ? tile.wool : tile.leather);
  const saddle = part(tack, 1, kit);
  // A single instanced bridle batch follows the horse head bone, including
  // its idle motion. Positions are in the same bind space as the mount.
  const straps = [];
  for (const sign of [-1, 1]) {
    const strap = (points) =>
      color(
        new T.TubeGeometry(
          new T.CatmullRomCurve3(
            points.map(([x, y, z]) => new T.Vector3(sign * x, y, z)),
          ),
          10,
          0.015,
          6,
          false,
        ),
        0x382216,
        0,
        0,
        0,
      );
    straps.push(
      strap([
        [0.13, 1.695, -1.408],
        [0.16, 1.81, -1.29],
        [0.163, 1.92, -1.182],
        [0.115, 2.035, -1.1],
        [0, 2.058, -1.1],
      ]),
      strap([
        [0.133, 1.704, -1.4],
        [0.104, 1.767, -1.438],
        [0.074, 1.807, -1.46],
        [0, 1.832, -1.46],
      ]),
      strap([
        [0.161, 1.912, -1.19],
        [0.138, 1.983, -1.28],
        [0.09, 2.024, -1.33],
        [0, 2.04, -1.355],
      ]),
      round(gold, 0.17 * sign, 1.91, -1.19, 0.01, 0.021, 0.021),
      round(iron, 0.14 * sign, 1.702, -1.407, 0.009, 0.025, 0.025),
      round(0x291e18, 0.064 * sign, 1.694, -1.555, 0.012, 0.024, 0.026),
    );
  }
  const bridle = part(straps);
  const upper = part([band(0x70412b, 0, 0.128, 0.077, 1)], 4);
  const lower = part(
    [
      band(0x422a21, 0, 0.074, 0.052, 1),
      round(0x512d23, 0, 0.49, 0, 0.089, 0.165, 0.091),
      band(0x211d1a, -0.405, 0.074, 0.091, 0.22),
    ],
    4,
  );
  // Vertex alpha softens the contact shadow without a shadow-map pass.
  const disc = color(
    new T.CircleGeometry(1, 14).rotateX(-Math.PI / 2),
    0x241e1b,
    0,
    0,
    0,
  );
  const rgba = new Float32Array(disc.attributes.position.count * 4);
  for (let i = 0; i < disc.attributes.position.count; i++) {
    rgba.set(disc.attributes.color.array.subarray(i * 3, i * 3 + 3), 4 * i);
    rgba[4 * i + 3] = i === 0 ? 1 : 0;
  }
  disc.setAttribute("color", new T.BufferAttribute(rgba, 4));
  const shade = part(
    [disc],
    1,
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.72,
      vertexColors: true,
      depthWrite: false,
    }),
  );
  const root = new T.Matrix4(),
    local = new T.Object3D(),
    mat = new T.Matrix4(),
    axis = new T.Vector3(0, 1, 0),
    v = new T.Vector3();
  function commit(mesh) {
    local.updateMatrix();
    mesh.setMatrixAt(mesh.count++, mat.multiplyMatrices(root, local.matrix));
  }
  function place(
    m,
    x,
    y,
    z,
    pitch = 0,
    yaw = 0,
    roll = 0,
    sx = 1,
    sy = 1,
    sz = 1,
  ) {
    local.position.set(x, y, z);
    local.rotation.set(pitch, yaw, roll, "YXZ");
    local.scale.set(sx, sy, sz);
    commit(m);
  }
  function link(m, x, y, z, a, b, c) {
    v.set(a - x, b - y, c - z);
    local.position.set((x + a) / 2, (y + b) / 2, (z + c) / 2);
    local.scale.set(1, v.length(), 1);
    local.quaternion.setFromUnitVectors(axis, v.normalize());
    commit(m);
  }
  let count = 0;
  function add(
    x,
    y,
    z,
    angle,
    side,
    kind,
    phase,
    motion,
    action,
    melee,
    selected,
    unitType,
    id,
    tick,
    run,
    alarm,
    hit,
    fatigue,
    detailed,
  ) {
    if (count >= limit) return false;
    count++;
    const army = armies[side],
      mounted = kind === 1,
      archer = kind === 2 || kind === 10;
    root.makeRotationY(angle).setPosition(x, y, z);
    const rig = detailed
      ? rigs.soldier(
          root,
          !!side,
          kind === 2 ? "bow" : kind === 10 ? "crossbow" : "",
          id,
        )
      : undefined;
    capture.sample(phase, run, 1 - action / 0.4, id);
    const markers = capture.gait,
      cut = capture.attack;
    const bias = Math.sin(id * 73.11),
      variant = Math.sin(id * 3.771),
      breath = Math.sin(tick * (0.086 + 0.012 * variant) + id) * 0.012,
      stride = Math.sin(phase) * motion,
      beat = mounted
        ? run
          ? 0.078 * Math.cos(phase + 0.36)
          : 0.038 * Math.sin(phase * 2)
        : markers[0] * 0.85 - 0.026;
    let bob = beat * motion;
    const parry = Math.max(
      envelope(1 + action / 0.3, 0.38 + 0.13 * bias),
      0.76 * alarm,
      hit * 0.42,
    );
    const progress = 1 - action / 0.4,
      peak = 0.48 + 0.16 * variant;
    const swing = !archer || melee ? envelope(progress, peak) : 0;
    const recover =
      !archer || melee ? envelope((progress - peak) / (1 - peak), 0.49) : 0;
    const line = 0.68 * bias + 0.32 * Math.sin(id + tick * 0.06);

    place(
      shade,
      0.07,
      0.044,
      0.08,
      0,
      0,
      0,
      mounted ? 0.87 : 0.64,
      1,
      mounted ? 1.5 : 0.79,
    );
    if (mounted && rig) {
      bob = rigs.ride(root, phase, tick / 30, run, motion, id);
      place(saddle, 0, 1.58 + bob, 0);
      bridle.setMatrixAt(
        bridle.count++,
        mat.multiplyMatrices(root, rigs.headPose),
      );
    } else if (mounted) {
      const pitch = 0.047 * motion * Math.sin(phase - 0.48);
      place(army.horse, 0, bob, -1.15 * pitch, pitch);
      for (const side of [-1, 1])
        for (const end of [-1, 1]) {
          const sample = foot.hoof(phase, side, end, run, 2.45);
          const X = side * 0.216,
            Z = end * 0.524,
            ankle = Z + motion * sample.z,
            lift = sample.lift * motion,
            kneeY = 0.47 + 0.48 * lift + bob * 0.35,
            kneeZ = Z + 0.42 * (ankle - Z) + end * (0.074 + 0.48 * lift);
          link(upper, X, kneeY, kneeZ, X, 1.074 + bob, Z);
          link(lower, X, lift, ankle, X, kneeY, kneeZ);
        }
    }
    const lift =
      (mounted
        ? (rig ? 0.77 : 0.72) + 0.039 * motion * Math.sin(phase - 0.55)
        : 0) +
      bob -
      0.053 * swing -
      0.086 * alarm -
      0.079 * hit +
      breath;
    const body = archer ? army.archer : army.foot;
    if (!rig) {
      if (!body.instanceColor) body.setColorAt(0, normal);
      tint
        .copy(selected ? highlight : normal)
        .multiplyScalar(0.96 + 0.12 * variant);
      body.setColorAt(body.count, tint);
    }
    const lean =
      -markers[2] * motion * 0.75 +
      -0.062 -
      0.077 * swing -
      0.12 * alarm +
      0.19 * hit -
      0.00084 * fatigue -
      motion *
        (mounted ? 0.097 + 0.064 * Math.cos(phase - 0.42) : run ? 0.14 : 0.05);
    const yaw =
      1.4 * markers[4] * motion +
      (0.25 + 0.12 * line) * swing -
      0.15 * recover +
      0.068 * variant +
      (archer && !melee ? 0.32 : 0.095) * (1 - motion);
    const roll = markers[3] * motion * 1.35 + 0.175 * line * hit;
    // Rotate the torso about the belt, keeping the hips over the legs.
    if (rig)
      rig.torso(
        0.921 + lift,
        lean,
        yaw + cut[4] * swing + hit * 0.21 * line,
        roll,
        phase,
        motion,
        hit,
        bias,
      );
    else
      place(
        body,
        0.94 * roll,
        lift + 0.94 * (1 - Math.cos(lean)),
        -0.94 * lean,
        lean,
        yaw,
        roll,
      );
    for (const s of [-1, 1]) {
      const sample = foot.sample(
        phase + (s < 0 ? Math.PI : 0),
        4.08,
        run ? 0.41 : 0.565,
        run ? 0.25 : 0.14,
      );
      const X =
          s *
          (mounted ? 0.414 : 0.137 + (1 - motion) * (0.065 + 0.025 * variant)),
        hip = 0.864 + lift,
        footY = mounted
          ? rig
            ? bob + 0.94
            : lift + 0.17
          : 0.066 + sample.lift * motion,
        footZ = mounted
          ? -0.14
          : (sample.z +
              sample.lift * (-markers[s < 0 ? 7 : 10] - sample.z) * 1.8) *
              motion +
            s * (0.126 + 0.051 * bias) * (1 - motion),
        dy = hip - footY,
        len = Math.hypot(dy, footZ),
        bend = Math.sqrt(Math.max(0.003, 0.428 ** 2 - (len * len) / 4)),
        kneeZ = footZ / 2 - (bend * dy) / len,
        kneeY = (hip + footY) / 2 - (bend * footZ) / len;
      if (rig) {
        rig.limb(
          false,
          s,
          (mounted ? 0.238 : 0.145) * s,
          hip,
          0,
          X,
          kneeY,
          kneeZ,
          X,
          footY - 0.025,
          footZ,
        );
        continue;
      }
      link(thighs, X, kneeY, kneeZ, X, hip, 0);
      link(shin, X, footY, footZ, X, kneeY, kneeZ);
      place(
        boots,
        X,
        footY,
        footZ,
        mounted ? 0.15 : -0.9 * sample.lift * motion,
      );
    }
    function arm(sign, hx, hy, hz, pull = 0) {
      const sx = sign * 0.265 - 0.47 * roll,
        sz = 0.47 * lean - sx * yaw;
      const flex = Math.sqrt(
        Math.max(
          0,
          0.1225 - ((sx - hx) ** 2 + (1.407 - hy) ** 2 + (hz - sz) ** 2) * 0.25,
        ),
      );
      const ex = (sx + hx) / 2 + sign * flex * 0.5,
        ey = (1.407 + hy) / 2 - flex * 0.81 * (1 - pull) + pull * 0.12,
        ez = (hz + sz) * 0.5 + flex * (0.32 + 0.55 * pull);
      if (rig) {
        rig.limb(
          true,
          sign,
          sx,
          1.5 + lift,
          sz,
          ex,
          ey + lift,
          ez,
          hx,
          hy + lift,
          hz,
        );
        return;
      }
      link(sleeves[+archer], sx, 1.407 + lift, sz, ex, ey + lift, ez);
      link(arms[+archer], ex, ey + lift, ez, hx, hy + lift, hz);
      place(glove, hx, hy + lift, hz);
    }
    if (kind === 10 && !melee) {
      const reload = Math.min(1, Math.max(0, action / 0.55));
      const h = 1.41 - motion * 0.3 - 0.25 * reload - hit * 0.18;
      arm(-1, -0.06, h - 0.04, -0.54);
      arm(1, 0.05, h, -0.25);
      place(crossbow, 0, h + lift, -0.44);
      for (const sign of [-1, 1])
        link(
          string,
          0.43 * sign,
          h + lift,
          -0.745,
          0,
          h + lift,
          -0.34 - reload * 0.32,
        );
    } else if (archer && !melee) {
      // The core marks a release with a 0.55 s action. Recoil and lower the bow.
      const release = Math.min(1, Math.max(0, action / 0.55));
      const nock = Math.max(0, 1 - release * (2.1 + 0.36 * bias));
      const draw =
        (Math.max(0, (release - 0.76) / 0.24) + nock * nock * (3 - 2 * nock)) *
        (1 - motion * 0.84);
      const by =
          1.536 -
          0.38 * motion -
          0.22 * (1 - draw) -
          0.09 * alarm +
          0.028 * bias -
          0.22 * hit,
        bz = -0.64 + 0.31 * motion;
      const hand = bz + 0.21 + 0.41 * draw;
      const grip = -0.169 + 0.154 * draw,
        stringX = grip + 0.09 * draw;
      arm(-1, grip, by, bz);
      arm(1, stringX, by + 0.105 * draw, hand, draw);
      place(bow, grip, by + lift, bz);
      for (const s of [-1, 1])
        link(
          string,
          grip,
          by + lift + s * 0.938,
          bz + 0.19,
          stringX,
          by + lift + 0.105 * draw,
          hand,
        );
      if (motion < 0.5 && (release === 0 || nock > 0.15))
        place(
          shaft,
          stringX,
          by + lift + 0.105 * draw,
          hand,
          -Math.atan2(0.105 * draw, hand - bz),
          Math.atan2(stringX - grip, hand - bz),
        );
    } else {
      const blend = mounted ? 0 : swing;
      const hx =
          0.365 -
          (mounted ? 0.05 : 0.194 + 0.14 * line) * swing +
          0.04 * variant +
          blend * (-cut[14] - 0.23) * 0.55,
        hy =
          1.14 +
          (0.24 + 0.16 * line) * swing +
          0.065 * stride +
          0.14 * recover +
          0.061 * bias -
          0.16 * hit +
          blend * (cut[15] - 0.2) * 0.7,
        hz =
          -0.25 -
          0.369 * swing +
          0.108 * stride +
          0.09 * recover +
          blend * (0.22 - cut[16]) * 0.75 -
          (mounted ? 0 : motion * markers[16] * 0.48);
      arm(1, hx, hy, hz);
      const sidearm = roster[unitType]?.sidearm;
      place(
        mounted ? lance : sidearm === "axe" ? axe : blade,
        hx,
        hy + lift,
        hz,
        mounted
          ? -1.07 - 0.54 * swing
          : -0.35 -
              (1.42 + 0.37 * line) * swing +
              0.15 * stride +
              0.39 * recover -
              0.41 * hit,
        0.12 + 0.21 * line * swing,
        -0.22 + 0.16 * bias + (0.46 + 0.51 * line) * swing - 0.26 * recover,
        1,
        sidearm === "dagger" ? 0.55 : 1,
      );
      if (!archer) {
        const guard =
          1.145 +
          hit * (0.1 + 0.12 * bias) +
          0.23 * parry +
          0.054 * variant -
          0.033 * stride;
        arm(-1, mounted ? -0.22 : -0.28, guard, -0.35 - 0.084 * parry);
        place(
          army.shield[(Math.imul(id, 0x85ebca6b) >>> 16) % 3],
          -0.269,
          guard + lift,
          -0.425 - 0.084 * parry,
          -0.15,
          0.42 + 0.13 * bias - 0.18 * parry,
          -0.124 * parry + 0.072 * variant,
          (mounted ? 0.75 : 0.86) + 0.05 * variant,
          (mounted ? 0.74 : 0.84) + 0.06 * bias,
          1,
        );
      } else arm(-1, -0.35, 1.14, -0.27);
    }
    return true;
  }
  const tint = new T.Color();
  const highlight = new T.Color(1.33, 1.18, 0.88),
    normal = new T.Color(1, 1, 1);
  return {
    add,
    collapse(x, y, z, angle, id, kind, age, side) {
      const mesh = armies[side].fallen;
      if (mesh.count >= limit) return;
      const bias = Math.sin(id * 32.1),
        f = Math.min(1, age / (17 + bias * 4)),
        t = f * f * (3 - 2 * f);
      root
        .makeRotationY(angle + bias * t)
        .setPosition(x, y + 0.24 * t + (kind === 1 ? 0.7 * (1 - t) : 0), z);
      place(mesh, 0, 0, 0, (bias < 0 ? -1 : 1) * 1.57 * t, 0, 0.15 * bias * t);
    },
    reset() {
      rigs.reset();
      count = 0;
      for (const m of meshes) m.count = 0;
    },
    finish() {
      rigs.finish();
      for (const m of meshes) {
        m.visible = m.count > 0;
        if (!m.visible) continue;
        for (const a of [m.instanceMatrix, m.instanceColor])
          if (a) {
            a.clearUpdateRanges();
            a.addUpdateRange(0, m.count * a.itemSize);
            a.needsUpdate = true;
          }
      }
    },
  };
}
