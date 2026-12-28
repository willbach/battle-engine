import { atlasU, atlasV, tile } from "./textures";
import * as T from "three";

// Shared human mesh in the shared T-pose. Bake the clothing and kit into one
// indexed skin at startup, including the quiver when the bow is put away.
export function humanMesh(
  red: boolean,
  joints: Record<string, number>,
  kit: "bow" | "crossbow" | "plate",
  style = 0,
) {
  const p: number[] = [],
    n: number[] = [],
    c: number[] = [],
    uv: number[] = [],
    ix: number[] = [],
    bones: number[] = [],
    weights: number[] = [];
  const plate = kit === "plate",
    cross = kit === "crossbow",
    mail = 0x696b6c;
  const wool = (
      red
        ? [0x884735, 0x74312b, 0x914f37, 0x643a39]
        : [0x3d5861, 0x364459, 0x536869, 0x3c4651]
    )[style],
    trim = red ? 0xd4a45f : 0xd9c899,
    hood = red ? 0x66302a : 0x1e3949;
  const steel = [0xb6b8b8, 0x888f95, 0xc0b7a7, 0x999ea3][style],
    iron = 0x48525c,
    belt = [0x46291e, 0x271f1a, 0x623824, 0x35281d][style],
    hide = 0x835337,
    brass = 0xcb9344;
  function add(g: T.BufferGeometry, bone: string, color: number, hem = false) {
    // Keep the entire visor, sights and hinges in the same head space.
    if (bone === "Head") {
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i),
          z = pos.getZ(i);
        const crown = T.MathUtils.smoothstep(y, 1.77, 1.94);
        const brim = !plate && y >= 1.75 && y < 1.78 && color === steel;
        const scale = brim ? [1, 0.8, 1.09, 0.92][style] : 1;
        const snout = plate ? T.MathUtils.smoothstep(-z, 0.15, 0.25) : 0;
        pos.setXYZ(
          i,
          pos.getX(i) * scale,
          y + crown * [0, 0.046, -0.034, 0.022][style],
          z * scale -
            snout * [0, 0.048, -0.018, 0.021][style] +
            crown * [0, 0.019, -0.017, 0.006][style],
        );
      }
      g.translate(0, -1.58, 0)
        .scale(plate ? 0.84 : 0.91, 0.94, 0.94)
        .translate(0, 1.58, 0);
    }
    const base = p.length / 3,
      ink = new T.Color(color);
    const a = g.attributes;
    for (let i = 0; i < a.position.count; i++) {
      const x = a.position.getX(i),
        y = a.position.getY(i),
        z = a.position.getZ(i);
      p.push(x, y, z);
      n.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i));
      const shade = 0.93 + 0.07 * a.normal.getY(i);
      c.push(ink.r * shade, ink.g * shade, ink.b * shade);
      const id =
        color === steel || color === iron || color === brass
          ? tile.steel
          : color === mail
            ? tile.mail
            : color === belt || color === hide
              ? tile.leather
              : color === hood || color === wool
                ? tile.wool
                : tile.plain;
      uv.push(
        atlasU(id, T.MathUtils.clamp(a.uv.getX(i), 0, 1)),
        atlasV(id, a.uv.getY(i)),
      );
      const w = hem ? Math.max(0, Math.min(1, (1.06 - y) * 3.1)) : 0;
      if (bone.startsWith("UpperArm")) {
        const side = bone.slice(-1),
          d = Math.abs(x);
        const elbow = T.MathUtils.smoothstep(d, 0.505, 0.65);
        const shoulder = 1 - T.MathUtils.smoothstep(d, 0.18, 0.32);
        bones.push(joints[bone], joints["LowerArm" + side], joints.Spine2, 0);
        weights.push(1 - elbow - shoulder, elbow, shoulder, 0);
      } else {
        bones.push(joints[bone], joints[x < 0 ? "HemL" : "HemR"], 0, 0);
        weights.push(1 - w, w, 0, 0);
      }
    }
    for (const i of g.index!.array) ix.push(base + i);
  }
  function oval(
    b: string,
    col: number,
    x: number,
    y: number,
    z: number,
    rx: number,
    ry: number,
    rz: number,
  ) {
    add(
      new T.SphereGeometry(
        1,
        rx > 0.08 ? 12 : rx < 0.014 ? 6 : 8,
        rx > 0.08 ? 8 : rx < 0.014 ? 3 : 5,
      )
        .scale(rx, ry, rz)
        .translate(x, y, z),
      b,
      col,
    );
  }
  function tube(
    b: string,
    col: number,
    start: number[],
    end: number[],
    r: number,
    R = r,
    sections = 10,
  ) {
    const from = new T.Vector3(...start),
      to = new T.Vector3(...end),
      dir = to.clone().sub(from);
    const g = new T.CylinderGeometry(
      R,
      r,
      dir.length(),
      sections,
    ).applyQuaternion(
      new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        dir.normalize(),
      ),
    );
    add(g.translate(...from.lerp(to, 0.5).toArray()), b, col);
  }
  function panel(
    col: number,
    y: number,
    h: number,
    bottom: number,
    top: number,
    depth: number,
    hem = false,
  ) {
    add(
      new T.CylinderGeometry(top, bottom, h, 24, 1)
        .scale(1, 1, depth)
        .translate(0, y, 0),
      "Root",
      col,
      hem,
    );
  }
  // Elliptical sections follow the anatomical outline. Share vertices across
  // adjacent rings so light and joint weights flow through the whole sleeve.
  type Section = [number, number, number, number?];
  function loft(
    bone: string,
    col: number,
    rows: Section[],
    offset = 0,
    arm = 0,
    fold = 0,
    hem = false,
  ) {
    const g = new T.BufferGeometry(),
      vertices: number[] = [],
      triangles: number[] = [],
      coords: number[] = [];
    const count = arm ? 12 : fold ? 32 : bone === "Head" ? 28 : 20;
    for (const [j, [height, width, depth, z = 0]] of rows.entries()) {
      // Duplicate the seam for UVs, then join its normals below.
      for (let k = 0; k <= count; k++) {
        coords.push(
          k / count,
          (height - rows[0][0]) / (rows[rows.length - 1][0] - rows[0][0]),
        );
        const a = (k * 2 * Math.PI) / count;
        const ripple =
          fold *
          (Math.sin(8 * a + height * 2 + style) +
            0.55 * Math.cos(5 * a - height * 6) +
            0.4 * Math.sin(11 * a + height * 10 + style) +
            (hem
              ? 0
              : 0.65 * Math.sin(height * 76 + 2 * Math.cos(a * 3 + style))));
        const x = (width + ripple) * Math.sin(a),
          Z = z + (depth + ripple) * Math.cos(a);
        // A raised centre line catches light along the breastplate and greaves.
        const ridge =
          plate && col === steel && !arm
            ? Math.pow(Math.max(0, -Math.cos(a)), 18)
            : 0;
        if (arm) vertices.push(arm * height, 1.54 - arm * x, Z + 0.014);
        else
          vertices.push(
            offset + x,
            height,
            Z -
              ridge *
                (bone === "Spine2"
                  ? 0.034
                  : bone === "Head" && height < 1.72
                    ? 0.029
                    : 0.009),
          );
        if (j && k < count) {
          const stride = count + 1,
            l = (j - 1) * stride + k;
          triangles.push(
            l,
            l + 1,
            l + stride,
            l + 1,
            l + stride + 1,
            l + stride,
          );
        }
      }
    }
    g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(coords, 2));
    g.setIndex(triangles);
    g.computeVertexNormals();
    const normals = g.attributes.normal,
      v = new T.Vector3(),
      w = new T.Vector3();
    for (let i = 0; i < normals.count; i += count + 1) {
      v.fromBufferAttribute(normals, i)
        .add(w.fromBufferAttribute(normals, i + count))
        .normalize();
      normals.setXYZ(i, v.x, v.y, v.z);
      normals.setXYZ(i + count, v.x, v.y, v.z);
    }
    add(g, bone, col, hem);
  }
  loft(
    "Root",
    wool,
    [
      [0.749, 0.275, 0.225],
      [0.78, 0.278, 0.219],
      [0.89, 0.254, 0.19],
      [0.99, 0.224, 0.17],
      [1.09, 0.191, 0.15],
    ],
    0,
    0,
    0.012,
    true,
  );
  loft(
    "Root",
    trim,
    [
      [0.742, 0.279, 0.229],
      [0.757, 0.28, 0.228],
    ],
    0,
    0,
    0.012,
    true,
  );
  loft(
    "Spine2",
    plate ? steel : wool,
    [
      [1.04, 0.18, 0.14],
      [1.105, 0.195, 0.152],
      [1.18, 0.19, 0.16],
      [1.25, 0.211, 0.175, -0.006],
      [1.36, 0.24, 0.191, -0.012],
      [1.435, 0.247, 0.188, -0.01],
      [1.505, 0.254, 0.148],
      [1.545, 0.21, 0.128],
      [1.575, 0.107, 0.095],
    ],
    0,
    0,
    plate ? 0 : 0.007,
  );
  panel(belt, 1.076, 0.065, 0.211, 0.21, 0.8);
  add(
    new T.BoxGeometry(0.077, 0.053, 0.019).translate(0, 1.075, -0.17),
    "Root",
    brass,
  );
  if (plate) {
    if (style === 1 || style === 3) {
      // A fitted cloth covering over the breastplate.
      loft(
        "Spine2",
        wool,
        [
          [1.1, 0.207, 0.168],
          [1.16, 0.205, 0.194],
          [1.29, 0.237, 0.226, -0.01],
          [1.396, 0.259, 0.238, -0.012],
          [1.454, 0.262, 0.226, -0.01],
          [1.518, 0.249, 0.172],
          [1.553, 0.176, 0.145],
        ],
        0,
        0,
        0.005,
      );
    }
    // Rolled collar and a narrow articulated waist below the cuirass.
    loft("Spine2", iron, [
      [1.496, 0.224, 0.165],
      [1.527, 0.205, 0.157],
      [1.559, 0.158, 0.147],
      [1.581, 0.145, 0.143],
    ]);
    loft("Spine2", steel, [
      [1.557, 0.161, 0.148],
      [1.568, 0.163, 0.15],
      [1.577, 0.15, 0.145],
    ]);
    for (const sign of [-1, 1]) {
      tube(
        "Spine2",
        belt,
        [sign * 0.146, 1.485, -0.141],
        [sign * 0.189, 1.538, -0.086],
        0.018,
        0.021,
      );
      oval("Spine2", brass, sign * 0.15, 1.493, -0.143, 0.011, 0.011, 0.008);
      for (let j = 0; j < 3; j++) {
        const x = sign * (0.056 + j * 0.046);
        oval(
          "Spine2",
          brass,
          x,
          1.117,
          -0.158 * Math.sqrt(1 - (x / 0.197) ** 2) - 0.004,
          0.008,
          0.008,
          0.007,
        );
      }
    }
    for (let i = 0; i < 3; i++)
      panel(
        i === 2 ? steel : iron,
        1.015 - i * 0.054,
        0.063,
        0.237 + 0.016 * i,
        0.217 + 0.016 * i,
        0.83,
      );
    loft("Spine2", mail, [
      [1.424, 0.254, 0.208, -0.015],
      [1.476, 0.266, 0.195, -0.012],
      [1.51, 0.238, 0.183],
      [1.57, 0.168, 0.153],
      [1.659, 0.133, 0.138],
    ]);
    loft("Head", steel, [
      [1.58, 0.118, 0.128],
      [1.64, 0.144, 0.157],
      [1.72, 0.15, 0.166],
      [1.78, 0.148, 0.166],
      [1.84, 0.127, 0.148, 0.01],
      [1.89, 0.084, 0.103, 0.025],
      [1.923, 0.034, 0.052, 0.045],
      [1.93, 0, 0, 0.05],
    ]);
    loft("Head", 0x171f29, [
      [1.714, 0.155, 0.187, -0.01],
      [1.741, 0.155, 0.177, -0.01],
    ]);
    loft("Head", steel, [
      [1.58, 0.093, 0.092, -0.041],
      [1.617, 0.125, 0.15, -0.022],
      [1.687, 0.148, 0.202, -0.025],
      [1.714, 0.152, 0.192, -0.014],
      [1.719, 0.15, 0.164],
    ]);
    loft("Head", iron, [
      [1.73, 0.157, 0.181, -0.007],
      [1.751, 0.156, 0.175, -0.004],
      [1.76, 0.147, 0.162],
    ]);
    // Visor hinge, nasal bar and two rows of pierced vents.
    tube("Head", iron, [0, 1.75, -0.186], [0, 1.69, -0.254], 0.009, 0.007);
    for (const sign of [-1, 1]) {
      oval("Head", iron, sign * 0.149, 1.727, 0, 0.009, 0.033, 0.031);
      oval("Head", brass, sign * 0.154, 1.721, 0, 0.012, 0.02, 0.02);
      for (let row = 0; row < 2; row++)
        for (let i = 1; i <= 4; i++)
          oval(
            "Head",
            0x202528,
            sign * i * 0.023,
            1.679 - row * 0.019,
            -0.222 +
              0.00252 * i * i +
              row * 0.014 -
              0.029 * Math.exp(-0.205 * i * i),
            0.0055,
            0.006,
            0.006,
          );
    }
  } else {
    for (let i = 0; i < 5; i++)
      oval(
        "Spine2",
        brass,
        0,
        1.15 + i * 0.064,
        -0.159 - i * 0.012,
        0.009,
        0.009,
        0.009,
      );
    // Follow the convex gambeson rather than cutting through its middle.
    tube("Spine2", hide, [-0.17, 1.1, -0.101], [-0.08, 1.22, -0.17], 0.022);
    tube("Spine2", hide, [-0.08, 1.22, -0.17], [0, 1.32, -0.21], 0.022);
    tube("Spine2", hide, [0, 1.32, -0.21], [0.082, 1.435, -0.196], 0.022);
    tube("Spine2", hide, [0.082, 1.435, -0.196], [0.16, 1.539, -0.102], 0.022);
    loft(
      "Spine2",
      hood,
      [
        [1.49, 0.233, 0.185],
        [1.532, 0.194, 0.176],
        [1.552, 0.201, 0.174],
        [1.575, 0.153, 0.15],
        [1.624, 0.13, 0.126],
      ],
      0,
      0,
      0.007,
    );
    oval("Head", hood, 0, 1.689, 0.015, 0.133, 0.178, 0.141);
    // Shape cheekbones, brow, eye sockets and jaw under the kettle hat.
    // The local forward direction is negative Z.
    const flesh = [0xc28b6a, 0xb47c5b, 0xd19c7e, 0xab7052][style],
      beard = [0x513425, 0x34251e, 0x936445, 0x533023][style];
    loft("Head", flesh, [
      [1.579, 0.032, 0.043, -0.092],
      [1.592, 0.066, 0.074, -0.075],
      [1.617, 0.089, 0.092, -0.058],
      [1.653, 0.095, 0.104, -0.053],
      [1.675, 0.107, 0.099, -0.051],
      [1.692, 0.109, 0.106, -0.048],
      [1.71, 0.105, 0.094, -0.046],
      [1.724, 0.11, 0.105, -0.044],
      [1.745, 0.111, 0.111, -0.042],
      [1.792, 0.11, 0.103, -0.041],
    ]);
    if (style !== 1)
      loft("Head", beard, [
        [1.563, 0.009, 0.012, -0.12],
        [1.579, 0.059, 0.055, -0.099],
        [1.6, 0.083, 0.086, -0.073],
        [1.624, 0.095, 0.094, -0.06],
        [1.633, 0.098, 0.089, -0.057],
      ]);
    const nose = flesh;
    loft("Head", nose, [
      [1.664, 0.007, 0.012, -0.159],
      [1.671, 0.017, 0.024, -0.163],
      [1.681, 0.015, 0.029, -0.162],
      [1.705, 0.009, 0.019, -0.143],
      [1.73, 0.012, 0.013, -0.142],
    ]);
    oval("Head", 0x733e34, 0, 1.64, -0.155, 0.034, 0.005, 0.006);
    oval("Head", 0xaf6b50, 0, 1.635, -0.155, 0.023, 0.004, 0.006);
    for (const sign of [-1, 1]) {
      const x = sign * 0.042;
      oval("Head", 0x905940, x, 1.709, -0.131, 0.026, 0.014, 0.009);
      oval("Head", 0xb29b84, x, 1.707, -0.139, 0.017, 0.0047, 0.004);
      oval("Head", 0x30271e, x, 1.707, -0.142, 0.0054, 0.0056, 0.002);
      oval("Head", 0xd9c298, x - 0.001, 1.709, -0.144, 0.0015, 0.0013, 0.0009);
      tube(
        "Head",
        beard,
        [sign * 0.018, 1.715, -0.149],
        [sign * 0.055, 1.724, -0.133],
        0.006,
        0.005,
        6,
      );
      tube(
        "Head",
        beard,
        [sign * 0.055, 1.724, -0.133],
        [sign * 0.073, 1.719, -0.118],
        0.005,
        0.002,
        6,
      );
      oval("Head", nose, sign * 0.013, 1.672, -0.162, 0.01, 0.007, 0.011);
      oval("Head", 0x583228, sign * 0.011, 1.668, -0.17, 0.004, 0.002, 0.003);
      oval("Head", flesh, sign * 0.051, 1.683, -0.132, 0.033, 0.016, 0.012);
      if (style === 1) continue;
      tube(
        "Head",
        beard,
        [sign * 0.002, 1.653, -0.159],
        [sign * 0.036, 1.645, -0.149],
        0.007,
        0.005,
        7,
      );
      tube(
        "Head",
        beard,
        [sign * 0.036, 1.645, -0.149],
        [sign * 0.045, 1.619, -0.144],
        0.005,
        0.009,
        7,
      );
      tube(
        "Head",
        beard,
        [sign * 0.056, 1.612, -0.115],
        [sign * 0.09, 1.678, -0.087],
        0.019,
        0.009,
        7,
      );
    }
    loft("Head", steel, [
      [1.75, 0.204, 0.228],
      [1.763, 0.208, 0.228],
      [1.797, 0.142, 0.162],
      [1.843, 0.137, 0.155],
      [1.881, 0.105, 0.127],
      [1.903, 0.066, 0.083],
      [1.913, 0, 0],
    ]);
    tube("Head", belt, [0, 1.798, 0], [0, 1.813, 0], 0.147, 0.144, 20);
  }
  for (const sign of [-1, 1]) {
    const s = sign < 0 ? "L" : "R",
      u = "UpperArm" + s,
      l = "LowerArm" + s;
    loft(
      u,
      plate ? mail : wool,
      [
        [0.162, 0.045, 0.052],
        [0.224, 0.096, 0.113],
        [0.277, 0.102, 0.107],
        [0.33, 0.092, 0.093],
        [0.41, 0.088, 0.091],
        [0.492, 0.071, 0.074],
        [0.526, 0.078, 0.081],
        [0.546, 0.067, 0.067],
        [0.578, 0.072, 0.072],
        [0.605, 0.07, 0.07],
        [0.663, 0.075, 0.075],
        [0.768, 0.057, 0.058],
        [0.877, 0.049, 0.05],
      ],
      0,
      sign,
      plate ? 0 : 0.004,
    );
    if (plate) {
      loft(
        u,
        steel,
        [
          [0.17, 0.055, 0.06],
          [0.212, 0.096, 0.11],
          [0.265, 0.108, 0.128],
          [0.312, 0.109, 0.123],
          [0.36, 0.097, 0.104],
        ],
        0,
        sign,
      );
      if (style === 2 || style === 3) {
        oval(u, iron, sign * 0.275, 1.54, -0.117, 0.085, 0.085, 0.017);
        oval(
          u,
          style === 2 ? brass : steel,
          sign * 0.275,
          1.54,
          -0.129,
          0.071,
          0.071,
          0.015,
        );
        oval(u, iron, sign * 0.275, 1.54, -0.144, 0.019, 0.019, 0.009);
      }
      for (let i = 0; i < (style === 1 ? 2 : 3); i++)
        loft(
          u,
          steel,
          [
            [0.334 + i * 0.046, 0.107 - i * 0.009, 0.112 - i * 0.009],
            [0.378 + i * 0.046, 0.103 - i * 0.009, 0.11 - i * 0.009],
            [0.384 + i * 0.046, 0.106 - i * 0.009, 0.113 - i * 0.009],
            [0.39 + i * 0.046, 0.103 - i * 0.009, 0.11 - i * 0.009],
          ],
          0,
          sign,
        );
      oval(l, steel, 0.582 * sign, 1.536, 0.021, 0.088, 0.086, 0.088);
    }
    loft(
      l,
      plate ? steel : hide,
      [
        [0.609, 0.074, 0.074],
        [0.65, 0.083, 0.082],
        [0.742, 0.071, 0.067],
        [0.831, 0.055, 0.054],
        [0.848, 0.058, 0.056],
      ],
      0,
      sign,
    );
    for (const [x, r] of [
      [0.639, 0.084],
      [0.812, 0.061],
    ])
      tube(
        l,
        plate ? iron : belt,
        [sign * x, 1.53, 0.014],
        [sign * (x + 0.021), 1.53, 0.014],
        r,
        r,
      );
    const hand = "Hand" + s;
    oval(hand, belt, sign * 0.894, 1.516, 0.009, 0.068, 0.049, 0.048);
    // Folded fingers and thumb move with the grip, with no finger bones.
    for (let i = 0; i < 4; i++) {
      const y = 1.48 + i * 0.024;
      oval(
        hand,
        plate ? steel : hide,
        sign * (0.923 - 0.004 * Math.abs(2 - i)),
        y,
        -0.014,
        0.038,
        0.014,
        0.029,
      );
      oval(hand, belt, sign * 0.929, y, 0.015, 0.022, 0.013, 0.024);
    }
    oval(
      hand,
      plate ? iron : hide,
      sign * 0.89,
      1.548,
      -0.029,
      0.042,
      0.022,
      0.024,
    );
    if (plate) {
      for (let i = 0; i < 2; i++) {
        const x = 0.84 + i * 0.032;
        loft(
          l,
          steel,
          [
            [x, 0.064, 0.061],
            [x + 0.017, 0.066, 0.062],
            [x + 0.034, 0.056, 0.055],
          ],
          0,
          sign,
        );
      }
    }
    const x = sign * 0.143;
    loft(
      "UpperLeg" + s,
      plate ? steel : hood,
      [
        [0.508, 0.075, 0.081, -0.022],
        [0.596, 0.084, 0.096, -0.01],
        [0.707, 0.1, 0.117],
        [0.856, 0.106, 0.115],
        [0.92, 0.1, 0.106],
      ],
      x,
    );
    const shin = "LowerLeg" + s;
    if (plate) {
      oval(shin, iron, x, 0.529, -0.075, 0.094, 0.084, 0.055);
      oval(shin, steel, x, 0.529, -0.088, 0.083, 0.073, 0.06);
      for (const h of [0.235, 0.395])
        tube(
          shin,
          belt,
          [x, h, 0.004],
          [x, h + 0.019, 0.004],
          h > 0.3 ? 0.089 : 0.076,
          h > 0.3 ? 0.089 : 0.076,
        );
    }
    oval(shin, plate ? steel : hood, x, 0.527, -0.022, 0.084, 0.084, 0.09);
    loft(
      shin,
      plate ? steel : belt,
      [
        [0.045, 0.074, 0.083],
        [0.129, 0.065, 0.071],
        [0.209, 0.057, 0.068],
        [0.332, 0.079, 0.093, 0.013],
        [0.398, 0.082, 0.084, 0.005],
        [0.501, 0.072, 0.078, -0.021],
      ],
      x,
    );
    tube(shin, plate ? iron : hide, [x, 0.42, 0], [x, 0.38, 0], 0.086, 0.092);
    loft(
      "Fot" + s,
      plate ? iron : belt,
      [
        [0.004, 0, 0, -0.063],
        [0.005, 0.084, 0.152, -0.063],
        [0.032, 0.085, 0.155, -0.063],
        [0.075, 0.082, 0.15, -0.06],
        [0.113, 0.073, 0.098, -0.017],
        [0.162, 0.064, 0.071],
        [0.163, 0, 0],
      ],
      x,
    );
    // Overlapping steel lames over the toe and instep.
    if (plate)
      for (let j = 0; j < 4; j++)
        oval(
          "Fot" + s,
          steel,
          x,
          0.06 + 0.013 * j,
          -0.175 + 0.043 * j,
          0.074 + 0.003 * j,
          0.037,
          0.065,
        );
    oval("Fot" + s, plate ? steel : belt, x, 0.04, -0.11, 0.079, 0.043, 0.115);
  }
  if (!plate) {
    const top = cross ? 1.27 : 1.55;
    tube(
      "Spine2",
      belt,
      [-0.11, 0.965, 0.21],
      [0.162, top, 0.222],
      0.066,
      0.099,
    );
    tube(
      "Spine2",
      hide,
      [0.145, top - 0.032, 0.222],
      [0.166, top, 0.222],
      0.103,
      0.105,
    );
    for (let i = 0; i < 6; i++) {
      const z = 0.179 + 0.041 * (i % 3),
        x = 0.13 + 0.052 * (i % 2),
        y = top + (cross ? 0.12 : 0.21) + 0.029 * (i % 3);
      tube(
        "Spine2",
        hide,
        [x, top - 0.02, z],
        [x + 0.1, y, z],
        0.008,
        0.008,
        5,
      );
      tube(
        "Spine2",
        trim,
        [x + 0.07, y - 0.064, z],
        [x + 0.1, y, z],
        0.009,
        0.021,
        5,
      );
    }
  }
  const g = new T.BufferGeometry();
  for (const [name, arr, size] of [
    ["position", p, 3],
    ["normal", n, 3],
    ["uv", uv, 2],
    ["color", c, 3],
    ["skinWeight", weights, 4],
  ] as const)
    g.setAttribute(name, new T.Float32BufferAttribute(arr, size));
  g.setAttribute("skinIndex", new T.Uint8BufferAttribute(bones, 4));
  g.setIndex(ix);
  g.name = plate ? "Knight" : cross ? "Crossbowman" : "Longbowman";
  if (style) g.name += style;
  return g;
}
