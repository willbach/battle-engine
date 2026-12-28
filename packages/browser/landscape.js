import {
  terrainFloor,
  constrainCamera,
  keyboardNavigation,
} from "./navigation.js";
import { reliefModel } from "./relief.js";
export { inspectElevation } from "./relief.js";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { landscape } from "./scenery.js";

export function createLandscape(canvas, data, options = {}) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: options.antialias ?? true,
    alpha: false,
  });
  renderer.setSize(options.width ?? 1120, options.height ?? 1120, false);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(
      43,
      (options.width ?? 1120) / (options.height ?? 1120),
      0.15,
      1500,
    );
  scene.background = new T.Color("#acc3c5");
  scene.fog = new T.Fog("#acc3c5", 490, 730);
  const sun = new T.DirectionalLight(0xffebce, 2.13);
  sun.position.set(-84, 93, 32);
  scene.add(sun, new T.HemisphereLight(0xc8dcf5, 0xb4997d, 1.62));
  const rim = new T.DirectionalLight(0xc5deff, 0.74);
  rim.position.set(1, 0.54, -1);
  scene.add(rim);
  const controls = new OrbitControls(camera, canvas);
  controls.maxPolarAngle = options.landOnly ? 1.56 : 1.44;
  controls.minDistance = 4;
  controls.maxDistance = 620;
  controls.zoomToCursor = true;

  const draw = () => {
    scene.userData.reflect?.(camera);
    renderer.render(scene, camera);
  };
  const model = options.relief
    ? reliefModel(scene, data)
    : landscape(scene, data, draw, renderer);
  const { field, ready: loaded } = model;
  const floor = terrainFloor(field.geometry);
  const constrain = constrainCamera(camera, controls, floor);
  const ready = loaded.then(() => {
    if (field.userData.outskirts) floor.add(field.userData.outskirts);
    for (const mesh of scene.children)
      if (mesh.userData.groundRock) floor.addRocks(mesh);
    constrain();
    draw();
  });
  const bindKeys = (actions) =>
    keyboardNavigation(canvas, camera, controls, actions);
  if (options.landOnly) controls.addEventListener("change", draw);
  return {
    ...model,
    scene,
    field,
    ready,
    camera,
    controls,
    draw,
    renderer,
    bindKeys,
  };
}

export { species, defaults } from "./woodland.js";

export { historyLayer } from "./history-layer.js";
