import { broadleaf } from "../../../packages/rigs/landscape";
import * as THREE from "three/webgpu";
import map from "../../../content/terrain.json";
export const TERRAIN = map;
let patches = rotatePatches(0);
export function setTerrainMap(index: number) {
  patches = rotatePatches(index);
}
export function terrainPatches() {
  return patches;
}
function rotatePatches(active: number) {
  return map.patches.map((p) => {
    const { x, z } = p;
    return {
      ...p,
      ...(active === 3
        ? { x: -z, z: x }
        : active === 4
          ? { x: -x, z: -z }
          : active === 5
            ? { x: z, z: -x }
            : { x, z }),
    };
  });
}
export function terrainAt(x: number, z: number) {
  const patch = terrainPatches().find(
    (p) => Math.hypot(x - p.x, z - p.z) <= p.radius,
  );
  return patch ? map.types[patch.kind] : undefined;
}
export function addCover(
  scene: THREE.Object3D,
  height: (x: number, z: number) => number,
) {
  const object = new THREE.Object3D();
  for (const patch of terrainPatches()) {
    const type = map.types[patch.kind];
    const count = type.forest ? (patch.kind === 0 ? 55 : 28) : 90;
    const geometry = type.forest
      ? broadleaf(1.9, 5.3, -2)
      : patch.kind === 5
        ? new THREE.DodecahedronGeometry(0.55, 0)
        : new THREE.ConeGeometry(
            patch.kind === 2 ? 0.8 : 0.2,
            patch.kind === 3 ? 1.8 : 0.8,
            4,
          );
    const mesh = new THREE.InstancedMesh(
      geometry,
      new THREE.MeshStandardMaterial({
        vertexColors: !!type.forest,
        color: type.forest ? 0xffffff : type.color,
        roughness: 1,
      }),
      count,
    );
    for (let i = 0; i < count; i++) {
      const angle = i * 2.39996323,
        r = Math.sqrt((i + 0.5) / count) * patch.radius;
      const x = patch.x + Math.cos(angle) * r,
        z = patch.z + Math.sin(angle) * r;
      object.position.set(
        x,
        height(x, z) + (type.forest ? 2 : patch.kind === 3 ? 0.9 : 0.4),
        z,
      );
      object.rotation.set(0, angle, 0);
      object.updateMatrix();
      mesh.setMatrixAt(i, object.matrix);
    }
    if (type.forest) mesh.userData.cover = patch;
    scene.add(mesh);
  }
}
