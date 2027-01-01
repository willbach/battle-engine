import {
  broadleaf,
  groundUV,
  landscapeMaterial,
  GroundCover,
} from "../../../packages/rigs/landscape";
import { publishInstances } from "./instance-upload";
import { CloseView } from "./close-view";
import { slots, defenses, defenseById, equipment, burden } from "./defenses";
import { ratings, weapons, byKey, validKit } from "./weapons";
import {
  PER_SIDE,
  PER_UNIT,
  FORMATIONS,
  SOLDIERS as CAPACITY_SOLDIERS,
  META_OFFSET as CAPACITY_META,
} from "../../../packages/protocol";
import { interpolatePose } from "./soldier-pose";
import { AnimationLayer } from "./animation-layer";
import { wireGameUI } from "./game-ui";
import {
  FIELDS,
  heightOn,
  setupHTML,
  wireTacticalUI,
  updateTacticalUI,
} from "./tactical-ui";
import {
  TERRAIN,
  terrainAt,
  addCover,
  setTerrainMap,
  terrainPatches,
} from "./terrain-layer";
import * as THREE from "three/webgpu";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
  SOLDIERS,
  SNAPSHOT_FLOATS,
  SHIELDS,
  defaultShield,
  SOLDIER_STRIDE,
  UNIT_STRIDE,
  PROJECTILE_OFFSET,
  META_OFFSET,
  WEATHER_OFFSET,
  UNIT_TYPES,
  ROSTER,
  STATES,
  UNIT_OFFSET,
  OBSTACLES,
  type Snapshot,
  type Command,
  type Replay,
} from "../../../packages/protocol";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/barlow-condensed/500.css";
import "@fontsource/barlow-condensed/600.css";
import "./style.css";
import {
  WeatherLayer,
  rules as weatherRules,
  levels,
  sight,
  moveFactor,
} from "./weather";
import { BattleLayer } from "./battle-layer";
const $ = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const romanNames = [
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
];
const names = Array.from(
  { length: PER_SIDE },
  (_, i) => romanNames[i] ?? String(i + 1),
);
$("app").innerHTML =
  `<canvas id="battle" aria-label="Interactive battlefield"></canvas>
<header class="topbar"><div class="brand"><div class="mark"><span>⚑</span></div><div><h1>FIELDWORK</h1><div class="eyebrow">COMBINED ARMS / 002</div></div></div><div class="scenario"><div><div class="eyebrow" id="phase-label">DEPLOYMENT</div><strong><span class="dot"></span><span id="map-name">The Green Vale</span></strong></div><div class="strength"><span id="blue-strength">768</span><span class="muted"> VS </span><span id="red-strength">768</span></div><span id="clock" class="time">00:00</span></div></header>
<nav class="toolbar"><button id="start" class="primary">⚔ &nbsp; Start battle</button><button id="auto-battle">Auto battle</button><button id="reset">↺ &nbsp; Reset field</button><button id="camera-reset">⌖ &nbsp; Home view</button><button id="compact-view" aria-pressed="false">Compact view</button><button id="help-toggle">? &nbsp; Controls</button><button id="benchmark">March test</button><button id="weather-toggle">Weather</button><button id="setup-toggle">Battle setup</button><label>Capacity <select id="battle-capacity" aria-label="Battle capacity" title="Change capacity and reset the field">${[2000, 4000, 10000, 25000].map((n) => `<option value="${n}" ${n === CAPACITY_SOLDIERS ? "selected" : ""}>${n.toLocaleString()} soldiers</option>`).join("")}</select></label></nav><div class="compass">N ↑</div>
<aside id="weather-panel" class="weather-panel panel hidden" aria-label="Weather settings"><h2>WEATHER</h2>${["Rain", "Wind", "Fog", "Snow"].map((name) => `<label>${name}<select id="weather-${name.toLowerCase()}" aria-label="${name}">${levels.map((label, i) => `<option value="${i}">${label}</option>`).join("")}</select></label>`).join("")}<label>Wind blows toward<select id="weather-direction" aria-label="Wind direction">${["North", "East", "South", "West"].map((name, i) => `<option value="${i}" ${i === 1 ? "selected" : ""}>${name}</option>`).join("")}</select></label><p id="weather-effects">Clear weather.</p><p>Both armies use the same weather. Changes apply during play. Reset restores clear weather.</p></aside>
${setupHTML}<div id="objective-status" class="objective-status">Objective: defeat the enemy army</div><div id="status" class="status" role="status">Deploy your army. Select a card to change its unit type.</div>
<aside id="help" class="help panel hidden"><h2>COMMAND THE FIELD</h2><p><a style="color:#e4cc8a" href="/drill.html" target="_blank" rel="noopener">Open unit animation studio ↗</a> · <a style="color:#e4cc8a" href="/character-credits.txt" target="_blank" rel="noopener">Character credits ↗</a></p><p>Click a banner or card to select. Drag to select a group. Shift changes the group.</p><p>Right-click an enemy to attack. Right-click the ground to move. Right-drag to set width and facing.</p><p>Use WASD to pan, the wheel to zoom, and the middle button to orbit.</p><p>Choose Loose, Standard, or Close spacing. Close ranks move and turn slowly. Stop and let gaps close to form a shield wall or a three-rank pike line. Side attacks bypass shields. Axes reduce shield protection.</p><p>Walk saves stamina. Run uses stamina. Standing still restores stamina slowly. Exhausted units switch to walking. Select Run after they recover.</p><p>Shift-right-click or Queue orders adds a waypoint. Save groups with Ctrl+1–5 and recall them with 1–5. Face buttons turn the selected formation. Search checks cover and last known positions. Ambush holds fire. Hide for 3 seconds in battle and use Attack. Surprise costs 18 morale from the front, 30 from the flank or 42 from the rear. Terrain slows movement. Hills block sight and direct shots.</p><p>Space pauses. H holds position. Escape clears selection.</p><p>Hold spear infantry to brace against a frontal cavalry charge. Cavalry needs room to build speed.</p><p>Gunmen need a clear lane. Bows and catapults fire in an arc. Projectiles can hit friendly troops.</p><p>The first formation carries the command banner. Rally helps nearby troops if enemies are not close.</p><p>Cover is automatic when at least 90% of troops have suitable cover. Archers and gunmen use light-infantry concealment. Light infantry in light armor can walk in suitable cover. Medium armor requires forest or tall grass. Heavy armor requires thick forest and a stationary unit. Other troops must stop outside thick forest to hide. Heavier equipment increases detection distance. Running and combat reveal troops. Cavalry cannot cross swamp or broken ground. Cavalry has 5 percentage points less melee hit chance in forests.</p><p>${TERRAIN.types.map((t) => `<span style="color:${t.color}">■</span> ${t.name}: ${t.detection ? `${t.detection} detection distance` : "no concealment"}`).join(" · ")}</p><button id="help-close" class="action">Return to field</button></aside>
<div id="result" class="result panel hidden" role="dialog" aria-label="Battle result"><div class="eyebrow">BATTLE COMPLETE</div><h2 id="result-title"></h2><p id="result-detail"></p><div id="casualty-report"></div><button id="play-again" class="action">Deploy again</button></div>
<div class="hint"><kbd>RIGHT-CLICK ENEMY</kbd> attack &nbsp; · &nbsp; <kbd>RIGHT-DRAG</kbd> form a line &nbsp; · &nbsp; <kbd>H</kbd> brace / hold &nbsp; · &nbsp; <kbd>SPACE</kbd> pause</div>
<footer class="bottom"><section class="minimap panel"><div class="panel-heading"><span>FIELD OVERVIEW</span><span>320 × 320</span></div><canvas id="minimap" width="220" height="155" aria-label="Battlefield overview"></canvas></section>
<section class="army panel"><div class="army-top"><div><div class="eyebrow">YOUR ARMY</div><span class="army-title">The Vale Guard</span></div><span id="selection-count" class="muted">${PER_SIDE} formations</span></div><div class="cards">${names
    .map((name, i) => {
      const type = UNIT_TYPES[ROSTER[i % ROSTER.length]];
      return `<button class="unit" data-unit="${i}" aria-label="Select formation ${name}" aria-pressed="false"><span class="icon">${type.icon}</span><span class="name">${type.short}</span><span class="count">${type.count} / ${type.count}</span><span class="unit-state">Ready</span><span class="bar"></span></button>`;
    })
    .join("")}</div>
<div class="orders"><button class="action" id="select-all">Select all</button><button class="action" id="advance">Advance</button><button class="action" id="walk" aria-pressed="false">Walk</button><button class="action" id="run" aria-pressed="false">Run</button><button class="action" id="hold">Hold <span class="muted">H</span></button><button class="action" id="fire-toggle">Fire at will</button><button class="action" id="rally">Rally</button><label>Width <input id="width" type="range" min="5" max="20" value="10" aria-label="Formation columns"><span id="width-value">10</span></label></div>
<div class="tactical-orders"><button id="search" class="action">Search</button><button id="ambush" class="action">Ambush / hold fire</button><button id="face-left" class="action" aria-label="Turn left">↶ Face</button><button id="face-right" class="action" aria-label="Turn right">Face ↷</button><label><input type="checkbox" id="queue-orders"> Queue orders</label><select id="group-slot" aria-label="Formation group">${[1, 2, 3, 4, 5].map((n) => `<option>${n}</option>`).join("")}</select><button id="save-group" class="action">Save group</button><button id="recall-group" class="action">Recall group</button></div><div id="order-feedback"></div><div id="combat-feedback" role="status"></div><div class="unit-detail"><div class="unit-inspector"><span id="unit-info">Select a formation to inspect its stats.</span><div id="formation-info"></div><div id="equipment-info"></div><div id="unit-stats" class="unit-stats" aria-label="Unit stats"></div></div><div class="type-editor"><select id="density" aria-label="Formation density"><option value="0">Loose</option><option value="1">Standard</option><option value="2">Close</option></select><button class="action" id="inspect-ranks" title="Zoom to the selected formation">View ranks</button><button id="mount-view" class="action" hidden title="Close view only. Combat and spacing still use cavalry rules.">Show chariots</button><button id="sidearm" class="action" hidden>Draw sidearm</button><select id="unit-type" aria-label="Unit type">${UNIT_TYPES.map((t) => `<option value="${t.id}">${t.name}</option>`).join("")}</select><select id="weapon-choice" aria-label="Primary weapon"></select><select id="sidearm-choice" aria-label="Sidearm"></select><small id="weapon-preview"></small><input id="unit-count" type="number" min="1" max="100" step="1" placeholder="Full" aria-label="Troops per formation" title="Troops per formation. Leave empty for full strength." style="width:60px"><button id="apply-type" class="action">Set type</button></div></div></section>
<section class="stats panel"><div class="panel-heading"><span>LIVE PERFORMANCE</span><span id="backend">STARTING</span></div><div class="stat-grid"><div class="stat"><strong id="fps">—</strong><span>FPS</span></div><div class="stat"><strong id="sim">—</strong><span>MS / STEP</span></div><div class="stat"><strong id="alive-total">1,536</strong><span>SURVIVORS</span></div></div><div class="engine"><span class="dot"></span>Rust / WebAssembly / Worker<br><span id="memory">Loading simulation…</span><br><span id="frame-time">Waiting for frames…</span><br><span id="projectile-count">0 projectiles in flight</span></div><div class="speed" aria-label="Battle speed"><button data-speed="0" aria-label="Pause">Ⅱ</button><button data-speed="1" class="active">1×</button><button data-speed="2">2×</button><button data-speed="4">4×</button></div><div id="speed-note" class="muted" role="status"></div></section></footer><div id="selection-box" class="selection-box"></div><div id="loading" class="loading"><h2>FIELDWORK</h2><p id="loading-text">Preparing the field…</p></div>`;
let activeMap = 0;
function height(x: number, z: number) {
  return heightOn(activeMap, x, z);
}
const scene = new THREE.Scene();
scene.background = new THREE.Color("#aebbb1");
scene.fog = new THREE.FogExp2("#aebbb1", 0.0008);
const weatherLayer = new WeatherLayer(scene);
const closeView = new CloseView(scene);
const animationLayer = new AnimationLayer(scene);
const camera = new THREE.PerspectiveCamera(
  43,
  innerWidth / innerHeight,
  0.15,
  900,
);
camera.position.set(170, 270, 290);
camera.setViewOffset(
  innerWidth,
  innerHeight,
  0,
  innerHeight * 0.17,
  innerWidth,
  innerHeight,
);
const renderer = new THREE.WebGPURenderer({
  canvas: $<HTMLCanvasElement>("battle"),
  antialias: true,
  forceWebGL: new URLSearchParams(location.search).has("webgl"),
});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0, 0);
controls.enableDamping = true;
controls.minDistance = 3.5;
controls.maxDistance = 460;
controls.maxPolarAngle = Math.PI * 0.46;
controls.mouseButtons = {
  LEFT: null as unknown as THREE.MOUSE,
  MIDDLE: THREE.MOUSE.ROTATE,
  RIGHT: null as unknown as THREE.MOUSE,
};
controls.update();
const skyLight = new THREE.HemisphereLight("#d9e8ff", "#ad896c", 1.58);
const edgeLight = new THREE.DirectionalLight("#c6dcff", 0.71);
edgeLight.position.set(45, 28, -62);
scene.add(skyLight, edgeLight);
const sun = new THREE.DirectionalLight("#fff0cb", 2.1);
sun.position.set(-110, 142, 60);
scene.add(sun);
const environment = new THREE.Group();
scene.add(environment);
const terrainGeometry = new THREE.PlaneGeometry(380, 380, 100, 100);
terrainGeometry.rotateX(-Math.PI / 2);
const pos = terrainGeometry.attributes.position;
const colors = [];
for (let i = 0; i < pos.count; i++) {
  const x = pos.getX(i),
    z = pos.getZ(i),
    y = height(x, z);
  pos.setY(i, y);
  const c = new THREE.Color().setHSL(
    0.205 + Math.sin(x * 0.037) * 0.012,
    0.19,
    0.24 + y * 0.018 + Math.sin(x * 0.19 + z * 0.16) * 0.012,
  );
  const cover = terrainAt(x, z);
  if (cover) c.set(cover.color);
  colors.push(c.r, c.g, c.b);
}
terrainGeometry.setAttribute(
  "color",
  new THREE.Float32BufferAttribute(colors, 3),
);
terrainGeometry.computeVertexNormals();
groundUV(terrainGeometry);
const meadow = landscapeMaterial("grass");
const terrain = new THREE.Mesh(terrainGeometry, meadow);
const blades = new GroundCover(scene, height, (x, z) => {
  const kind = terrainAt(x, z)?.id;
  return kind === 5 || kind === 6 ? 0 : kind === 3 ? 3 : 1;
});
environment.add(terrain);
const coverRoot = new THREE.Group();
environment.add(coverRoot);
addCover(coverRoot, height);
const dummy = new THREE.Object3D();

