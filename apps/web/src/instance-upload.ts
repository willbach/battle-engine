import * as THREE from "three/webgpu";

// Three r180's WebGPU instance node wraps the whole matrix array. A smaller
// mesh keeps a close shot from uploading the entire army for each body part.
// Keep the full mesh as the staging buffer and the uncapped wide-view path.
const small = new WeakMap<THREE.InstancedMesh, THREE.InstancedMesh>();
const limit = 2048;
export function publishInstances(full: THREE.InstancedMesh, count: number) {
  full.count = count;
  let compact = small.get(full);
  const useSmall =
    count > 0 &&
    count <= limit &&
    full.instanceMatrix.count > 2 * limit &&
    full.parent !== null;
  if (useSmall && !compact) {
    compact = new THREE.InstancedMesh(full.geometry, full.material, limit);
    compact.frustumCulled = false;
    compact.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    small.set(full, compact);
    full.parent!.add(compact);
  }
  full.visible = count > 0 && !useSmall;
  if (compact) compact.visible = useSmall;
  if (!count) return;
  const draw = useSmall ? compact! : full;
  if (draw !== full) {
    draw.count = count;
    draw.instanceMatrix.array.set(
      full.instanceMatrix.array.subarray(0, count * 16),
    );
    if (full.instanceColor) {
      if (!draw.instanceColor) {
        draw.setColorAt(0, new THREE.Color());
        draw.instanceColor!.setUsage(THREE.DynamicDrawUsage);
      }
      draw.instanceColor!.array.set(
        full.instanceColor.array.subarray(0, count * 3),
      );
    }
  }
  draw.instanceMatrix.needsUpdate = true;
  if (draw.instanceColor) draw.instanceColor.needsUpdate = true;
}
