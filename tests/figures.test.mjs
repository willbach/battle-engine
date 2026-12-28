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
    optimizeDeps: { noDiscovery: true },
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

test("animated instances share geometry and preserve separate poses across reuse", async (t) => {
  const server = await createServer({
    configFile: false,
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, watch: null },
  });
  t.after(() => server.close());
  const { PoseBatches } = await server.ssrLoadModule(
    "/packages/rigs/instances.ts",
  );
  const T = await import("three");
  const scene = new T.Scene(),
    material = new T.MeshStandardMaterial(),
    geometry = new T.BoxGeometry();
  const batches = new PoseBatches(scene, 3, 1, material);
  const source = new T.SkinnedMesh(geometry, material);
  const bone = new T.Bone();
  source.bind(new T.Skeleton([bone]), new T.Matrix4());
  for (const height of [1, 2, 3]) {
    bone.matrixWorld.makeTranslation(0, height, 0);
    source.matrix.makeTranslation(height, 0, 0);
    batches.add(source);
  }
  batches.finish();
  assert.equal(scene.children.length, 1);
  const batch = scene.children[0];
  assert.equal(batch.count, 3);
  assert.equal(
    batch.geometry.attributes.position,
    geometry.attributes.position,
  );
  const shader = {
    uniforms: {},
    vertexShader: T.ShaderLib.standard.vertexShader,
  };
  batch.material.onBeforeCompile(shader);
  assert.match(shader.vertexShader, /texelFetch\(poses/);
  const texture = shader.uniforms.poses.value;
  for (let i = 0; i < 3; i++) {
    assert.equal(batch.geometry.attributes.poseRow.getX(i), i);
    assert.equal(texture.image.data[16 * i + 13], i + 1);
    assert.equal(batch.instanceMatrix.array[16 * i + 12], i + 1);
  }
  batches.reset();
  batches.finish();
  assert.equal(batch.visible, false);
  batches.add(source);
  batches.finish();
  assert.equal(batch.count, 1);
  assert.equal(texture.image.data[13], 3);
  assert.equal(scene.children.length, 1);
});
