import * as T from "three";
import { shadowShader } from "./light-pass.js";

// Regional design ranges, not frequencies measured from individual buildings.
const clay = ["#a45234", "#8d4733", "#bb6e46", "#805140", "#a45c3d", "#9b4a2d"];
const dark = ["#535961", "#63686b", "#655751", "#67534a"];
const plaster = [
  "#dfc99e",
  "#eee0c4",
  "#d8b381",
  "#dba281",
  "#e7c688",
  "#c7bb9c",
];
const stone = ["#dbcca9", "#cec2a6", "#eadab6", "#c0ac8d"];
const traditions = {
  Palatinate: {
    walls: plaster,
    roofs: [...clay, ...dark.slice(2)],
    frame: 5,
    cross: 3,
    pitch: 0.94,
  },
  Swabia: {
    walls: [...plaster, "#e3dbcf", "#b4886f"],
    roofs: clay,
    frame: 11,
    cross: 10,
    pitch: 1.12,
  },
  Normandy: {
    walls: stone,
    roofs: [...dark, ...dark, ...clay.slice(0, 3)],
    frame: 7,
    cross: 7,
    pitch: 1.05,
  },
  Bordelais: {
    walls: stone,
    roofs: [...clay, "#bd8351", "#c48662"],
    frame: 3,
    cross: 4,
    pitch: 0.69,
  },
};
export function houseStyle(region, year) {
  const p = traditions[region] ?? traditions.Palatinate;
  return {
    ...p,
    medieval: year < 1500,
    frame: Math.min(15, p.frame + (year < 1500 ? 2 : 0)),
    bays: year < 1500 ? 2 : 3,
  };
}
// One mipmapped sheet per town. Each cell has a facade, roof and gable panel.
function sheet(style) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  function box(x, y, w, h, ink) {
    ctx.fillStyle = ink;
    ctx.fillRect(x, y, w, h);
  }
  function line(x, y, u, v, w, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(u, v);
    ctx.stroke();
  }
  for (let n = 0; n < 16; n++) {
    ctx.save();
    ctx.translate((n % 4) * 256, Math.floor(n / 4) * 256);
    const frame = (n * 7) % 16 < style.frame,
      wall = style.walls[n % style.walls.length],
      timber = n % 2 ? "#523321" : "#463328";
    const levels = 2 + (n % 3 === 0 ? 1 : 0),
      bays = style.bays + (n % 2);
    box(0, 0, 256, 256, wall);
    for (let y = 0; y < 164; y += 9)
      for (let x = (y % 2) * -12; x < 256; x += 27) {
        box(x, y, 26, 8, (x + y) % 5 ? "#fff1c51a" : "#49321313");
      }
    for (let floor = 0; floor < levels; floor++) {
      const step = 156 / levels,
        y = 4 + floor * step,
        span = 240 / bays;
      box(0, y, 256, frame ? 6 : 3, frame ? timber : "#73594078");
      for (let i = 0; i < bays; i++) {
        const left = 8 + i * span,
          x = left + span / 2;
        if (frame) {
          box(left - 3, y, 6, step, timber);
          if (n % 3 !== 1)
            line(left, y + 5, left + span * 0.34, y + step - 3, 4, timber);
          if (n % 3 !== 2)
            line(
              left + span,
              y + 6,
              left + span * 0.67,
              y + step - 4,
              4,
              timber,
            );
        }
        const door = floor === levels - 1 && i === n % bays;
        const w = door ? 31 : 24,
          h = step * (door ? 0.77 : 0.52),
          top = y + step * (door ? 0.24 : 0.23);
        box(x - w / 2 - 4, top - 4, w + 8, h + 9, "#8a795f");
        box(x - w / 2, top, w, h, door ? "#513323" : "#25262a");
        if (door) {
          for (let q = 1; q <= 4; q++)
            box(x - w / 2 + (q * w) / 5, top, 1, h, "#382214");
          box(x - w / 2 + 1, top + 3, w - 2, 5, "#30241d");
          box(x + w / 4, top + h * 0.56, 3, 3, "#d4ab65");
        }
        if (!door) {
          box(x - 1, top, 2, h, "#b79873");
          box(x - w / 2, top + h * 0.44, w, 2, "#b79873");
          if (n % 3 === 1)
            for (const d of [-1, 1]) box(x + d * 21 - 5, top, 10, h, "#48554a");
          box(x - w / 2 - 5, top + h + 2, w + 10, 3, "#ddc399");
        }
      }
    }
    box(0, 157, 256, 7, "#655647");
    if (frame) {
      box(245, 0, 6, 164, timber);
      box(0, 203, 256, 5, timber);
      box(126, 165, 5, 80, timber);
    }
    box(118, 210, 20, 20, "#3e3227");
    ctx.restore();
  }
  // Lower half of the extra atlas stores tile courses adjacent to each facade.
  const atlas = document.createElement("canvas");
  atlas.width = 1024;
  atlas.height = 2048;
  const a = atlas.getContext("2d");
  a.drawImage(canvas, 0, 0);
  for (let n = 0; n < 16; n++) {
    const x = (n % 4) * 256,
      y = 1024 + Math.floor(n / 4) * 256;
    a.fillStyle = style.roofs[(n * 7 + Math.floor(n / 5)) % style.roofs.length];
    a.fillRect(x, y, 256, 256);
    for (let j = 0; j < 256; j += 10) {
      a.fillStyle = "#24191250";
      a.fillRect(x, y + j, 256, 1.8);
      for (let i = (j % 4) * 3; i < 256; i += 13) {
        a.fillStyle = (i * 3 + j) % 7 < 3 ? "#ffedcd21" : "#1c130a24";
        a.fillRect(x + i, y + j + 2, Math.min(11, 256 - i), 8);
      }
    }
  }
  const texture = new T.CanvasTexture(atlas);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}