// Decorative tree positions use a fixed seed. They do not alter the movement map.
let seed = 17;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const trunks = new THREE.InstancedMesh(
  new THREE.CylinderGeometry(0.5, 0.9, 6, 5),
  new THREE.MeshStandardMaterial({ color: "#544e39" }),
  1001,
);
const trees = new THREE.InstancedMesh(
  broadleaf(5, 15, -8),
  new THREE.MeshLambertMaterial({ vertexColors: true }),
  1001,
);
trees.count = trunks.count = 250;
for (let i = 0; i < 250; i++) {
  const edge = i % 4,
    along = random() * 350 - 175,
    depth = 153 + random() * 24;
  const x = edge < 2 ? along : depth * (edge === 2 ? 1 : -1),
    z = edge < 2 ? depth * (edge === 0 ? 1 : -1) : along;
  const s = 0.65 + random() * 0.7;
  dummy.position.set(x, height(x, z) + 3, z);
  dummy.scale.setScalar(s);
  dummy.updateMatrix();
  trunks.setMatrixAt(i, dummy.matrix);
  dummy.position.y += 5 * s;
  dummy.updateMatrix();
  trees.setMatrixAt(i, dummy.matrix);
}
environment.add(trunks, trees);
for (const [x, z, r] of OBSTACLES) {
  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(r, 0),
    new THREE.MeshStandardMaterial({ color: "#828574", roughness: 1 }),
  );
  rock.position.set(x, height(x, z) + r * 0.17, z);
  rock.scale.set(1, 0.5, 1);
  environment.add(rock);
}
const boundary = new THREE.BufferGeometry().setFromPoints(
  [
    [-145, -145],
    [145, -145],
    [145, 145],
    [-145, 145],
    [-145, -145],
  ].map(([x, z]) => new THREE.Vector3(x, height(x, z) + 0.2, z)),
);
scene.add(
  new THREE.Line(
    boundary,
    new THREE.LineBasicMaterial({
      color: "#bec7a0",
      transparent: true,
      opacity: 0.22,
    }),
  ),
);
const bodies = new THREE.InstancedMesh(
  new THREE.CylinderGeometry(0.38, 0.48, 1.35, 5),
  new THREE.MeshStandardMaterial({ roughness: 0.9 }),
  SOLDIERS,
);
const heads = new THREE.InstancedMesh(
  new THREE.IcosahedronGeometry(0.32, 0),
  new THREE.MeshStandardMaterial({
    color: "#c5c2a6",
    metalness: 0.25,
    roughness: 0.7,
  }),
  SOLDIERS,
);
const shields = new THREE.InstancedMesh(
  new THREE.BoxGeometry(0.68, 0.85, 0.14),
  new THREE.MeshStandardMaterial({ roughness: 0.75 }),
  SOLDIERS,
);
for (const mesh of [bodies, heads, shields]) {
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  scene.add(mesh);
}
const teams = [new THREE.Color("#7da3ad"), new THREE.Color("#b16d53")];
for (const mesh of [bodies, shields]) {
  mesh.setColorAt(0, teams[0]);
  mesh.instanceColor!.setUsage(THREE.DynamicDrawUsage);
}
const battleLayer = new BattleLayer(scene);
const rings: THREE.Mesh[] = [],
  banners: THREE.Sprite[] = [];
function bannerTexture(label: string, enemy: boolean) {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 144;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = enemy ? "#7f4435" : "#283f48";
  ctx.beginPath();
  ctx.moveTo(14, 8);
  ctx.lineTo(114, 8);
  ctx.lineTo(114, 108);
  ctx.lineTo(64, 137);
  ctx.lineTo(14, 108);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = enemy ? "#d49c7e" : "#bcd5d5";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#eef0d6";
  ctx.font = "40px Georgia";
  ctx.textAlign = "center";
  ctx.fillText(label, 64, 75);
  ctx.font = "22px Arial";
  ctx.fillText(enemy ? "▲" : "●", 64, 108);
  return new THREE.CanvasTexture(c);
}
for (let i = 0; i < FORMATIONS; i++) {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(11, 11.35, 48),
    new THREE.MeshBasicMaterial({
      color: i < PER_SIDE ? "#d3ecaf" : "#d8a18b",
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.visible = false;
  scene.add(ring);
  rings.push(ring);
  const banner = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: bannerTexture(names[i % PER_SIDE], i >= PER_SIDE),
      depthTest: false,
    }),
  );
  banner.scale.set(8, 9, 1);
  banner.userData.unit = i;
  scene.add(banner);
  banners.push(banner);
}
const orderLine = new THREE.Line(
  new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(),
    new THREE.Vector3(),
  ]),
  new THREE.LineBasicMaterial({ color: "#e5f3b7", depthTest: false }),
);
orderLine.visible = false;
scene.add(orderLine);
let current: Float32Array | null = null,
  previous: Float32Array | null = null,
  received = 0,
  lastTick = -1,
  speed = 1,
  selected = new Set<number>(),
  facing = 0,
  simMs = 0,
  memory = 0,
  dropped = 0,
  tick = 0;
let autoBattle = false;
let performanceTick = 0,
  performanceDropped = 0;
const worker = new Worker(new URL("./simulation.worker.ts", import.meta.url), {
  type: "module",
  name: String(CAPACITY_SOLDIERS),
});
let features: ReturnType<typeof wireGameUI> | undefined;
let requestedSpeed: number | null = null;
let defenseKeys: number[] = [];
let weaponKeys: number[] = [];
let meleeModes: number[] = [];
let contactStatus: number[] = [];
let shieldSizes: number[] = [];
let conditions: Uint8Array = new Uint8Array();
let resolveBands: Uint8Array = new Uint8Array();
const resolveLabels = [
  "Out",
  "Steady",
  "Shaken",
  "Wavering",
  "Routing",
  "Shattered",
];
let controlData: number[] = [],
  replayFrame = 0,
  replaying = false;
