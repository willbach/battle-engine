import {
  groundUV,
  landscapeMaterial,
  GroundCover,
} from "../../../packages/rigs/landscape";
import { actionPulse, stance, timing, reloadProgress, phase } from "./motion";
import "@fontsource/inter/latin-400.css";
import * as T from "three/webgpu";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { UNIT_TYPES, defaultShield } from "../../../packages/protocol";
import { Figures, pulse, limit } from "./figure";
export { UNIT_TYPES };
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(36, 1, 0.05, 110);
const renderer = new T.WebGPURenderer({
  canvas: document.querySelector("canvas")!,
  antialias: true,
  forceWebGL: true,
});
renderer.setPixelRatio(Math.min(2, devicePixelRatio));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
scene.background = new T.Color(0x283c42);
scene.fog = new T.Fog(0x283c42, 11, 26);
const controls = new OrbitControls(camera, renderer.domElement);
controls.minDistance = 1.6;
controls.maxDistance = 35;
controls.maxPolarAngle = 1.49;
const figures = new Figures(scene, 8);
scene.traverse((o) => {
  o.castShadow = true;
  o.receiveShadow = true;
});
const sun = new T.DirectionalLight(0xffe6c1, 2.55);
sun.position.set(-6, 8, -4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.012;
const rim = new T.DirectionalLight(0xffdeaa, 1.83);
rim.position.set(1, 3, 6);
scene.add(sun, rim, new T.HemisphereLight(0xc8dcff, 0xbd966f, 1.68));
const disk = new T.CylinderGeometry(4.5, 4.59, 0.23, 96);
groundUV(disk);
const turf = landscapeMaterial("grass");
turf.vertexColors = false;
turf.color.setHex(0x858250);
const ground = new T.Mesh(disk, turf);
const blades = new GroundCover(
  scene,
  () => -0.005,
  (x, z) => (Math.hypot(x, z) < 3.65 ? 1 : 0),
);
blades.update(0, 0, 6);
ground.position.y = -0.12;
ground.receiveShadow = true;
scene.add(ground);
for (const radius of [4.23, 4.29]) {
  const ring = new T.Mesh(
    new T.RingGeometry(radius, radius + 0.017, 100),
    new T.MeshBasicMaterial({ color: 0xeac88c }),
  );
  ring.rotation.x = -Math.PI / 2;
  scene.add(ring);
}
const unit = document.querySelector<HTMLSelectElement>("#unit")!,
  action = document.querySelector<HTMLSelectElement>("#action")!,
  play = document.querySelector("button")!,
  speed = document.querySelector<HTMLSelectElement>("#speed")!,
  slider = document.querySelector("input")!;
const labels = [
  "Spearman",
  "Cavalry",
  "Archer",
  "Gunman",
  "Field cannon",
  "Catapult",
  "Pikeman",
  "Swordsman",
  "Axeman",
  "Two-handed axeman",
  "Crossbowman",
  "Chariot",
];
labels.forEach((v, i) => unit.add(new Option(v, String(i))));
let time = 0,
  playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
function setPlay(v: boolean) {
  playing = v;
  play.textContent = v ? "Pause" : "Play";
}
setPlay(playing);
play.onclick = () => setPlay(!playing);
slider.oninput = () => {
  time = +slider.value;
  setPlay(false);
};
function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
window.onresize = resize;
resize();
const view = document.querySelector<HTMLSelectElement>("#view")!;
if (new URLSearchParams(location.search).has("formation"))
  view.value = "formation";
function choose() {
  const group = view.value === "formation";
  const kind = +unit.value,
    type = UNIT_TYPES[kind === 11 ? 1 : kind],
    siege = type.category === "siege",
    mount = kind === 11 || kind === 1;
  document.querySelector("h1")!.textContent = labels[kind];
  document.querySelector("#note")!.textContent =
    kind === 11 ? "Visual study · Cavalry rules apply in battle" : "";
  action.replaceChildren();
  const choices = [
    siege
      ? "Fire & reset"
      : type.range
        ? "Aim & reload"
        : mount
          ? "Charge"
          : "Attack",
    "Ready",
    "Walk",
    "Run",
    "Rout",
    "Hit reaction",
  ];
  if (!type.range && !mount) choices.push("Skirmish");
  if ([0, 6].includes(kind)) choices.push("Brace");
  if (defaultShield(type.id) && kind !== 11) choices.push("Block");
  if (type.sidearm) choices.push("Sidearm");
  if (!mount && !siege) choices.push("Fall");
  for (const v of choices) action.add(new Option(v, v));
  controls.target.set(
    0,
    mount ? 1.39 : 1.04,
    kind === 11
      ? -1.12
      : kind === 6
        ? -1.78
        : kind === 0 || kind === 1
          ? -0.86
          : 0,
  );
  const d =
    (kind === 11
      ? 10.3
      : mount
        ? 9
        : kind === 6
          ? 9.25
          : siege
            ? 7.85
            : kind === 0
              ? 7.7
              : kind === 9
                ? 6.2
                : 5.52) * Math.max(1, 0.82 / camera.aspect);
  if (group) {
    controls.target.x = siege ? -0.25 : 0;
    camera.position
      .set(-0.42, 0.49, -1)
      .normalize()
      .multiplyScalar(
        (kind === 11 ? 12 : mount ? 11 : kind === 6 ? 12 : 9.55) *
          Math.max(1, 1.26 / camera.aspect),
      )
      .add(controls.target);
  } else
    camera.position
      .set(kind === 1 || kind === 11 ? 0.88 : -0.81, 0.32, -0.69)
      .normalize()
      .multiplyScalar(d)
      .add(controls.target);
  controls.update();
  time = 0;
}
unit.onchange = choose;
view.onchange = () => {
  const prev = action.value,
    at = time;
  choose();
  action.value = prev;
  time = at;
};
action.onchange = () => {
  time = 0;
};
unit.value = String(
  Math.min(
    11,
    Math.max(
      0,
      parseInt(
        new URLSearchParams(location.search).get("unit") ??
          location.search.slice(1),
      ) || 0,
    ),
  ),
);
choose();
const preset = new URLSearchParams(location.search).get("action");
if (preset && Array.from(action.options).some((o) => o.value === preset))
  action.value = preset;
let last = performance.now();
renderer.setAnimationLoop(() => {
  const now = performance.now();
  if (playing)
    time = (time + Math.min(0.1, (now - last) / 1000) * +speed.value) % 4;
  last = now;
  slider.value = String(time);
  document.querySelector("output")!.value = time.toFixed(2) + " s";
  const k = +unit.value,
    type = UNIT_TYPES[k === 11 ? 1 : k],
    mode = action.value;
  const run = ["Charge", "Run", "Rout"].includes(mode),
    moving = run || mode === "Walk",
    travel = moving
      ? (time *
          Math.PI *
          2 *
          (k === 1 || k === 11 ? (run ? 4 : 2) / 1.98 : (run ? 8 : 4) / 4.15)) /
        4
      : 0;
  const siege = type.category === "siege",
    ranged = mode === "Aim & reload" || mode === "Fire & reset";
  const elapsed = ranged ? (time + 2.55) % 4 : 10;
  figures.begin();
  if (siege) {
    figures.place(0, 0, 0, 0);
    figures.machine(k === 4, elapsed, travel);
  }
  const group = view.value === "formation";
  const count = !group ? 1 : k === 11 || siege ? 2 : k === 1 ? 3 : 6;
  for (let id = 0; id < count; id++) {
    const x = !group
      ? siege
        ? -1.44
        : 0
      : siege
        ? id
          ? 1.44
          : -1.44
        : k === 11
          ? id
            ? 1.31
            : -1.31
          : ((id % 3) - 1) * (k === 1 ? 1.83 : 1.55);
    const z = k === 11 ? 1.2 : count === 6 ? (id < 3 ? -1 : 1) : 0;
    const mix = mode === "Skirmish";
    const local = mix ? (time + 2 + phase[id]) % 2 : time % 2;
    const blocking = mix && (time + 2 + phase[id]) % 4 >= 2;
    const attack = mix
      ? !blocking
      : ["Attack", "Charge", "Sidearm"].includes(mode);
    const strike = attack ? actionPulse(id, (local - 0.55) / 0.67) : 0;
    const guard =
      mode === "Block" || blocking ? actionPulse(id, (local - 0.3) / 1.13) : 0;
    const fall =
      mode === "Fall"
        ? limit((time - 0.5) / (0.63 + 0.18 * timing[id])) ** 2
        : 0;
    const cycle = ranged ? reloadProgress(id, limit(elapsed / 3.65)) : 1;
    figures.place(
      x,
      0,
      z,
      group ? stance[id] * (0.05 + fall * 0.8) : 0,
      1,
      fall,
    );
    figures.draw({
      id,
      seconds: time,
      attackPhase: (local - 0.55) / 0.67,
      kit: type.weapon,
      rigged:
        k === 2 || k === 10 || k === 1 || k === 11 || (!type.range && !siege),
      travel,
      moving,
      run,
      weapon: mode === "Sidearm" ? type.sidearm! : type.weapon,
      mount: k === 1 ? "horse" : k === 11 ? "chariot" : "foot",
      shield: k === 11 ? 0 : defaultShield(type.id),
      two: k === 9,
      brace: mode === "Brace",
      rout: mode === "Rout",
      tired: 0,
      strike,
      guard,
      recoil: limit(1 - elapsed / 0.39),
      cycle,
      load: ranged ? pulse(cycle) : 0,
      aim: ranged || attack || mix,
      hit: mode === "Hit reaction" ? actionPulse(id, (local - 0.5) / 0.42) : 0,
      reduced: false,
      enemy: false,
    });
  }
  figures.end();
  renderer.render(scene, camera);
});
