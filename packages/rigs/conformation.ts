import * as T from "three";

// Work in the horse's bind pose, in metres. Leave the bit, saddle and
// contact points fixed. Use the same surface for both lighting and skinning.
export function shapeHorse(g: T.BufferGeometry) {
  const pos = g.attributes.position;
  const bell = (a: number, b: number) => Math.exp(-a * a - b * b);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    const chest = bell((y - 1.17) / 0.29, (z + 0.63) / 0.25);
    const ribs = bell((y - 1.15) / 0.28, (z + 0.12) / 0.41);
    const flank = bell((y - 1.05) / 0.21, (z - 0.23) / 0.17);
    const thigh = bell((y - 1.1) / 0.32, (z - 0.64) / 0.23);
    const croup = bell((y - 1.52) / 0.19, (z - 0.57) / 0.28);
    const arch = bell((y - 1.82) / 0.32, (z + 0.71) / 0.27);
    const throat = bell((y - 1.64) / 0.16, (z + 1.0) / 0.15);
    const knee = bell((y - 0.53) / 0.095, (z + 0.6) / 0.17);
    const hock = bell((y - 0.59) / 0.13, (z - 0.85) / 0.16);
    const fetlock = bell((y - 0.21) / 0.063, (Math.abs(z) - 0.73) / 0.27);
    const outside = Math.tanh(10 * x);
    pos.setXYZ(
      i,
      x *
        (1 +
          0.14 * chest +
          0.16 * ribs -
          0.06 * flank +
          0.09 * thigh +
          0.09 * arch) +
        outside * (0.013 * knee + 0.011 * hock + 0.009 * fetlock),
      y +
        0.085 * arch +
        0.051 * croup -
        0.055 * ribs +
        0.027 * flank +
        0.03 * throat,
      z -
        0.073 * chest +
        0.043 * thigh +
        0.071 * throat +
        0.028 * hock -
        0.018 * knee,
    );
  }
  g.computeVertexNormals();
  // Join normals across duplicated vertices before curving long edges.
  const normals = g.attributes.normal;
  const shared = new Map<string, T.Vector3>();
  const dirs: T.Vector3[] = [];
  for (let i = 0; i < pos.count; i++) {
    const k = [pos.getX(i), pos.getY(i), pos.getZ(i)]
      .map((x) => Math.round(x * 10000))
      .join(",");
    if (!shared.has(k)) shared.set(k, new T.Vector3());
    dirs.push(
      shared.get(k)!.add(new T.Vector3().fromBufferAttribute(normals, i)),
    );
  }
  for (const v of shared.values()) v.normalize();
  const p = Array.from(pos.array),
    col = Array.from(g.attributes.color.array),
    bones = Array.from(g.attributes.skinIndex.array),
    weights = Array.from(g.attributes.skinWeight.array);
  const midpoints = new Map<number, number>(),
    triangles: number[] = [];
  function split(a: number, b: number) {
    const key = Math.min(a, b) * pos.count + Math.max(a, b);
    const cached = midpoints.get(key);
    if (cached !== undefined) return cached;
    const va = new T.Vector3().fromBufferAttribute(pos, a),
      vb = new T.Vector3().fromBufferAttribute(pos, b);
    const edge = vb.clone().sub(va);
    if (edge.lengthSq() < 0.018) return -1;
    const i = p.length / 3;
    midpoints.set(key, i);
    const center = va.lerp(vb, 0.5);
    const bend = T.MathUtils.clamp(
      edge.dot(dirs[b].clone().sub(dirs[a])) / 8,
      -0.018,
      0.024,
    );
    center.addScaledVector(dirs[a].clone().add(dirs[b]).normalize(), bend);
    p.push(center.x, center.y, center.z);
    for (let j = 0; j < 3; j++) col.push((col[3 * a + j] + col[3 * b + j]) / 2);
    const mix = new Map<number, number>();
    for (const v of [a, b])
      for (let j = 4 * v; j < 4 * v + 4; j++)
        mix.set(bones[j], (mix.get(bones[j]) ?? 0) + weights[j]);
    const pairs = [...mix]
      .sort((a, b) => b[1] - a[1] || a[0] - b[0])
      .slice(0, 4);
    const sum = pairs.reduce((s, t) => s + t[1], 0);
    for (let j = 0; j < 4; j++) {
      bones.push(pairs[j]?.[0] ?? 0);
      weights.push((pairs[j]?.[1] ?? 0) / sum);
    }
    return i;
  }
  const ix = g.index!.array;
  for (let k = 0; k < ix.length; k += 3) {
    const a = ix[k],
      b = ix[k + 1],
      c = ix[k + 2];
    const faces = [[a, b, c]];
    for (const [u, v] of [
      [a, b],
      [b, c],
      [c, a],
    ]) {
      const m = split(u, v);
      if (m < 0) continue;
      const j = faces.findIndex((f) => f.includes(u) && f.includes(v));
      const w = faces[j].find((x) => x !== u && x !== v)!;
      faces.splice(j, 1, [u, m, w], [m, v, w]);
    }
    for (const f of faces) triangles.push(...f);
  }
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
  g.setAttribute("skinIndex", new T.Uint8BufferAttribute(bones, 4));
  g.setAttribute("skinWeight", new T.Float32BufferAttribute(weights, 4));
  g.setIndex(triangles);
  g.deleteAttribute("normal");
  g.computeVertexNormals();
}
