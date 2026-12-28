import * as T from "three";

// Each instance references a row of final, bind-relative pose matrices.
// The shader skins both normals and positions before the instance transform.
const declarations = `
uniform highp sampler2D poses;
attribute float poseRow;
attribute vec4 skinIndex;
attribute vec4 skinWeight;
mat4 joint(float bone) {
  ivec2 p = ivec2(int(bone)*4,int(poseRow));
  return mat4(texelFetch(poses,p,0),texelFetch(poses,p+ivec2(1,0),0),
              texelFetch(poses,p+ivec2(2,0),0),texelFetch(poses,p+ivec2(3,0),0));
}`;
const pose = `
  mat4 pose = joint(skinIndex.x)*skinWeight.x;
  if (skinWeight.y>0.) pose+=joint(skinIndex.y)*skinWeight.y;
  if (skinWeight.z>0.) pose+=joint(skinIndex.z)*skinWeight.z;
  if (skinWeight.w>0.) pose+=joint(skinIndex.w)*skinWeight.w;
  objectNormal=mat3(pose)*objectNormal;`;

export class PoseBatches {
  private batches = new Map<T.BufferGeometry, T.InstancedMesh>();
  private data: Float32Array;
  private texture: T.DataTexture;
  private row = 0;
  private material: T.MeshStandardMaterial;
  constructor(
    private scene: T.Scene,
    private cap: number,
    private joints: number,
    material: T.MeshStandardMaterial,
  ) {
    this.data = new Float32Array(cap * joints * 16);
    this.texture = new T.DataTexture(
      this.data,
      joints * 4,
      cap,
      T.RGBAFormat,
      T.FloatType,
    );
    this.material = material.clone();
    this.material.onBeforeCompile = (shader) => {
      shader.uniforms.poses = { value: this.texture };
      shader.vertexShader = shader.vertexShader
        .replace("#include <skinning_pars_vertex>", declarations)
        .replace("#include <skinbase_vertex>", pose)
        .replace(
          "#include <skinning_vertex>",
          "transformed=(pose*vec4(transformed,1.)).xyz;",
        );
    };
  }
  reset() {
    this.row = 0;
    for (const mesh of this.batches.values()) {
      mesh.count = 0;
      mesh.visible = false;
    }
  }
  add(source: T.SkinnedMesh) {
    const geometry = source.geometry;
    let mesh = this.batches.get(geometry);
    if (!mesh) {
      const g = new T.BufferGeometry();
      g.setIndex(geometry.index);
      for (const [key, a] of Object.entries(geometry.attributes))
        g.setAttribute(key, a);
      g.setAttribute(
        "poseRow",
        new T.InstancedBufferAttribute(new Float32Array(this.cap), 1).setUsage(
          T.DynamicDrawUsage,
        ),
      );
      mesh = new T.InstancedMesh(g, this.material, this.cap);
      mesh.name = "Animated " + geometry.name;
      mesh.frustumCulled = false;
      mesh.count = 0;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mesh.setColorAt(0, new T.Color());
      mesh.instanceColor!.setUsage(T.DynamicDrawUsage);
      this.batches.set(geometry, mesh);
      this.scene.add(mesh);
    }
    const i = mesh.count++;
    mesh.setMatrixAt(i, source.matrix);
    mesh.setColorAt(i, (source.material as T.MeshStandardMaterial).color);
    mesh.geometry.attributes.poseRow.setX(i, this.row);
    let offset = this.row++ * this.joints * 16;
    for (const bone of source.skeleton.bones) {
      bone.matrixWorld.toArray(this.data, offset);
      offset += 16;
    }
  }
  finish() {
    if (this.row) this.texture.needsUpdate = true;
    for (const m of this.batches.values()) {
      if (!m.count) continue;
      m.visible = true;
      for (const a of [
        m.instanceMatrix,
        m.instanceColor!,
        m.geometry.attributes.poseRow as T.InstancedBufferAttribute,
      ]) {
        a.clearUpdateRanges();
        a.addUpdateRange(0, m.count * a.itemSize);
        a.needsUpdate = true;
      }
    }
  }
}
