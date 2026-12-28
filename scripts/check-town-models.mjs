import { test } from "node:test";
import assert from "node:assert/strict";
import { shell, houseStyle } from "../packages/browser/town-houses.js";
test("date and region affect the profile independently", () => {
  const early = houseStyle("Normandy", 1417);
  assert.ok(early.medieval);
  assert.notEqual(early.bays, houseStyle("Normandy", 1704).bays);
  assert.notEqual(early.pitch, houseStyle("Bordelais", 1453).pitch);
  assert.ok(
    houseStyle("Swabia", 1704).frame > houseStyle("Palatinate", 1704).frame,
  );
});
test("house meshes use finite coordinates and at most 26 triangles", () => {
  for (const hip of [0, 0.54])
    for (const stack of [false, true]) {
      const mesh = shell(hip, 0.58, stack);
      assert.ok(mesh.attributes.position.count <= 26 * 3);
      for (const a of Object.values(mesh.attributes))
        assert.ok(a.array.every(Number.isFinite));
      for (let i = 0; i < mesh.attributes.uv.count; i++) {
        const u = mesh.attributes.uv.getX(i),
          v = mesh.attributes.uv.getY(i);
        assert.ok(u > 0 && u < 0.25 && v > 0.375 && v < 1);
        assert.ok(mesh.attributes.normal.getY(i) >= -1e-6);
      }
      mesh.dispose();
    }
});