const send = (c: Command) => {
  if (c.type === "seek" || c.type === "load-replay") requestedSpeed = null;
  const next = features ? features.command(c) : c;
  if (next) worker.postMessage(next);
  return !!next;
};
function fail(message: string) {
  $("loading").classList.remove("hidden");
  $("loading-text").textContent = message;
}
worker.onerror = (e) => fail(e.message || "The simulation worker failed.");
let uiReport = 0;
worker.onmessage = ({
  data,
}: {
  data:
    | Snapshot
    | { type: "replay-file"; replay: Replay }
    | {
        type: "path-preview";
        id: number;
        x: number;
        z: number;
        points: number[];
      }
    | { type: "error"; message: string }
    | { type: "notice"; message: string };
}) => {
  if (data.type === "path-preview") {
    features?.path(data);
    return;
  }
  if (data.type === "replay-file") {
    features?.file(data.replay);
    return;
  }
  if (data.type === "notice") {
    $("status").textContent = data.message;
    return;
  }
  if (data.type === "error") {
    fail(data.message);
    return;
  }
  const incoming = new Float32Array(data.buffer);
  // Keep the latest two worker buffers for interpolation. Only recycle the
  // oldest after its last read. The first frame supplies both poses.
  const retired = previous;
  const rewound = current && data.tick < current[META_OFFSET + 7];
  previous = !current || rewound ? incoming : current;
  if (rewound) hitAt.fill(-1000);
  else if (current)
    for (let i = 0; i < SOLDIERS; i++)
      if (incoming[i * 8 + 4] > 0 && incoming[i * 8 + 4] < current[i * 8 + 4])
        hitAt[i] = data.tick;
  const recycle = (pose: Float32Array) =>
    worker.postMessage({ type: "recycle", buffer: pose.buffer }, [pose.buffer]);
  if (retired && retired !== current) recycle(retired);
  if (rewound && current) recycle(current);
  current = incoming;
  controlData = data.controls;
  const firstSelected = selected.values().next().value;
  const changedKit =
    firstSelected !== undefined &&
    [2 * firstSelected, 2 * firstSelected + 1].some(
      (i) => weaponKeys[i] !== data.weaponKeys[i],
    );
  defenseKeys = data.defenseKeys;
  weaponKeys = data.weaponKeys;
  if (changedKit && firstSelected !== undefined) {
    $<HTMLSelectElement>("unit-type").value = String(
      current[UNIT_OFFSET + firstSelected * UNIT_STRIDE + 5],
    );
    listWeapons(firstSelected);
  }
  refreshArmory();
  meleeModes = data.meleeModes;
  contactStatus = data.contactStatus;
  shieldSizes = data.shieldSizes;
  resolveBands = data.resolve;
  conditions = data.rallyConditions;
  replayFrame = data.replayFrame;
  replaying = data.replaying;
  if (requestedSpeed === data.speed) requestedSpeed = null;
  if (requestedSpeed === null) speed = data.speed;
  document
    .querySelectorAll<HTMLButtonElement>("[data-speed]")
    .forEach((b) =>
      b.classList.toggle("active", Number(b.dataset.speed) === speed),
    );
  features?.snapshot(data);
  if (data.replaying) autoBattle = false;
  if (activeMap !== current[META_OFFSET + 13])
    refreshMap(current[META_OFFSET + 13]);
  received = performance.now();
  lastTick = data.tick;
  tick = data.tick;
  if (data.stepMs > 0) simMs = simMs * 0.8 + data.stepMs * 0.2;
  memory = data.bytes;
  dropped = data.dropped;
  if (performance.now() - uiReport > 200) {
    updateBattleUI();
    uiReport = performance.now();
  }
};
const clearGroups = wireTacticalUI(
  send,
  () => current,
  () => [...selected],
  (ids) => select(ids),
);
function select(ids: number[], add = false) {
  if (!add) selected.clear();
  for (const id of ids)
    if (
      id < PER_SIDE &&
      (!current || current[UNIT_OFFSET + id * UNIT_STRIDE + 6] > 0)
    ) {
      if (add && selected.has(id)) selected.delete(id);
      else selected.add(id);
    }
  document.querySelectorAll<HTMLButtonElement>(".unit").forEach((b) => {
    const yes = selected.has(Number(b.dataset.unit));
    b.classList.toggle("selected", yes);
    b.setAttribute("aria-pressed", String(yes));
  });
  $("selection-count").textContent = selected.size
    ? `${selected.size} ${selected.size === 1 ? "formation" : "formations"} selected`
    : `${PER_SIDE} formations`;
  $("status").textContent = selected.size
    ? "Right-click an enemy to attack, or the ground to move."
    : "Select a formation to begin.";
  const first = selected.values().next().value;
  if (first !== undefined && current)
    $<HTMLSelectElement>("unit-type").value = String(
      current[UNIT_OFFSET + first * UNIT_STRIDE + 5],
    );
  listWeapons(first);
  updateBattleUI();
}
function move(
  x: number,
  z: number,
  angle = facing,
  columns = Number($<HTMLInputElement>("width").value),
) {
  if (!selected.size) {
    $("status").textContent = "Select a formation first.";
    return;
  }
  facing = angle;
  send({
    type: "move",
    ids: [...selected].sort((a, b) => a - b),
    x,
    z,
    facing: angle,
    columns,
    queued:
      $<HTMLInputElement>("queue-orders").checked ||
      keys.has("ShiftLeft") ||
      keys.has("ShiftRight"),
  });
  $("status").textContent =
    `Move order sent to ${selected.size} formation${selected.size === 1 ? "" : "s"}.`;
}
document
  .querySelectorAll<HTMLButtonElement>(".unit")
  .forEach(
    (b) => (b.onclick = (e) => select([Number(b.dataset.unit)], e.shiftKey)),
  );
$("select-all").onclick = () =>
  select(Array.from({ length: PER_SIDE }, (_, i) => i));
function hold() {
  send({ type: "hold", ids: [...selected] });
  $("status").textContent = selected.size
    ? "Melee troops will hold their facing. Rested, steady spear and pike lines will brace."
    : "Select a formation first.";
}
$("hold").onclick = hold;
$("weather-toggle").onclick = () =>
  $("weather-panel").classList.toggle("hidden");
let pendingWeather: number[] | null = null;
for (const [index, name] of [
  "rain",
  "wind",
  "fog",
  "snow",
  "direction",
].entries()) {
  $("weather-" + name).onchange = () => {
    const values =
      pendingWeather ??
      (current
        ? Array.from(current.slice(WEATHER_OFFSET, WEATHER_OFFSET + 5))
        : [0, 0, 0, 0, 1]);
    values[index] = Number($<HTMLSelectElement>("weather-" + name).value);
    pendingWeather = values;
    send({
      type: "weather",
      rain: values[0],
      wind: values[1],
      fog: values[2],
      snow: values[3],
      direction: values[4],
    });
  };
}
function bayonetEquipped(id: number) {
  return byKey.get(weaponKeys[2 * id + 1])?.family === "Bayonet";
}
$("sidearm").onclick = () => {
  const ids = [...selected].filter(
    (id) =>
      current &&
      (UNIT_TYPES[current[UNIT_OFFSET + id * UNIT_STRIDE + 5]].sidearm ||
        bayonetEquipped(id)),
  );
  if (ids.length)
    send({ type: "melee", ids, enabled: !ids.every((id) => meleeModes[id]) });
};
$("density").onchange = () =>
  send({
    type: "density",
    ids: [...selected],
    density: Number($<HTMLSelectElement>("density").value),
  });
for (const mode of ["walk", "run"] as const) {
  $(mode).onclick = () => {
    send({ type: "pace", ids: [...selected], running: mode === "run" });
    $("status").textContent = selected.size
      ? `Selected formations will ${mode}.`
      : "Select a formation first.";
  };
}
$("advance").onclick = () => {
  if (!selected.size) select([...Array(PER_SIDE).keys()]);
  if (!current) return;
  for (const id of selected) {
    const base = UNIT_OFFSET + id * UNIT_STRIDE;
    send({
      type: "move",
      ids: [id],
      x: current[base],
      z: current[base + 1] - 55,
      facing: 0,
      columns: Number($<HTMLInputElement>("width").value),
    });
  }
};
$("width").oninput = () => {
  $("width-value").textContent = $<HTMLInputElement>("width").value;
};
function setSpeed(value: number) {
  requestedSpeed = value;
  speed = value;
  send({ type: "speed", value });
  document
    .querySelectorAll<HTMLButtonElement>("[data-speed]")
    .forEach((b) =>
      b.classList.toggle("active", Number(b.dataset.speed) === value),
    );
}
document
  .querySelectorAll<HTMLButtonElement>("[data-speed]")
  .forEach((b) => (b.onclick = () => setSpeed(Number(b.dataset.speed))));
