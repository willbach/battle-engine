import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
import horse from "../packages/rigs/horse.json" with { type: "json" };
import knight from "../packages/rigs/knight.json" with { type: "json" };
import visibility from "../packages/rigs/occlusion.json" with { type: "json" };

function check(mesh, name, boneCount) {
  const { position, normal, color, skinWeight, skinIndex } = mesh.attributes;
  assert.equal(Buffer.from(visibility[name], "base64").length, position.count);
  for (const attr of [normal, color, position, skinWeight, skinIndex]) {
    assert.equal(attr.count, position.count);
    assert.ok(attr.array.every(Number.isFinite));
  }
  assert.ok(mesh.index.array.every((i) => i < position.count));
  assert.ok(skinIndex.array.every((i) => i < boneCount));
  for (let i = 0; i < position.count; i++) {
    const total =
      skinWeight.getX(i) +
      skinWeight.getY(i) +
      skinWeight.getZ(i) +
      skinWeight.getW(i);
    assert.ok(
      Math.abs(total - 1) < 0.001,
      name + " vertex " + i + " weight " + total,
    );
  }
}

test("all close meshes match the baked lighting and skeletons", async (t) => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
  });
  t.after(() => server.close());
  const { model } = await server.ssrLoadModule("/packages/rigs/mount.ts");
  const { humanMesh } = await server.ssrLoadModule(
    "/packages/rigs/human-mesh.ts",
  );
  const mount = model(horse);
  check(mount, "Horse", horse.names.length);
  assert.ok(mount.index.count / 3 < 5000);
  const names = [...knight.names, "HemL", "HemR"];
  const joints = Object.fromEntries(names.map((n, i) => [n, i]));
  for (const kit of ["plate", "bow", "crossbow"])
    for (const red of [true, false]) {
      const variants = new Set();
      for (let i = 0; i < 4; i++) {
        const mesh = humanMesh(red, joints, kit, i);
        check(mesh, mesh.name, names.length);
        variants.add(mesh.name);
      }
      assert.equal(variants.size, 4);
    }
});
