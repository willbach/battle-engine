// Orthographic depth maps from uniformly distributed directions approximate
// the visible hemisphere at each vertex. Run offline when a mesh changes.
import * as T from "three";
import { writeFileSync } from "node:fs";
import { humanMesh } from "../packages/rigs/human-mesh";
import knight from "../packages/rigs/knight.json";
import horse from "../packages/rigs/horse.json";
const joints = Object.fromEntries(
  [...knight.names, "HemL", "HemR"].map((n, i) => [n, i]),
);
const N = 512;
function bake(g: T.BufferGeometry) {
  const { position: p, normal: n } = g.attributes;
  const index = g.index!.array,
    count = p.count;
  const depth = new Float32Array(N * N);
  const x = new Float32Array(count),
    y = new Float32Array(count),
    z = new Float32Array(count);
  const total = new Float32Array(count),
    blocked = new Float32Array(count);
  g.computeBoundingSphere();
  const { center, radius } = g.boundingSphere!,
    scale = (N / 2 - 3) / radius;
  const point = new T.Vector3(),
    forward = new T.Vector3(),
    right = new T.Vector3(),
    up = new T.Vector3();
  const views = 96;
  for (let k = 0; k < views; k++) {
    const angle = k * 2.39996323,
      h = ((k + 0.5) * 2) / views - 1,
      r = Math.sqrt(1 - h * h);
    forward.set(r * Math.cos(angle), h, r * Math.sin(angle));
    right.set(-Math.sin(angle), 0, Math.cos(angle));
    up.crossVectors(forward, right);
    depth.fill(-Infinity);
    for (let i = 0; i < count; i++) {
      point.fromBufferAttribute(p, i).sub(center);
      x[i] = point.dot(right) * scale + N / 2;
      y[i] = point.dot(up) * scale + N / 2;
      z[i] = point.dot(forward) * scale;
    }
    for (let j = 0; j < index.length; j += 3) {
      const a = index[j],
        b = index[j + 1],
        c = index[j + 2];
      const X = x[a],
        Y = y[a],
        u = x[b] - X,
        v = y[b] - Y,
        s = x[c] - X,
        t = y[c] - Y,
        det = u * t - v * s;
      if (Math.abs(det) < 0.001) continue;
      const lo = Math.ceil(Math.min(X, x[b], x[c])),
        hi = Math.floor(Math.max(X, x[b], x[c]));
      const bottom = Math.ceil(Math.min(Y, y[b], y[c])),
        top = Math.floor(Math.max(Y, y[b], y[c]));
      for (let row = bottom; row <= top; row++)
        for (let col = lo; col <= hi; col++) {
          const w = ((col - X) * t - (row - Y) * s) / det,
            q = (u * (row - Y) - v * (col - X)) / det;
          if (w < 0 || q < 0 || w + q > 1) continue;
          const id = row * N + col;
          depth[id] = Math.max(
            depth[id],
            z[a] + w * (z[b] - z[a]) + q * (z[c] - z[a]),
          );
        }
    }
    for (let i = 0; i < count; i++) {
      point.fromBufferAttribute(n, i);
      const w = point.dot(forward);
      if (w <= 0) continue;
      const col = Math.round(x[i] + point.dot(right) * 1.3),
        row = Math.round(y[i] + point.dot(up) * 1.3);
      total[i] += w;
      if (depth[row * N + col] > z[i] + 1.5) blocked[i] += w;
    }
  }
  return Buffer.from(
    total.map((s, i) =>
      Math.round(255 * (1 - 0.79 * (s ? blocked[i] / s : 0))),
    ),
  ).toString("base64");
}
const data: Record<string, string> = {};
for (const kit of ["plate", "bow", "crossbow"] as const) {
  const mesh = humanMesh(false, joints, kit);
  data[mesh.name] = bake(mesh);
}
const mount = new T.BufferGeometry();
for (const name of ["position", "normal"] as const)
  mount.setAttribute(
    name,
    new T.BufferAttribute(
      new Float32Array(
        Uint8Array.from(Buffer.from(horse[name], "base64")).buffer,
      ),
      3,
    ),
  );
mount.setIndex(
  new T.BufferAttribute(
    new Uint16Array(
      Uint8Array.from(Buffer.from(horse.indices, "base64")).buffer,
    ),
    1,
  ),
);
data.Horse = bake(mount);
writeFileSync("packages/rigs/occlusion.json", JSON.stringify(data) + "\n");
