import * as T from "three";
import horse from "./horse.json";
import { shapeHorse } from "./conformation";
function bytes(data: string) {
  const raw = atob(data),
    out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}
const floats = (data: string) => new Float32Array(bytes(data).buffer);
export function model(asset: typeof horse) {
  const geo = new T.BufferGeometry();
  for (const k of ["position", "color"] as const)
    geo.setAttribute(k, new T.BufferAttribute(floats(asset[k]), 3));
  geo.setAttribute("skinIndex", new T.BufferAttribute(bytes(asset.joint), 4));
  geo.setAttribute(
    "skinWeight",
    new T.BufferAttribute(floats(asset.weight), 4),
  );
  geo.setIndex(
    new T.BufferAttribute(new Uint16Array(bytes(asset.indices).buffer), 1),
  );
  shapeHorse(geo);
  // Smooth the horse across duplicated UV vertices, keeping hard edges.
  const p = geo.attributes.position,
    n = geo.attributes.normal;
  const groups = new Map<string, number[]>(),
    normal = new T.Vector3(),
    sum = new T.Vector3(),
    v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    const key = [p.getX(i), p.getY(i), p.getZ(i)]
      .map((x) => Math.round(x * 10000))
      .join(",");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(i);
  }
  const original = n.clone();
  for (const ids of groups.values())
    for (const i of ids) {
      normal.fromBufferAttribute(original, i);
      sum.copy(normal);
      for (const j of ids)
        if (i !== j && normal.dot(v.fromBufferAttribute(original, j)) > 0.06)
          sum.add(v);
      sum.normalize();
      n.setXYZ(i, sum.x, sum.y, sum.z);
    }
  return geo;
}