function resetBattle() {
  clearGroups();
  pendingWeather = null;
  send({ type: "reset" });
  autoBattle = false;
  select([]);
  setSpeed(1);
  $("result").classList.add("hidden");
}
$("reset").onclick = resetBattle;
$("play-again").onclick = resetBattle;
$("start").onclick = () => {
  if (!send({ type: "begin", ai: true })) return;
  setSpeed(1);
  $("status").textContent = "Battle started. Right-click an enemy to attack.";
};
$("auto-battle").onclick = () => {
  if (!send({ type: "begin", ai: true, both: true })) return;
  setSpeed(1);
  $("status").textContent =
    "Both armies use the tactical AI. Your orders take control of the selected formations.";
};
const primaryChoice = $<HTMLSelectElement>("weapon-choice");
const secondaryChoice = $<HTMLSelectElement>("sidearm-choice");
function backupAvailable(
  kind: number,
  primary: HTMLSelectElement,
  secondary: HTMLSelectElement,
) {
  const available =
    !!UNIT_TYPES[kind].sidearm ||
    validKit(kind, primary.value, "socket-bayonet");
  if (!available || !primary.value) secondary.value = "";
  return available;
}
function previewWeapon() {
  const w = weapons.get(primaryChoice.value);
  secondaryChoice.hidden =
    !backupAvailable(
      Number($<HTMLSelectElement>("unit-type").value),
      primaryChoice,
      secondaryChoice,
    ) || !w;
  const s = w?.stats;
  $("weapon-preview").textContent = s
    ? `Estimate · ${s.range ?? s.reach} yd · ${s.damage} damage · ${s.cycle}s · ${w!.evidence}`
    : "";
}
function listWeapons(id?: number) {
  const kind = Number($<HTMLSelectElement>("unit-type").value);
  fillWeapons(kind, id, primaryChoice, secondaryChoice);
  previewWeapon();
}
function fillWeapons(
  kind: number,
  id: number | undefined,
  primary: HTMLSelectElement,
  secondary: HTMLSelectElement,
) {
  for (const slot of ["primary", "secondary"] as const) {
    const index = slot === "primary" ? 0 : 1;
    const box = index ? secondary : primary;
    box.replaceChildren(
      new Option(index ? "Standard sidearm" : "Standard weapon", ""),
    );
    const groups = new Map<string, HTMLOptGroupElement>();
    for (const w of ratings) {
      if (!w[slot].includes(kind)) continue;
      if (!groups.has(w.family)) {
        const group = document.createElement("optgroup");
        group.label = w.family;
        box.append(group);
        groups.set(w.family, group);
      }
      groups.get(w.family)!.append(new Option(w.name, w.id));
    }
    box.value =
      id === undefined ? "" : (byKey.get(weaponKeys[2 * id + index])?.id ?? "");
  }
}
const armUnit = $<HTMLSelectElement>("arm-unit"),
  armPrimary = $<HTMLSelectElement>("arm-primary"),
  armSecondary = $<HTMLSelectElement>("arm-secondary");
const gearBoxes = slots.map((slot, i) => {
  const box = $<HTMLSelectElement>("gear-" + slot);
  box.add(
    new Option(
      [
        "Roster armor",
        "No helmet",
        "No limb guards",
        "Use shield size",
        "No horse armor",
      ][i],
      "",
    ),
  );
  for (const r of defenses)
    if (r.slot === slot) box.add(new Option(r.name, r.id));
  box.onchange = gearPreview;
  return box;
});
function gearPreview() {
  const items = gearBoxes.map((box) => defenseById.get(box.value));
  const load = items.reduce((n, r) => n + (r?.burden ?? 0), 0);
  $("gear-preview").textContent = items.some(Boolean)
    ? items
        .filter(Boolean)
        .map((r) => r!.material + " " + r!.coverage + "%")
        .join(" · ") +
      " · " +
      load +
      " load · " +
      (1.2 * load).toFixed(1) +
      "% speed cost · Game estimates"
    : "Use the roster defaults or select equipment. Coverage applies within each body area.";
}
let armState = "";
function refreshArmory() {
  if (!current || $("setup-panel").classList.contains("hidden")) return;
  const id = Number(armUnit.value),
    kind = current[UNIT_OFFSET + id * UNIT_STRIDE + 5];
  const signature = [
    id,
    kind,
    ...defenseKeys.slice(5 * id, 5 * id + 5),
    weaponKeys[2 * id],
    weaponKeys[2 * id + 1],
    current[META_OFFSET],
  ].join("/");
  if (signature === armState) return;
  armState = signature;
  fillWeapons(kind, id, armPrimary, armSecondary);
  equipment(defenseKeys, id).forEach((r, i) => {
    gearBoxes[i].value = r?.id ?? "";
    gearBoxes[i].disabled =
      current![META_OFFSET] !== 0 ||
      (i === 4 && UNIT_TYPES[kind].category !== "cavalry");
  });
  gearPreview();
  $("arm-label").textContent =
    " · " +
    UNIT_TYPES[kind].name +
    " · " +
    (byKey.get(weaponKeys[2 * id])?.name ?? "Standard");
  $("arm-backup").hidden = !backupAvailable(kind, armPrimary, armSecondary);
  armSecondary.disabled = !armPrimary.value;
  $<HTMLButtonElement>("arm-apply").disabled = current[META_OFFSET] !== 0;
}
$("setup-toggle").addEventListener("click", () => {
  armState = "";
  refreshArmory();
});
armUnit.onchange = refreshArmory;
armPrimary.onchange = () => {
  if (current)
    $("arm-backup").hidden = !backupAvailable(
      current[UNIT_OFFSET + Number(armUnit.value) * UNIT_STRIDE + 5],
      armPrimary,
      armSecondary,
    );
  armSecondary.disabled = !armPrimary.value;
};
$("arm-apply").onclick = () => {
  if (!current || current[META_OFFSET] !== 0) return;
  const id = Number(armUnit.value),
    b = UNIT_OFFSET + id * UNIT_STRIDE;
  const shield = shieldSizes[id];
  send({
    type: "configure",
    ids: [id],
    kind: current[b + 5],
    count: current[b + 34],
    weaponId: armPrimary.value || undefined,
    sidearmId: (armPrimary.value && armSecondary.value) || undefined,
  });
  send({ type: "shield", ids: [id], size: shield });
  const selectedGear = gearBoxes.map((box) => box.value || null);
  if (selectedGear.some(Boolean))
    send({ type: "protection", ids: [id], defenses: selectedGear });
};
$("unit-type").addEventListener("change", () => listWeapons());
primaryChoice.onchange = previewWeapon;
listWeapons();
$("apply-type").onclick = () => {
  if (!selected.size) {
    $("status").textContent = "Select one or more formations first.";
    return;
  }
  if (current && current[META_OFFSET] !== 0) return;
  const kind = Number($<HTMLSelectElement>("unit-type").value);
  const input = $<HTMLInputElement>("unit-count");
  input.max = String(UNIT_TYPES[kind].count);
  if (!input.reportValidity()) return;
  send({
    type: "configure",
    ids: [...selected],
    kind,
    count: input.value ? input.valueAsNumber : undefined,
    ...(primaryChoice.value
      ? {
          weaponId: primaryChoice.value,
          sidearmId: secondaryChoice.value || undefined,
        }
      : {}),
  });
  for (const id of selected) {
    if (current?.[UNIT_OFFSET + id * UNIT_STRIDE + 5] !== kind) continue;
    const defenses = equipment(defenseKeys, id).map((d) => d?.id ?? null);
    if (defenses.some(Boolean)) {
      send({ type: "shield", ids: [id], size: shieldSizes[id] });
      send({ type: "protection", ids: [id], defenses });
    }
  }
};
$("fire-toggle").onclick = () => {
  const first = selected.values().next().value;
  if (first === undefined || !current) return;
  send({
    type: "fire",
    ids: [...selected],
    enabled: current[UNIT_OFFSET + first * UNIT_STRIDE + 14] === 0,
  });
};
$("rally").onclick = () => {
  send({ type: "rally" });
  $("status").textContent =
    "Rally requires a nearby leader, fatigue below 85 and no nearby enemies. Shattered troops cannot rally.";
};
$("compact-view").onclick = () => {
  const compact = document.body.classList.toggle("compact-view");
  $("compact-view").setAttribute("aria-pressed", String(compact));
};
$("benchmark").onclick = () => {
  resetBattle();
  const lanes = PER_SIDE >= 125 ? 16 : PER_SIDE > 20 ? 10 : 5,
    rows = Math.ceil(PER_SIDE / lanes);
  for (let id = 0; id < FORMATIONS; id++) {
    send({ type: "configure", ids: [id], kind: 0 });
    send({
      type: "move",
      ids: [id],
      x:
        (((id % PER_SIDE) % lanes) - (lanes - 1) / 2) *
        (lanes === 5 ? 43 : lanes === 16 ? 17 : 27),
      z:
        (id < PER_SIDE ? -1 : 1) *
        ((lanes === 16 ? 23 : 35) +
          (Math.floor((id % PER_SIDE) / lanes) * (lanes === 16 ? 105 : 80)) /
            Math.max(1, rows - 1)),
      facing: id < PER_SIDE ? 0 : Math.PI,
      columns: 10,
    });
  }
  $("status").textContent =
    `March test: ${CAPACITY_SOLDIERS.toLocaleString()} soldiers moving with collision avoidance.`;
};
$("inspect-ranks").onclick = () => {
  const id = selected.values().next().value;
  if (!current || id === undefined) return;
  const b = id * PER_UNIT * 8;
  let i = b;
  for (; i < b + PER_UNIT * 8 && current[i + 4] <= 0; i += 8) {}
  if (i >= b + PER_UNIT * 8) return;
  const x = current[i],
    z = current[i + 1],
    angle = current[i + 2];
  controls.target.set(x, height(x, z) + 1.2, z);
  camera.position
    .copy(controls.target)
    .add(
      new THREE.Vector3(-3.6, 2.7, -5.7).applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        angle,
      ),
    );
  controls.update();
};
$("camera-reset").onclick = () => {
  camera.position.set(170, 270, 290);
  controls.target.set(0, 0, 0);
};
$("help-toggle").onclick = () => $("help").classList.toggle("hidden");
$("help-close").onclick = () => $("help").classList.add("hidden");
const raycaster = new THREE.Raycaster(),
  pointer = new THREE.Vector2();