// Instanced roof shells use local coordinates. Long walls face +/-Z.
export function shell(hip, rise, stack) {
  const pos = [],
    uv = [];
  function face(points, top, bottom) {
    const coords = [
      [5, bottom],
      [251, bottom],
      [251, top],
      [5, top],
    ];
    if (points.length === 3) coords[2] = [128, top];
    for (const i of points.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]) {
      pos.push(...points[i]);
      uv.push(coords[i][0] / 1024, 1 - coords[i][1] / 2048);
    }
  }
  for (const d of [-1, 1]) {
    const a = -d * 0.5,
      b = d * 0.5;
    face(
      [
        [a, -0.25, b],
        [b, -0.25, b],
        [b, 1, b],
        [a, 1, b],
      ],
      5,
      201,
    );
    face(
      [
        [b, -0.25, b],
        [b, -0.25, a],
        [b, 1, a],
        [b, 1, b],
      ],
      5,
      201,
    );
    const end = b * (1 - hip);
    face(
      [
        [a * 1.04, 1 - rise * 0.06, b * 1.06],
        [b * 1.04, 1 - rise * 0.06, b * 1.06],
        [end, 1 + rise, 0],
        [-end, 1 + rise, 0],
      ],
      1029,
      1275,
    );
    face(
      [
        [b, 1, b],
        [b, 1, a],
        [end, 1 + rise, 0],
      ],
      hip ? 1029 : 168,
      hip ? 1275 : 248,
    );
  }
  if (stack) {
    const x = 0.25,
      y = 1 + rise + 0.12,
      r = 0.049;
    for (const d of [-1, 1]) {
      const b = d * r;
      face(
        [
          [x - b, 1, b],
          [x + b, 1, b],
          [x + b, y, b],
          [x - b, y, b],
        ],
        1035,
        1170,
      );
      face(
        [
          [x + b, 1, b],
          [x + b, 1, -b],
          [x + b, y, -b],
          [x + b, y, b],
        ],
        1035,
        1170,
      );
    }
    face(
      [
        [x - r, y, r],
        [x + r, y, r],
        [x + r, y, -r],
        [x - r, y, -r],
      ],
      1040,
      1170,
    );
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}
export function townHouses(scene, urban, height, uniforms) {
  const homes = urban?.structures.filter((s) => s.kind === "townhouse");
  if (!homes?.length) return;
  const style = houseStyle(urban.region, urban.year);
  const batches = [[], [], []];
  for (const s of homes) {
    let h =
      Math.imul(Math.round(s.x * 23), 73856093) ^
      Math.imul(Math.round(s.z * 37), 19349663);
    h = (h ^ (h >>> 16)) >>> 0;
    const type =
      h % 16 < style.cross
        ? 1
        : (h >>> 6) % 10 < (style.medieval ? 1 : 3)
          ? 2
          : 0;
    batches[type].push([s, h]);
  }
  const mat = new T.MeshLambertMaterial({ map: sheet(style) });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.depth = uniforms.depth;
    shader.uniforms.sunSpace = uniforms.sunSpace;
    shader.vertexShader =
      "attribute vec2 panel;varying vec3 worldPoint;\n" +
      shader.vertexShader.replace(
        "#include <uv_vertex>",
        "#include <uv_vertex>\nvMapUv+=panel;worldPoint=(instanceMatrix*vec4(position,1.)).xyz;",
      );
    shader.fragmentShader =
      shadowShader +
      "\nvarying vec3 worldPoint;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
     if(cameraPosition.y<0.&&worldPoint.y<.03)discard;
     outgoingLight*=mix(vec3(.58,.62,.72),vec3(1.13,1.08,1.04),occlusion(worldPoint));
     #include <opaque_fragment>`,
      );
  };
  const obj = new T.Object3D();
  batches.forEach((batch, t) => {
    if (!batch.length) return;
    const geo = shell(
      t === 2 ? 0.54 : 0,
      style.pitch * [0.46, 0.69, 0.38][t],
      t !== 1,
    );
    const mesh = new T.InstancedMesh(geo, mat, batch.length),
      offsets = [];
    batch.forEach(([s, h], i) => {
      const n = (h >>> 9) % 16,
        levels = n % 3 === 0 ? 3 : 2;
      offsets.push((n % 4) / 4, -Math.floor(n / 4) / 8);
      obj.position.set(s.x, height(s.x, s.z), s.z);
      obj.rotation.y = -s.angle + (t === 1 ? Math.PI / 2 : 0);
      obj.scale.set(
        (t === 1 ? s.width : s.length) * (0.87 + 0.04 * ((h >>> 18) & 3)),
        0.88 * levels + 0.13 * ((h >>> 21) & 3),
        (t === 1 ? s.length : s.width) * (0.86 + 0.045 * ((h >>> 23) & 3)),
      );
      obj.updateMatrix();
      mesh.setMatrixAt(i, obj.matrix);
      mesh.setColorAt(
        i,
        new T.Color().setScalar(0.8 + 0.055 * ((h >>> 26) & 7)),
      );
    });
    geo.setAttribute(
      "panel",
      new T.InstancedBufferAttribute(new Float32Array(offsets), 2),
    );
    mesh.layers.enable(4);
    mesh.layers.enable(5);
    scene.add(mesh);
  });
}
