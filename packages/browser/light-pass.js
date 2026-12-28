import * as T from "three";

// Draw static occluders once. Separate layers keep these passes independent
// of any characters, tactical markers and subsequent camera movement.
export function lightPass(scene, renderer, region, uniforms) {
  const light = new T.OrthographicCamera(-218, 218, 218, -218, 5, 795);
  light.position.set(-0.84, 0.93, 0.32).normalize().multiplyScalar(400);
  light.lookAt(0, 0, 0);
  light.layers.set(4);
  light.updateMatrixWorld();
  const target = new T.WebGLRenderTarget(3072, 3072, {
    depthTexture: new T.DepthTexture(3072, 3072),
  });
  const old = renderer.getRenderTarget();
  scene.overrideMaterial = new T.MeshBasicMaterial({
    side: T.DoubleSide,
    colorWrite: false,
  });
  renderer.setRenderTarget(target);
  renderer.render(scene, light);
  renderer.setRenderTarget(old);
  scene.overrideMaterial.dispose();
  scene.overrideMaterial = null;
  uniforms.depth = { value: target.depthTexture };
  uniforms.sunSpace = {
    value: new T.Matrix4().multiplyMatrices(
      light.projectionMatrix,
      light.matrixWorldInverse,
    ),
  };
  // River, wetland and sea level are at zero in these generated regions.
  const use = [1, 3, 5].includes(region);
  scene.children.forEach((o) => {
    if (o.isLight) o.layers.enable(5);
  });
  const mirror = new T.PerspectiveCamera(),
    reflection = new T.WebGLRenderTarget(512, 320);
  uniforms.mirror = { value: reflection.texture };
  uniforms.mirrorVP = { value: new T.Matrix4() };
  uniforms.hasMirror = { value: false };
  const dir = new T.Vector3(),
    v = new T.Vector3(),
    last = new T.Matrix4();
  return (camera) => {
    if (!use) return;
    camera.updateMatrixWorld();
    uniforms.hasMirror.value =
      camera.position.y < 90 && camera.position.y > 0.1;
    if (!uniforms.hasMirror.value) return;
    const key = v.setFromMatrixColumn(camera.matrixWorld, 1);
    if (last.equals(camera.matrixWorld) && mirror.aspect === camera.aspect)
      return;
    last.copy(camera.matrixWorld);
    mirror.aspect = camera.aspect;
    mirror.projectionMatrix.copy(camera.projectionMatrix);
    mirror.position.copy(camera.position);
    mirror.position.y *= -1;
    camera.getWorldDirection(dir);
    dir.y *= -1;
    mirror.up.copy(key);
    mirror.up.y *= -1;
    mirror.lookAt(dir.add(mirror.position));
    mirror.layers.set(5);
    mirror.updateMatrixWorld();
    uniforms.mirrorVP.value.multiplyMatrices(
      mirror.projectionMatrix,
      mirror.matrixWorldInverse,
    );
    const before = renderer.getRenderTarget();
    renderer.setRenderTarget(reflection);
    renderer.render(scene, mirror);
    renderer.setRenderTarget(before);
  };
}
export const shadowShader = `
uniform sampler2D depth,mirror;
uniform mat4 sunSpace,mirrorVP;
uniform bool hasMirror;
float occlusion(vec3 p){
 vec3 uv=(sunSpace*vec4(p,1.)).xyz*.5+.5;
 if(any(greaterThan(abs(uv.xy-.5),vec2(.499))))return 1.;
 float s=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
 float d=texture2D(depth,uv.xy+vec2(i,j)/3072.).r;
 s+=smoothstep(-.00016,.00008,d-uv.z+.00019);
 }
 return .24+.76*s/9.;
}
`;
