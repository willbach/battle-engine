// node --experimental-transform-types --test tests/landscape.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { Scene, PlaneGeometry, Texture } from "three";
import {
  GroundCover,
  groundUV,
  landscapeMaterial,
} from "../packages/rigs/landscape.ts";

test("detail maps preserve the field texture and repeat at the same physical size", () => {
  const geo = new PlaneGeometry(4.2, 4.2).rotateX(-Math.PI / 2);
  const primary = geo.attributes.uv;
  groundUV(geo);
  assert.equal(geo.attributes.uv, primary);
  const uv = geo.attributes.uv1;
  assert.ok(
    Math.abs(Math.hypot(uv.getX(1) - uv.getX(0), uv.getY(1) - uv.getY(0)) - 1) <
      1e-6,
  );
  const base = new Texture();
  const grass = landscapeMaterial("grass", base);
  const soil = landscapeMaterial("soil", base);
  assert.equal(grass.map, base);
  assert.notEqual(grass.normalMap, soil.normalMap);
  for (const map of [
    grass.normalMap,
    soil.normalMap,
    grass.aoMap,
    soil.aoMap,
  ]) {
    assert.equal(map.channel, 1);
    assert.equal(map.image.data.length, 256 * 256 * 4);
    assert.ok(map.generateMipmaps);
  }
});

test("clumps stay fixed on slopes when a cell crosses the edge of the patch", () => {
  const height = (x, z) => x / 3 + z;
  let habitat = 1;
  const cover = new GroundCover(new Scene(), height, () => habitat);
  const m = cover.mesh;
  function sample(x) {
    cover.update(x, 0, 10);
    assert.ok(m.count > 0 && m.count <= 1600);
    const points = new Map();
    for (let i = 0; i < m.count; i++) {
      const mat = m.instanceMatrix.array.subarray(i * 16, i * 16 + 16);
      const [x, y, z] = mat.subarray(12, 15);
      assert.ok(Math.abs(y - height(x, z)) < 0.00001);
      points.set(x + "," + z, mat[0] / mat[10]);
    }
    return points;
  }
  const first = sample(0);
  const version = m.instanceMatrix.version;
  assert.deepEqual(sample(0.5), first);
  assert.equal(m.instanceMatrix.version, version);
  const next = sample(2);
  let common = 0;
  for (const [key, yaw] of first)
    if (next.has(key)) {
      common++;
      assert.ok(Math.abs(next.get(key) - yaw) < 1e-5 * (1 + Math.abs(yaw)));
    }
  assert.ok(common > first.size * 0.82);
  assert.deepEqual(sample(0), first);
  cover.update(0, 0, 46);
  assert.equal(m.visible, false);
  habitat = 0;
  cover.invalidate();
  cover.update(0, 0, 10);
  assert.ok(m.visible);
  assert.equal(m.count, 0);
});
