import * as T from "three";
import ground from "./ground.json" with { type: "json" };

// Repeating microdetail is independent of the field's one-to-one surface map.
function texture(data: Uint8Array) {
  const t = new T.DataTexture(data, 256, 256);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.generateMipmaps = true;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.magFilter = T.LinearFilter;
  t.anisotropy = 4;
  t.channel = 1;
  t.needsUpdate = true;
  return t;
}
function detail(src: string) {
  const raw = atob(src),
    n = new Uint8Array(256 * 256 * 4),
    d = new Uint8Array(n.length);
  let mean = 0;
  for (let i = 0; i < raw.length; i += 3) mean += raw.charCodeAt(i) / 65536;
  for (let i = 0, j = 0; i < raw.length; i += 3, j += 4) {
    const x = raw.charCodeAt(i + 1),
      y = raw.charCodeAt(i + 2);
    n[j] = x;
    n[j + 1] = y;
    n[j + 2] =
      128 +
      Math.floor(
        Math.sqrt(Math.max(0, 127 ** 2 - (x - 128) ** 2 - (y - 128) ** 2)),
      );
    n[j + 3] = 255;
    const shade = T.MathUtils.clamp(
      181 + (raw.charCodeAt(i) - mean) * 2.65,
      46,
      255,
    );
    d[j] = d[j + 1] = d[j + 2] = shade;
    d[j + 3] = 255;
  }
  return { relief: texture(n), albedo: texture(d) };
}
const grass = detail(ground.sparse_grass),
  soil = detail(ground.farm_soil);
export function landscapeMaterial(kind: "grass" | "soil", base?: T.Texture) {
  const t = kind === "grass" ? grass : soil;
  return new T.MeshStandardMaterial({
    vertexColors: !base,
    map: base ?? t.albedo,
    aoMap: base ? t.albedo : null,
    normalMap: t.relief,
    normalScale: new T.Vector2(0.84, 0.84),
    roughness: kind === "grass" ? 0.94 : 0.72,
    color: base ? 0xffffff : 0xf2f2eb,
    side: T.DoubleSide,
  });
}
export function groundUV(g: T.BufferGeometry) {
  const p = g.attributes.position,
    uv = new T.BufferAttribute(new Float32Array(p.count * 2), 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i);
    uv.setXY(i, (x * 0.96 - z * 0.28) / 4.2, (-z * 0.96 - x * 0.28) / 4.2);
  }
  g.setAttribute("uv1", uv);
}
// A trunk and five overlapping crowns share one instanced draw.
export function broadleaf(radius: number, height: number, base = 0) {
  const xyz: number[] = [],
    colors: number[] = [];
  function part(g: T.BufferGeometry, ink: number) {
    const p = (g.index ? g.toNonIndexed() : g).attributes.position,
      c = new T.Color(ink);
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i),
        f = 0.61 + 0.37 * y;
      xyz.push(p.getX(i) * radius, base + y * height, p.getZ(i) * radius);
      colors.push(c.r * f, c.g * f, c.b * f);
    }
  }
  part(
    new T.CylinderGeometry(0.065, 0.13, 0.69, 5, 1, true).translate(0, 0.29, 0),
    0x554331,
  );
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4,
      r = i === 4 ? 0 : 0.46;
    part(
      new T.IcosahedronGeometry(1, 0)
        .scale(0.76, 0.255, 0.73)
        .translate(
          r * Math.cos(a),
          i === 4 ? 0.78 : 0.54 + 0.065 * Math.sin(a),
          r * Math.sin(a),
        ),
      [0x657847, 0x405e39, 0x76804c, 0x476037, 0x7d8b50][i],
    );
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}
// Keep only a small world-anchored patch of blades around the inspection point.
// Moving a cell changes the fringe, never the positions of existing clumps.
export class GroundCover {
  mesh: T.InstancedMesh;
  private cx = Infinity;
  private cz = Infinity;
  constructor(
    scene: T.Scene,
    private height: (x: number, z: number) => number,
    private habitat: (x: number, z: number) => number,
  ) {
    const p: number[] = [],
      c: number[] = [];
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4,
        x = 0.09 * Math.sin(a),
        z = 0.09 * Math.cos(a),
        h = 0.085 + 0.042 * Math.sin(5 * a);
      p.push(
        x - 0.011,
        -0.025,
        z,
        x + 0.011,
        -0.025,
        z + 0.012,
        x * 1.65,
        h,
        z * 1.65,
      );
      c.push(0.25, 0.22, 0.11, 0.29, 0.26, 0.12, 1, 0.97, 0.65);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
    this.mesh = new T.InstancedMesh(
      g,
      new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true }),
      1600,
    );
    this.mesh.count = 0;
    this.mesh.frustumCulled = false;
    scene.add(this.mesh);
  }
  invalidate() {
    this.cx = Infinity;
  }
  update(x: number, z: number, distance: number) {
    const m = this.mesh;
    m.visible = distance < 46;
    if (!m.visible) return;
    const cx = Math.round(x / 2) * 2,
      cz = Math.round(z / 2) * 2;
    if (cx === this.cx && cz === this.cz) return;
    this.cx = cx;
    this.cz = cz;
    m.count = 0;
    const obj = new T.Object3D(),
      color = new T.Color();
    for (let a = cx - 10; a < cx + 10; a++)
      for (let b = cz - 10; b < cz + 10; b++) {
        const habitat = this.habitat(a, b);
        if (!habitat) continue;
        let h = Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ 8707;
        const rand = () =>
          (h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296;
        for (let i = 0; i < 4; i++) {
          const X = a + rand() - 0.5,
            Z = b + rand() - 0.5;
          const s =
            (0.42 + rand() * 1.23) *
            Math.min(1, Math.max(0, (10 - Math.hypot(X - cx, Z - cz)) * 0.45));
          // Consume the same random values even when the fringe hides this clump.
          const yaw = rand() * 6.28,
            tint = 0.64 + 0.55 * rand();
          if (s < 0.08 || (habitat === 2 && i > 0)) continue;
          obj.position.set(X, this.height(X, Z), Z);
          obj.rotation.y = yaw;
          obj.scale.set(
            s,
            s * (habitat === 3 ? 1.8 : habitat === 2 ? 0.55 : 1),
            s,
          );
          obj.updateMatrix();
          m.setMatrixAt(m.count, obj.matrix);
          m.setColorAt(
            m.count++,
            color
              .setHex(habitat === 1 ? 0x919957 : 0xccaa63)
              .multiplyScalar(tint),
          );
        }
      }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
}