function ray(x: number, y: number) {
  pointer.set((x / innerWidth) * 2 - 1, (-y / innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
}
function ground(x: number, y: number) {
  ray(x, y);
  return raycaster.intersectObject(terrain)[0]?.point;
}
const canvas = renderer.domElement;
canvas.tabIndex = 0;
canvas.addEventListener("contextmenu", (e) => e.preventDefault());
let drag: {
  x: number;
  y: number;
  button: number;
  point: THREE.Vector3 | undefined;
} | null = null;
canvas.addEventListener("pointerdown", (e) => {
  if (e.button !== 0 && e.button !== 2) return;
  canvas.focus({ preventScroll: true });
  canvas.setPointerCapture(e.pointerId);
  drag = {
    x: e.clientX,
    y: e.clientY,
    button: e.button,
    point: ground(e.clientX, e.clientY),
  };
});
canvas.addEventListener("pointermove", (e) => {
  const previewPoint = ground(e.clientX, e.clientY);
  if (previewPoint) {
    if (
      drag?.button === 2 &&
      drag.point &&
      Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8
    ) {
      const dx = previewPoint.x - drag.point.x,
        dz = previewPoint.z - drag.point.z;
      const width = Math.max(
        5,
        Math.min(
          20,
          Math.round(Math.hypot(dx, dz) / Math.max(selected.size, 1) / 1.65),
        ),
      );
      features?.hover(
        (previewPoint.x + drag.point.x) / 2,
        (previewPoint.z + drag.point.z) / 2,
        Math.atan2(-dz, dx),
        width,
      );
    } else features?.hover(previewPoint.x, previewPoint.z, facing);
  }
  if (!drag) return;
  if (drag.button === 0) {
    const box = $("selection-box");
    Object.assign(box.style, {
      display: "block",
      left: `${Math.min(e.clientX, drag.x)}px`,
      top: `${Math.min(e.clientY, drag.y)}px`,
      width: `${Math.abs(e.clientX - drag.x)}px`,
      height: `${Math.abs(e.clientY - drag.y)}px`,
    });
  } else if (drag.point) {
    const p = ground(e.clientX, e.clientY);
    if (p) {
      orderLine.geometry.setFromPoints([
        drag.point.clone().add(new THREE.Vector3(0, 1, 0)),
        p.clone().add(new THREE.Vector3(0, 1, 0)),
      ]);
      orderLine.visible = true;
    }
  }
});
canvas.addEventListener("pointerup", (e) => {
  if (!drag) return;
  const d = drag;
  drag = null;
  $("selection-box").style.display = "none";
  orderLine.visible = false;
  const distance = Math.hypot(e.clientX - d.x, e.clientY - d.y);
  if (d.button === 0) {
    if (distance < 6) {
      ray(e.clientX, e.clientY);
      const hit = raycaster.intersectObjects(
        banners.filter((b) => b.visible),
      )[0];
      if (hit) {
        select([hit.object.userData.unit], e.shiftKey);
        return;
      }
      const p = ground(e.clientX, e.clientY);
      let closest = -1,
        best = 16;
      if (p && current)
        for (let i = 0; i < PER_SIDE; i++) {
          const b = UNIT_OFFSET + i * UNIT_STRIDE,
            dist = Math.hypot(p.x - current[b], p.z - current[b + 1]);
          if (dist < best) {
            best = dist;
            closest = i;
          }
        }
      select(closest < 0 ? [] : [closest], e.shiftKey);
    } else if (current) {
      const ids = [];
      for (let i = 0; i < PER_SIDE; i++) {
        const b = UNIT_OFFSET + i * UNIT_STRIDE,
          p = new THREE.Vector3(
            current[b],
            height(current[b], current[b + 1]) + 3,
            current[b + 1],
          ).project(camera);
        const x = ((p.x + 1) / 2) * innerWidth,
          y = ((1 - p.y) / 2) * innerHeight;
        if (
          p.z < 1 &&
          x >= Math.min(d.x, e.clientX) &&
          x <= Math.max(d.x, e.clientX) &&
          y >= Math.min(d.y, e.clientY) &&
          y <= Math.max(d.y, e.clientY)
        )
          ids.push(i);
      }
      select(ids, e.shiftKey);
    }
  } else {
    const p = ground(e.clientX, e.clientY);
    if (p && d.point) {
      if (distance > 8) {
        const dx = p.x - d.point.x,
          dz = p.z - d.point.z;
        const columns = Math.max(
          5,
          Math.min(
            20,
            Math.round(Math.hypot(dx, dz) / Math.max(selected.size, 1) / 1.65),
          ),
        );
        $<HTMLInputElement>("width").value = String(columns);
        $("width-value").textContent = String(columns);
        move(
          (p.x + d.point.x) / 2,
          (p.z + d.point.z) / 2,
          Math.atan2(-dz, dx),
          columns,
        );
      } else {
        ray(e.clientX, e.clientY);
        const hit = raycaster.intersectObjects(
          banners.filter((b) => b.visible),
        )[0];
        let enemy =
          hit && hit.object.userData.unit >= PER_SIDE
            ? hit.object.userData.unit
            : -1;
        if (enemy < 0 && current) {
          let best = 14;
          for (let id = PER_SIDE; id < FORMATIONS; id++) {
            const b = UNIT_OFFSET + id * UNIT_STRIDE;
            const d = Math.hypot(p.x - current[b], p.z - current[b + 1]);
            if (current[b + 6] > 0 && current[b + 23] > 0 && d < best) {
              best = d;
              enemy = id;
            }
          }
        }
        if (enemy >= PER_SIDE) {
          if (!current || current[META_OFFSET] === 0) {
            $("status").textContent =
              "Start the battle before you issue an attack order.";
          } else if (selected.size) {
            autoBattle = false;
            send({ type: "attack", ids: [...selected], target: enemy });
            $("status").textContent =
              `Attack order sent against formation ${names[enemy % PER_SIDE]}.`;
          }
        } else {
          autoBattle = false;
          move(p.x, p.z);
        }
      }
    }
  }
});
canvas.addEventListener("pointercancel", () => {
  drag = null;
  $("selection-box").style.display = "none";
  orderLine.visible = false;
});
const keys = new Set<string>();
window.addEventListener("keydown", (e) => {
  if ((e.target as HTMLElement).matches("input,button,select")) return;
  keys.add(e.code);
  if (e.code === "Space") {
    e.preventDefault();
    if (!e.repeat) setSpeed(speed ? 0 : 1);
  }

  if (e.code === "Escape") select([]);
});
window.addEventListener("keyup", (e) => keys.delete(e.code));
window.addEventListener("blur", () => keys.clear());
document.addEventListener("visibilitychange", () => {
  if (document.hidden) setSpeed(0);
});
window.addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.setViewOffset(
    innerWidth,
    innerHeight,
    0,
    innerHeight *
      (document.body.classList.contains("inspecting") ? 0.03 : 0.17),
    innerWidth,
    innerHeight,
  );
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
const mini = $<HTMLCanvasElement>("minimap"),
  ctx = mini.getContext("2d")!;
function minimap() {
  ctx.fillStyle = "#354533";
  ctx.fillRect(0, 0, 220, 155);
  for (const p of terrainPatches()) {
    ctx.fillStyle = TERRAIN.types[p.kind].color;
    ctx.beginPath();
    ctx.ellipse(
      ((p.x + 160) / 320) * 220,
      ((p.z + 160) / 320) * 155,
      (p.radius / 320) * 220,
      (p.radius / 320) * 155,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.strokeStyle = "#bfcda533";
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 44, 0);
    ctx.lineTo(i * 44, 155);
    ctx.moveTo(0, i * 31);
    ctx.lineTo(220, i * 31);
    ctx.stroke();
  }
  for (const [x, z, r] of OBSTACLES) {
    ctx.fillStyle = "#858771";
    ctx.beginPath();
    ctx.ellipse(
      ((x + 160) / 320) * 220,
      ((z + 160) / 320) * 155,
      (r / 320) * 220,
      (r / 320) * 155,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  if (current)
    for (let i = 0; i < FORMATIONS; i++) {
      const b = UNIT_OFFSET + i * UNIT_STRIDE;
      if (current[b + 6] <= 0 || (i >= PER_SIDE && current[b + 23] === 0))
        continue;
      ctx.fillStyle = selected.has(i)
        ? "#e5f2b9"
        : i < PER_SIDE
          ? "#9fc7d1"
          : "#d18b70";
      ctx.fillRect(
        ((current[b] + 160) / 320) * 220 - 3,
        ((current[b + 1] + 160) / 320) * 155 - 2,
        6,
        4,
      );
    }
  if (current)
    for (let id = PER_SIDE; id < FORMATIONS; id++) {
      const b = UNIT_OFFSET + id * UNIT_STRIDE;
      if (
        current[b + 23] === 0 &&
        current[b + 27] >= 0 &&
        current[b + 27] < 60
      ) {
        ctx.strokeStyle = "#d18b7088";
        ctx.setLineDash([2, 2]);
        ctx.strokeRect(
          ((current[b + 25] + 160) / 320) * 220 - 4,
          ((current[b + 26] + 160) / 320) * 155 - 4,
          8,
          8,
        );
        ctx.setLineDash([]);
        ctx.fillStyle = "#edbd9b";
        ctx.fillText(
          "?",
          ((current[b + 25] + 160) / 320) * 220 - 3,
          ((current[b + 26] + 160) / 320) * 155 + 3,
        );
      }
    }
  const objective = FIELDS[activeMap].objective;
  if (current?.[META_OFFSET + 15] === 1) {
    ctx.strokeStyle = "#f2df9a";
    ctx.beginPath();
    ctx.ellipse(
      ((objective[0] + 160) / 320) * 220,
      ((objective[1] + 160) / 320) * 155,
      (25 / 320) * 220,
      (25 / 320) * 155,
      0,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
  }
  ctx.strokeStyle = "#edf4db88";
  ctx.strokeRect(
    ((controls.target.x + 160) / 320) * 220 - 22,
    ((controls.target.z + 160) / 320) * 155 - 15,
    44,
    30,
  );
}
function updateBattleUI() {
  if (!current) return;
  const weather = Array.from(current.slice(WEATHER_OFFSET, WEATHER_OFFSET + 5));
  if (
    pendingWeather?.every((value, i) => value === weather[i]) ||
    current[META_OFFSET] === 2
  )
    pendingWeather = null;
  for (const [i, name] of [
    "rain",
    "wind",
    "fog",
    "snow",
    "direction",
  ].entries()) {
    $<HTMLSelectElement>("weather-" + name).value = String(
      (pendingWeather ?? weather)[i],
    );
    $<HTMLSelectElement>("weather-" + name).disabled =
      current[META_OFFSET] === 2;
  }
  const gunReload =
    (1 + weatherRules.rain_reload[weather[0]]) *
    weatherRules.snow_reload[weather[3]];
  const chargeFactor =
    weatherRules.rain_charge[weather[0]] * weatherRules.snow_charge[weather[3]];
  $("weather-effects").textContent = weather.slice(0, 4).some(Boolean)
    ? `Targeting sight: ${sight(weather)} units. Movement: infantry ${Math.round(moveFactor(weather, "infantry") * 100)}%, cavalry ${Math.round(moveFactor(weather, "cavalry") * 100)}%, siege ${Math.round(moveFactor(weather, "siege") * 100)}%. Snow stamina cost ×${weatherRules.snow_drain[weather[3]].toFixed(2)}.${weather[0] ? " Wet farmland adds 10% for light, 20% for medium and 40% for heavy troops." : ""} Rest recovery ${Math.round(weatherRules.snow_rest[weather[3]] * 100)}%. Charge bonus ${Math.round(chargeFactor * 100)}%. Matchlock reload ×${gunReload.toFixed(2)}. Wind ${levels[weather[1]].toLowerCase()}, toward ${["north", "east", "south", "west"][weather[4]]}. Arrows drift more than shells. Melee hit chance −${Math.round((weatherRules.rain_melee[weather[0]] + weatherRules.snow_melee[weather[3]]) * 100)} points.`
    : "Clear weather. No weather penalties.";
  const phase = current[META_OFFSET],
    blue = current[META_OFFSET + 3],
    red = current[META_OFFSET + 4];
  $("phase-label").textContent =
    phase === 0
      ? "DEPLOYMENT"
      : phase === 1
        ? "BATTLE IN PROGRESS"
        : "BATTLE COMPLETE";
  $("blue-strength").textContent = String(blue);
  $("red-strength").textContent = String(red);
  $("alive-total").textContent = (blue + red).toLocaleString();
  $<HTMLButtonElement>("start").disabled = phase !== 0;
  $<HTMLButtonElement>("auto-battle").disabled = phase === 2;
  primaryChoice.disabled = secondaryChoice.disabled = phase !== 0;
  $<HTMLButtonElement>("apply-type").disabled = phase !== 0;
  $<HTMLSelectElement>("unit-type").disabled = phase !== 0;
  $<HTMLInputElement>("unit-count").disabled = phase !== 0;
  $("projectile-count").textContent =
    `${current[META_OFFSET + 2]} projectiles in flight · ${current[META_OFFSET + 5]} impacts`;
  document.querySelectorAll<HTMLButtonElement>(".unit").forEach((card) => {
    const id = Number(card.dataset.unit),
      b = UNIT_OFFSET + id * UNIT_STRIDE,
      type = UNIT_TYPES[current![b + 5]],
      alive = current![b + 6],
      morale = current![b + 7],
      state = current![b + 10];
    card.querySelector(".icon")!.textContent = type.icon;
    card.querySelector(".name")!.textContent = type.short;
    card.querySelector(".count")!.textContent = `${alive} / ${type.count}`;
    card.querySelector(".unit-state")!.textContent =
      alive === 0
        ? "Destroyed"
        : resolveBands[id] >= 2
          ? resolveLabels[resolveBands[id]]
          : state === 1
            ? current![b + 16]
              ? "Running"
              : "Walking"
            : (STATES[state] ?? "Ready");
    (card.querySelector(".bar") as HTMLElement).style.width =
      `${Math.max(0, morale)}%`;
    card.classList.toggle("routed", state === 6 || state === 7);
    card.disabled = alive === 0 || state === 7;
    card.title = `${type.name}. ${type.role}`;
  });
  const archers = [...selected].filter(
    (id) => UNIT_TYPES[current![UNIT_OFFSET + id * UNIT_STRIDE + 5]].sidearm,
  );
  const mounted = [...selected].filter(
    (id) =>
      UNIT_TYPES[current![UNIT_OFFSET + id * UNIT_STRIDE + 5]].category ===
      "cavalry",
  );
  const mountButton = $<HTMLButtonElement>("mount-view");
  mountButton.hidden = !mounted.length;
  const carts = mounted.every((id) => closeView.carts.has(id));
  mountButton.textContent = carts ? "Show riders" : "Chariots (visual)";
  mountButton.onclick = () => {
    for (const id of mounted)
      if (carts) closeView.carts.delete(id);
      else closeView.carts.add(id);
  };
  const ranged = archers.some((id) => !meleeModes[id]);
  const arm = $<HTMLButtonElement>("sidearm");
  const points = [...selected].filter(bayonetEquipped);
  arm.hidden = !archers.length && !points.length;
  arm.disabled = phase === 2;
  arm.textContent =
    points.length && !archers.length
      ? points.every((id) => meleeModes[id])
        ? "Resume fire"
        : "Bayonets only"
      : ranged
        ? "Draw sidearm"
        : "Use ranged weapon";
  const density = $<HTMLSelectElement>("density");
  const guns =
    selected.size &&
    [...selected].every(
      (id) =>
        UNIT_TYPES[current![UNIT_OFFSET + id * UNIT_STRIDE + 5]].base_kind ===
        3,
    );
  density.options[2].textContent = guns ? "Square" : "Close";
  density.options[2].disabled = ranged;
  density.title = guns
    ? "With fixed bayonets the outer rank braces while free soldiers reload and fire."
    : ranged
      ? "Draw sidearms before closing ranks."
      : "Close ranks can only walk.";
  for (const [mode, value] of [
    ["walk", 0],
    ["run", 1],
  ] as const) {
    const active =
      selected.size > 0 &&
      [...selected].every(
        (id) => current![UNIT_OFFSET + id * UNIT_STRIDE + 16] === value,
      );
    $(mode).setAttribute("aria-pressed", String(active));
    $<HTMLButtonElement>(mode).disabled =
      selected.size === 0 ||
      phase === 2 ||
      (mode === "run" &&
        [...selected].some(
          (id) => current![UNIT_OFFSET + id * UNIT_STRIDE + 17] === 2,
        ));
  }
  const first = selected.values().next().value;
  if (first !== undefined) {
    const b = UNIT_OFFSET + first * UNIT_STRIDE,
      baseType = UNIT_TYPES[current[b + 5]],
      gear = equipment(defenseKeys, first),
      load = burden(defenseKeys, first),
      shieldSize = shieldSizes[first] ?? defaultShield(current[b + 5]),
      type = {
        ...baseType,
        ...(meleeModes[first]
          ? {
              weapon: baseType.sidearm ?? "spear",
              shield_break:
                baseType.sidearm === "axe" ? 0.15 : baseType.shield_break,
              range: 0,
              reach:
                baseType.sidearm === "axe"
                  ? 1.9
                  : baseType.sidearm === "dagger"
                    ? 1.45
                    : 1.8,
            }
          : {}),
        armor: baseType.armor + SHIELDS[shieldSize].armor,
        speed:
          baseType.speed *
          (gear[3] ? 1 : SHIELDS[shieldSize].speed) *
          (1 - 0.012 * load),
        stamina: baseType.stamina / (1 + 0.023 * load),
        shield: SHIELDS[shieldSize].block,
      };
    const main = byKey.get(weaponKeys[2 * first]),
      backup = byKey.get(weaponKeys[2 * first + 1]);
    const weapon = meleeModes[first] ? backup : main;
    const rating = weapon?.stats;
    if (rating) {
      if (rating.range) {
        type.range = rating.range;
        type.penetration = rating.penetration;
      } else {
        type.reach = rating.reach!;
        type.attack += rating.handling!;
        type.melee_penetration = rating.penetration;
        type.shield_break = rating.shieldBreak!;
      }
    }
    $("unit-info").textContent =
      `${type.name} · ${current[b + 6]} troops · ${resolveLabels[resolveBands[first]]} · Morale ${Math.round(current[b + 7])} · Fatigue ${Math.round(current[b + 8])}${type.range ? ` · Ammo ${current[b + 9]} · Reload ${current[b + 12].toFixed(1)}s · Range ${Math.min(type.range, sight(weather))}` : ""}${current[b + 15] ? " · Firing lane blocked" : ""}`;
    $("unit-info").textContent +=
      ` · ${type.hiding.replaceAll("_", " ")} · ${TERRAIN.types[current[b + 21]]?.name ?? "Open ground"} · ${["Exposed", "Cannot hide", "Revealed by running", "Revealed by movement", "Insufficient cover", "Revealed by combat", "Hidden", "Detected nearby"][current[b + 24]]}`;
    if (conditions[first])
      $("unit-info").textContent +=
        " · " +
        [
          "",
          "Within rally range",
          "Exhausted",
          "Outside rally range",
          "Enemy too close to rally",
          "Leader unavailable",
        ][conditions[first]];
    const stats = [
      [
        "Speed",
        `${(type.speed * current[b + 31] * moveFactor(weather, type.category) * (current[b + 16] ? 1 : 0.55) * (current[b + 17] === 2 ? 0.8 : 1)).toFixed(1)} units/s`,
      ],
      ["Charge bonus", (type.charge * chargeFactor).toFixed(1)],
      [
        "Stamina",
        `${Math.round(type.stamina * (1 - current[b + 8] / 100))} / ${type.stamina}`,
      ],
      ["Attack skill", String(type.attack)],
      ["Defense skill", String(type.defense)],
      [
        "Armor",
        gear[0]?.material ??
          String(
            baseType.armor +
              (gear.some(Boolean) ? 0 : SHIELDS[shieldSize].armor),
          ),
      ],
    ];
    $("unit-stats").innerHTML = stats
      .map(
        ([label, value]) =>
          `<div><span>${label}</span><strong>${value}</strong></div>`,
      )
      .join("");
    $<HTMLSelectElement>("density").value = String(current[b + 17]);
    const ready = current[b + 20] > 0;
    const status = contactStatus[first] ?? 0;
    const pressure = status >>> 8;
    const posture =
      status & 1
        ? "Braced against frontal attacks"
        : status & 2
          ? "Charging"
          : "";
    const reason =
      current[b + 10] === 6
        ? "Routing"
        : current[b + 17] !== 2
          ? "Select Close for formation benefits"
          : current[b + 4]
            ? "Stop moving to form up"
            : current[b + 19] >= 0.25
              ? "Recovering from charge impact"
              : !ready
                ? "Closing gaps or turning"
                : "Formation ready";
    $("formation-info").textContent =
      `${["Loose", "Standard", "Close"][current[b + 17]]} · ${Math.min(current[b + 3], current[b + 6])} abreast · Cohesion ${Math.round(current[b + 18] * 100)}% · ${posture || reason}${pressure ? " · Guard under pressure for " + pressure + " troops" : ""}${ready && shieldSize >= 2 ? " · Shield wall improves frontal cover" : ""}${ready && type.weapon === "pike" ? " · Pike line: three ranks can attack" : ""}`;
    if (status & 4) $("formation-info").textContent += " · Ambush ready";
    const target = current[b + 11];
    const bonuses = type.matchup_bonuses as Record<
      string,
      { attack: number; damage: number }
    >;
    const targetType =
      target >= 0
        ? UNIT_TYPES[current[UNIT_OFFSET + target * UNIT_STRIDE + 5]]
        : undefined;
    const applicable = targetType
      ? Object.entries(bonuses).filter(
          ([key]) =>
            key === targetType.category ||
            (key === "shielded" &&
              (shieldSizes[target] ??
                defaultShield(
                  current![UNIT_OFFSET + target * UNIT_STRIDE + 5],
                )) > 0) ||
            (key === "pike" && targetType.weapon === "pike"),
        )
      : [];
    $("equipment-info").textContent =
      `${weapon?.name ?? type.weapon}${rating ? " · " + rating.damage + " base damage / " + rating.cycle + "s" : ""}${baseType.sidearm ? " · " + (meleeModes[first] ? (main?.name ?? baseType.weapon) + " stowed" : (backup?.name ?? baseType.sidearm) + " sidearm") : ""} · ${[...gear.map((r) => r?.name), gear[3] ? null : SHIELDS[shieldSize].name + " shield"].filter(Boolean).join(" · ")} · Reach ${type.reach}${type.min_reach ? ` (sidearm below ${type.min_reach})` : ""} · Melee armor penetration ${Math.round(type.melee_penetration * 100)}%${type.weapon === "bow" || type.weapon === "crossbow" ? ` · Ranged armor penetration ${Math.round(type.penetration * 100)}% at 0–40 yards → ${type.weapon === "bow" ? 5 : 10}% at ${type.range} yards` : ""} · Shield penetration ${Math.round(type.shield_break * 100)}% · ${
        Object.entries(bonuses)
          .map(
            ([key, v]) =>
              `vs ${key}: +${v.attack} attack / +${v.damage} damage`,
          )
          .join("; ") || "No matchup bonus"
      }${targetType ? ` · Target: ${targetType.name}; ${applicable.length ? "matchup bonus applies (pikes use no bonus with sidearms)" : "no matchup bonus applies"}` : " · No attack target"}`;
    $("fire-toggle").textContent = current[b + 14]
      ? "Fire at will: on"
      : "Fire at will: off";
  } else {
    $("unit-info").textContent = "Select a formation to inspect its stats.";
    $("unit-stats").replaceChildren();
    $("formation-info").textContent = "";
    $("equipment-info").textContent = "";
  }
  $<HTMLSelectElement>("density").disabled = !selected.size || phase === 2;
  const rally = current[META_OFFSET + 6];
  const ready = conditions.subarray(0, PER_SIDE).filter((v) => v === 1).length;
  $("rally").textContent =
    rally > 0
      ? `Rally ${Math.ceil(rally)}s`
      : ready
        ? "Rally · " + ready
        : "Rally";
  $("rally").title = ready
    ? "Rally eligible troops near your command banner"
    : "No eligible troops in range";
  $<HTMLButtonElement>("rally").disabled = phase !== 1 || rally > 0 || !ready;
  if (phase === 2) {
    $("result").classList.remove("hidden");
    $("result-title").textContent =
      current[META_OFFSET + 1] === 0
        ? "Victory"
        : current[META_OFFSET + 1] === 1
          ? "Defeat"
          : "Draw";
    $("result-detail").textContent =
      `${blue} allied survivors. ${red} enemy survivors. The losing army has been destroyed or routed.`;
    if (speed) setSpeed(0);
    autoBattle = false;
  } else {
    $("result").classList.add("hidden");
  }
  updateTacticalUI(current, [...selected], shieldSizes);
}

let lastFrame = performance.now(),
  frames = 0,
  report = lastFrame;
const frameSamples: number[] = [];
let ready = false;
const hitAt = new Float32Array(SOLDIERS).fill(-1000);
const renderState = new Float32Array(SNAPSHOT_FLOATS);
const soldierMovement = new Float32Array(SOLDIERS);
let emptyRenderFrames = 0;
let drawnFrames = 0;
let renderStarted = 0;
async function init() {
  await renderer.init();
  await renderer.compileAsync(scene, camera);
  $("backend").textContent = (
    renderer.backend as unknown as { isWebGPUBackend?: boolean }
  ).isWebGPUBackend
    ? "WEBGPU"
    : "WEBGL 2";
  renderStarted = performance.now();
  renderer.setAnimationLoop(() => {
    const now = performance.now(),
      rawFrameMs = now - lastFrame,
      dt = Math.min(rawFrameMs / 1000, 0.1);
    lastFrame = now;
    frameSamples.push(rawFrameMs);
    if (frameSamples.length > 180) frameSamples.shift();
    frames++;
    const pan = new THREE.Vector3(
      (keys.has("KeyD") ? 1 : 0) - (keys.has("KeyA") ? 1 : 0),
      0,
      (keys.has("KeyS") ? 1 : 0) - (keys.has("KeyW") ? 1 : 0),
    ).multiplyScalar(dt * 80);
    camera.position.add(pan);
    controls.target.add(pan);
    controls.update();
    if (current && previous) {
      const alpha = speed ? Math.min((now - received) / (1000 / 30), 1) : 1;
      interpolatePose(previous, current, renderState, soldierMovement, alpha);
      renderState[META_OFFSET + 7] =
        previous[META_OFFSET + 7] +
        (current[META_OFFSET + 7] - previous[META_OFFSET + 7]) * alpha;
      const inspecting =
        camera.position.distanceToSquared(controls.target) < 18 ** 2;
      if (inspecting !== document.body.classList.contains("inspecting")) {
        document.body.classList.toggle("inspecting", inspecting);
        camera.setViewOffset(
          innerWidth,
          innerHeight,
          0,
          innerHeight * (inspecting ? 0.03 : 0.17),
          innerWidth,
          innerHeight,
        );
        // Keep terrain and distant cover visible. Hide only foreground foliage.
        trees.visible = trunks.visible = !inspecting;
      }
      for (const patch of coverRoot.children) {
        const bounds = patch.userData.cover;
        if (bounds)
          patch.visible =
            !inspecting ||
            Math.hypot(
              bounds.x - controls.target.x,
              bounds.z - controls.target.z,
            ) >
              bounds.radius + 6;
      }
      closeView.update(
        camera,
        renderState,
        height,
        soldierMovement,
        features?.reduced ?? false,
        features?.quality === "low",
        weaponKeys,
        meleeModes,
        shieldSizes,
        hitAt,
        contactStatus,
      );
      let bodyCount = 0,
        shieldCount = 0;
      const showHeads =
        features?.quality !== "low" ||
        camera.position.distanceTo(controls.target) < 260;
      for (let i = 0; i < SOLDIERS; i++) {
        const b = i * SOLDIER_STRIDE,
          x = renderState[b],
          z = renderState[b + 1],
          y = closeView.elevation[i],
          angle = renderState[b + 2];
        const kind = current[b + 5],
          alive = current[b + 4] > 0;
        if (
          closeView.mask[i] ||
          !alive ||
          (i >= CAPACITY_SOLDIERS / 2 &&
            current[
              UNIT_OFFSET + Math.floor(i / PER_UNIT) * UNIT_STRIDE + 23
            ] === 0)
        ) {
          continue;
        }
        dummy.scale.set(1, 1, 1);
        const mounted = UNIT_TYPES[kind].base_kind === 1 ? 1.45 : 0;
        const bob = 0.038 * Math.abs(closeView.stride[i]);
        const reaction = features?.reduced
          ? 0
          : Math.sin(
              Math.PI *
                Math.min(
                  1,
                  Math.max(0, (renderState[META_OFFSET + 7] - hitAt[i]) / 8),
                ),
            ) * 0.25;
        dummy.rotation.set(-reaction, angle, 0, "YXZ");
        dummy.position.set(x, y + 0.88 + bob + mounted, z);
        dummy.updateMatrix();
        const color = teams[+(i >= CAPACITY_SOLDIERS / 2)];
        bodies.setMatrixAt(bodyCount, dummy.matrix);
        bodies.setColorAt(bodyCount, color);
        if (showHeads) {
          dummy.position.y = y + 1.8 + bob + mounted;
          dummy.updateMatrix();
          heads.setMatrixAt(bodyCount, dummy.matrix);
        }
        bodyCount++;
        const size =
          shieldSizes[Math.floor(i / PER_UNIT)] ?? defaultShield(kind);
        if (!size) continue;
        dummy.position.set(
          x - Math.sin(angle) * 0.43,
          y + 0.9 + bob + mounted,
          z - Math.cos(angle) * 0.43,
        );
        if (renderState[b + 6] < 0 && !features?.reduced)
          dummy.rotation.x -= 0.3;
        dummy.scale.setScalar([0, 0.6, 1, 1.4][size]);
        dummy.updateMatrix();
        shields.setMatrixAt(shieldCount, dummy.matrix);
        shields.setColorAt(shieldCount++, color);
      }
      publishInstances(bodies, bodyCount);
      publishInstances(heads, showHeads ? bodyCount : 0);
      publishInstances(shields, shieldCount);
      for (let i = 0; i < FORMATIONS; i++) {
        const b = UNIT_OFFSET + i * UNIT_STRIDE,
          x = current[b],
          z = current[b + 1],
          y = height(x, z);
        rings[i].position.set(x, y + 0.2, z);
        rings[i].visible = !inspecting && selected.has(i);
        banners[i].position.set(x, y + 9, z);
        banners[i].visible =
          current[b + 6] > 0 &&
          current[b + 10] !== 7 &&
          (i < PER_SIDE || current[b + 23] > 0);
        banners[i].material.opacity = current[b + 10] === 6 ? 0.4 : 1;
        const contrast = document.body.classList.contains("team-patterns");
        const distance = camera.position.distanceTo(banners[i].position);
        const size =
          THREE.MathUtils.clamp(distance / 65, 2.5, 8) *
          (selected.has(i) ? 1.15 : 1);
        banners[i].scale.set(size, size * (contrast ? 1.2 : 1.125), 1);
        rings[i].visible = selected.has(i) && banners[i].visible;
      }
      const visibility = sight(
        Array.from(current.slice(WEATHER_OFFSET, WEATHER_OFFSET + 5)),
      );
      battleLayer.update(
        renderState,
        height,
        selected,
        Array.from({ length: FORMATIONS }, (_, id) =>
          Math.min(
            byKey.get(weaponKeys[2 * id])?.stats.range ??
              UNIT_TYPES[current![UNIT_OFFSET + id * UNIT_STRIDE + 5]].range,
            visibility,
          ),
        ),
        soldierMovement,
        features?.reduced ?? false,
        meleeModes,
        closeView.mask,
        camera.position,
        closeView.arm,
        closeView.elevation,
      );
      animationLayer.update(
        renderState,
        height,
        features?.reduced ?? false,
        features?.quality !== "low" &&
          camera.position.distanceTo(controls.target) < 340,
        soldierMovement,
        closeView.mask,
        closeView.elevation,
        closeView.stride,
        closeView.arm,
      );
      updateMarkers();
      minimap();
    }
    if (current) {
      const rain = current[WEATHER_OFFSET] / 3,
        snow = current[WEATHER_OFFSET + 3] / 3;
      const cloud = Math.max(rain, snow, current[WEATHER_OFFSET + 2] / 3);
      sun.intensity = 2.55 - 1.82 * cloud;
      skyLight.intensity = 1.6 + 0.67 * cloud;
      edgeLight.intensity = 0.71 - 0.55 * cloud;
      meadow.roughness = 0.95 - 0.35 * rain;
      meadow.color.setRGB(
        0.91 + 0.72 * snow - 0.18 * rain,
        0.91 + 0.84 * snow - 0.2 * rain,
        0.82 + 1.6 * snow - 0.14 * rain,
      );
      blades.update(
        controls.target.x,
        controls.target.z,
        features?.quality === "low" || snow > 0.9
          ? Infinity
          : camera.position.distanceTo(controls.target),
      );
      weatherLayer.update(
        Array.from(current.slice(WEATHER_OFFSET, WEATHER_OFFSET + 5)),
        tick,
        features?.reduced ?? false,
      );
    }
    renderer.info.reset();
    renderer.render(scene, camera);
    if (current && previous && renderer.info.render.drawCalls > 0)
      drawnFrames++;
    else drawnFrames = 0;
    if (drawnFrames >= 3 && now - renderStarted > 1500 && !ready) {
      ready = true;
      $("loading").classList.add("hidden");
    }
    if (current && previous && renderer.info.render.drawCalls === 0)
      emptyRenderFrames++;
    else emptyRenderFrames = 0;
    if (emptyRenderFrames === 60) {
      renderer.setAnimationLoop(null);
      if (!ready && !new URLSearchParams(location.search).has("webgl")) {
        const fallback = new URL(location.href);
        fallback.searchParams.set("webgl", "");
        location.replace(fallback);
      } else {
        setSpeed(0);
        fail(
          "The battlefield could not be drawn. Reload the page or enable graphics acceleration.",
        );
      }
    }
    if (now - report > 500) {
      $("fps").textContent = String(
        Math.round((frames * 1000) / (now - report)),
      );
      $("sim").textContent = simMs.toFixed(2);
      const actualSpeed =
        Math.max(0, tick - performanceTick) / 30 / ((now - report) / 1000);
      $("speed-note").textContent =
        speed > 0 &&
        current?.[META_OFFSET] === 1 &&
        dropped > performanceDropped
          ? `Device limit: ${actualSpeed.toFixed(1)}× speed. Select 1× or 2×.`
          : "";
      performanceTick = tick;
      performanceDropped = dropped;
      $("memory").textContent =
        `${(memory / 1048576).toFixed(1)} MB WASM · 30 Hz · ${dropped} skipped ticks`;
      const sorted = [...frameSamples].sort((a, b) => a - b);
      $("frame-time").textContent =
        `${(sorted[Math.floor(sorted.length * 0.95)] ?? 0).toFixed(1)} ms frame p95 · ${renderer.info.render.drawCalls} draw calls`;
      $("clock").textContent = `${Math.floor(tick / 30 / 60)
        .toString()
        .padStart(2, "0")}:${Math.floor((tick / 30) % 60)
        .toString()
        .padStart(2, "0")}`;
      frames = 0;
      report = now;
    }
  });
}
features = wireGameUI({
  state: () => current,
  selection: () => [...selected],
  send,
  scene,
  height,
  select: (ids) => select(ids, false),
  quality: (value) =>
    renderer.setPixelRatio(
      Math.min(
        devicePixelRatio,
        value === "low" ? 0.75 : value === "medium" ? 1 : 1.5,
      ),
    ),
});
init().catch((e) => {
  if (!new URLSearchParams(location.search).has("webgl")) {
    const fallback = new URL(location.href);
    fallback.searchParams.set("webgl", "");
    location.replace(fallback);
  } else fail(`The renderer could not start: ${String(e)}`);
});
// Read-only diagnostics support browser tests and repeatable measurements.
Object.defineProperty(window, "battleDiagnostics", {
  value: () => ({
    ready,
    nearby: closeView.nearby,
    controlData,
    shieldSizes,
    replayFrame,
    replaying,
    tick,
    selected: [...selected],
    speed,
    simMs,
    memory,
    dropped,
    soldiers: SOLDIERS,
    units: current
      ? Array.from(current.slice(UNIT_OFFSET, PROJECTILE_OFFSET))
      : [],
    meta: current ? Array.from(current.slice(META_OFFSET)) : [],
    projectileData: current
      ? Array.from(
          current.slice(
            PROJECTILE_OFFSET,
            PROJECTILE_OFFSET + current[META_OFFSET + 2] * 8,
          ),
        )
      : [],
    unitScreens: current
      ? banners.map((b) => {
          const p = b.position.clone().project(camera);
          return {
            x: ((p.x + 1) / 2) * innerWidth,
            y: ((1 - p.y) / 2) * innerHeight,
          };
        })
      : [],
    backend: $("backend").textContent,
    frameSamples: [...frameSamples],
  }),
});

function refreshMap(map: number) {
  const previousMap = activeMap;
  setTerrainMap(map);
  coverRoot.traverse((node) => {
    if (node instanceof THREE.Mesh) {
      node.geometry.dispose();
      const materials = Array.isArray(node.material)
        ? node.material
        : [node.material];
      materials.forEach((m) => m.dispose());
    }
  });
  coverRoot.clear();
  activeMap = map;
  blades.invalidate();
  const matrix = new THREE.Matrix4();
  environment.traverse((node) => {
    if (node === terrain) return;
    if (node instanceof THREE.InstancedMesh) {
      for (let i = 0; i < node.count; i++) {
        node.getMatrixAt(i, matrix);
        const x = matrix.elements[12],
          z = matrix.elements[14];
        matrix.elements[13] += height(x, z) - heightOn(previousMap, x, z);
        node.setMatrixAt(i, matrix);
      }
      node.instanceMatrix.needsUpdate = true;
      node.computeBoundingSphere();
    } else if (node instanceof THREE.Mesh)
      node.position.y +=
        height(node.position.x, node.position.z) -
        heightOn(previousMap, node.position.x, node.position.z);
  });
  for (let i = 0; i < pos.count; i++)
    pos.setY(i, height(pos.getX(i), pos.getZ(i)));
  pos.needsUpdate = true;
  terrainGeometry.computeVertexNormals();
  const color = terrainGeometry.getAttribute("color");
  for (let i = 0; i < pos.count; i++) {
    const t = terrainAt(pos.getX(i), pos.getZ(i));
    const x = pos.getX(i),
      z = pos.getZ(i);
    const c = new THREE.Color().setHSL(
      0.205 + Math.sin(x * 0.037) * 0.012,
      0.19,
      0.24 + pos.getY(i) * 0.018 + Math.sin(x * 0.19 + z * 0.16) * 0.012,
    );
    if (t) c.set(t.color);
    color.setXYZ(i, c.r, c.g, c.b);
  }
  color.needsUpdate = true;
  addCover(coverRoot, height);
  terrainGeometry.computeBoundingSphere();
  const boundaryPosition = boundary.attributes.position;
  for (let i = 0; i < boundaryPosition.count; i++)
    boundaryPosition.setY(
      i,
      height(boundaryPosition.getX(i), boundaryPosition.getZ(i)) + 0.2,
    );
  boundaryPosition.needsUpdate = true;
}

const memoryMarkers = Array.from({ length: PER_SIDE }, (_, i) => {
  const marker = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: bannerTexture(`? ${names[i]}`, true),
      transparent: true,
      opacity: 0.45,
      depthTest: false,
    }),
  );
  marker.scale.set(8, 9, 1);
  marker.visible = false;
  scene.add(marker);
  return marker;
});
const objectiveLine = new THREE.Line(
  new THREE.BufferGeometry(),
  new THREE.LineBasicMaterial({ color: "#f2df9a", depthTest: false }),
);
scene.add(objectiveLine);
let markerMap = -1;
function updateMarkers() {
  if (!current) return;
  for (let i = 0; i < PER_SIDE; i++) {
    const b = UNIT_OFFSET + (i + PER_SIDE) * UNIT_STRIDE,
      m = memoryMarkers[i];
    m.visible =
      current[b + 23] === 0 && current[b + 27] >= 0 && current[b + 27] < 60;
    if (m.visible) {
      m.position.set(
        current[b + 25],
        height(current[b + 25], current[b + 26]) + 9,
        current[b + 26],
      );
      m.material.opacity = 0.5 * (1 - current[b + 27] / 60);
    }
  }
  objectiveLine.visible = current[META_OFFSET + 15] === 1;
  if (objectiveLine.visible && markerMap !== activeMap) {
    markerMap = activeMap;
    const [x, z] = FIELDS[activeMap].objective;
    objectiveLine.geometry.setFromPoints(
      Array.from({ length: 65 }, (_, i) => {
        const a = (i / 64) * Math.PI * 2,
          px = x + Math.cos(a) * 25,
          pz = z + Math.sin(a) * 25;
        return new THREE.Vector3(px, height(px, pz) + 0.4, pz);
      }),
    );
  }
}

document.getElementById("battle-capacity")!.addEventListener("change", (e) => {
  const url = new URL(location.href);
  url.searchParams.set("size", (e.target as HTMLSelectElement).value);
  location.href = url.href;
});

document.documentElement.style.setProperty(
  "--formation-count",
  String(PER_SIDE),
);
