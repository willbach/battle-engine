import { siegeView } from "./siege3d.js";
import { scene, deploy } from "./siege-scene.js";
import equipment from "./siege.json" with { type: "json" };
import profiles from "./fortifications.json" with { type: "json" };
const $ = (id) => document.getElementById(id);
const canvas = document.querySelector("canvas"),
  ctx = canvas.getContext("2d");
for (const [id, e] of Object.entries(equipment.engines))
  $("weapon").add(new Option(e.name, id));
for (const id of Object.keys(equipment.materials))
  $("material").add(new Option(id[0].toUpperCase() + id.slice(1), id));
$("weapon").value = "bombard";
const view = siegeView(canvas);
let tick = 0;
const module = WebAssembly.compileStreaming(fetch("./battle-32000.wasm"));
let w,
  weapon,
  target,
  paused = false,
  advance = false,
  last = 0,
  credit = 0,
  generation = 0,
  previous = 0,
  flash = 0;
function enable(on) {
  for (const id of ["gate", "advance", "fire"]) $(id).disabled = !on;
}
async function reset() {
  if (!$("config").reportValidity()) return;
  const token = ++generation;
  w = null;
  enable(false);
  weapon = $("weapon").value;
  target = {
    kind: $("kind").value,
    material: $("material").value,
    height: +$("height").value,
    thickness: +$("width").value,
  };
  if ($("strength").value) target.strength = +$("strength").value;
  const data = scene(weapon, target);
  const world = await deploy(await module, data);
  if (token !== generation) return;
  w = world;
  tick = 0;
  view.reset(data, 0, weapon);
  advance = false;
  flash = 0;
  credit = 0;
  previous = w.fort_state(0, 0);
  $("health").max = previous;
  enable(true);
  draw();
}
$("config").onsubmit = (e) => {
  e.preventDefault();
  reset();
};
$("config").onchange = (e) => {
  if (e.target.id === "kind") {
    const p = profiles[e.target.value];
    $("material").value = p.material;
    $("height").value = p.height;
    $("width").value = p.width;
  }
  reset();
};
$("pause").onclick = () => {
  paused = !paused;
  $("pause").textContent = paused ? "Resume" : "Pause";
};
$("fire").onclick = () => {
  if (w.siege_state(160, 4)) w.siege_order(160, 0xffffffff);
  else w.siege_order(160, 0);
  draw();
};
$("gate").onclick = () => {
  w.gate(0, 0, !w.fort_state(0, 2));
  draw();
};
$("advance").onclick = () => {
  if (weapon === "ram") w.command(160, 19, -9, 0, 5);
  w.command(161, 0, 22, 0, 5);
  advance = true;
  draw();
};
function draw() {
  const hp = w.fort_state(0, 0),
    open = w.fort_state(0, 2),
    f = (i) => w.siege_state(160, i);
  const firing = f(4),
    ram = weapon === "ram";
  if (hp < previous) flash = performance.now() + 400;
  previous = hp;
  $("health").value = hp;
  $("hp").value = hp + " / " + $("health").max;
  $("gate").disabled = target.kind !== "gate" || !hp;
  $("gate").textContent = open ? "Close gate" : "Open gate";
  $("advance").disabled = advance || !!(hp && !open);
  $("fire").disabled = !!(
    open ||
    !hp ||
    (!ram && !f(0)) ||
    advance ||
    (ram && target.material === "earth")
  );
  $("fire").textContent = firing
    ? "Cease attack"
    : ram
      ? "Start ramming"
      : "Start bombardment";
  const p = w.snapshot(),
    a = new Float32Array(w.memory.buffer, p, 268800 + 8192);
  const crossed = a[256000 + 161 * 40 + 1] > 3;
  $("status").textContent = advance
    ? crossed
      ? "Infantry entered the court."
      : "Infantry advancing…"
    : !hp
      ? "Breach open. Send in the infantry."
      : open
        ? "Gate open."
        : ram && target.material === "earth"
          ? "A ram cannot damage earth."
          : (ram ? "Ram crew" : f(0) + " rounds") +
            " · " +
            (firing
              ? f(2)
                ? "Shot in flight"
                : (f(1) / 30).toFixed(1) + " s to next strike"
              : "Ready");
  if (view.render(w, a, tick)) return;
  const W = canvas.clientWidth,
    H = canvas.clientHeight;
  const d = Math.min(2, devicePixelRatio);
  if (
    canvas.width !== Math.round(W * d) ||
    canvas.height !== Math.round(H * d)
  ) {
    canvas.width = Math.round(W * d);
    canvas.height = Math.round(H * d);
  }
  ctx.setTransform(d, 0, 0, d, 0, 0);
  const s = H / 127,
    X = (x) => W / 2 + x * s,
    Y = (z) => (48 - z) * s;
  function rect(x, y, l, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, l, h);
  }
  function text(t, x, y, c = "#ede8d3") {
    ctx.font = "bold 11px monospace";
    ctx.fillStyle = c;
    ctx.fillText(t, x, y);
  }
  rect(0, 0, W, H, "#46523d");
  rect(0, 0, W, Y(0), "#596050");
  for (let i = 0; i < 1900; i++)
    rect((i * 179.34) % W, (i * i * 1.52) % H, 2 + (i % 4), 1, "#e8e4a616");
  rect(X(-6), 0, 12 * s, H, "#c0ab7c55");
  for (let i = -70; i <= 40; i += 10) {
    rect(15, Y(i), W - 30, 1, "#dfdfc317");
    text(Math.abs(i) + " m", 16, Y(i) - 5, "#dbddc7ae");
  }
  text("DEFENDERS", W - 91, 22, "#bcdbed");
  text("ATTACKERS", W - 91, H - 19, "#ffe3a3");
  function wall(x1, x2, h, b, color) {
    const bottom = Y(0) + (b * s) / 2,
      top = bottom - h * s * 0.56;
    rect(x1, top - 5, x2 - x1, bottom - top + 9, "#15191288");
    rect(x1, top, x2 - x1, bottom - top, color);
    rect(x1, top - b * s, x2 - x1, b * s, "#c3b9a0");
    for (let x = x1; x < x2; x += s * 1.5) {
      rect(x, top - b * s, 1, b * s + bottom - top, "#141b1855");
      rect(x, top - b * s - 2, s * 0.8, 4, "#e7dabe");
    }
  }
  wall(0, X(-7), 6, 2, "#756e5e");
  wall(X(7), W, 6, 2, "#756e5e");
  if (hp && !open) {
    wall(
      X(-7),
      X(7),
      target.height,
      target.thickness,
      {
        timber: "#895331",
        earth: "#806442",
        stone: "#888579",
        brick: "#a4563f",
        iron: "#4b5357",
        plaster: "#b6a281",
      }[target.material],
    );
    if (target.kind === "gate") {
      rect(
        X(0),
        Y(0) - target.height * s * 0.56,
        2,
        target.height * s * 0.56,
        "#261d16",
      );
      rect(X(-7), Y(0) - 4, s * 14, 3, "#342e24");
    }
  } else if (!hp)
    for (let i = 0; i < 45; i++)
      rect(
        X(-7 + ((i * 19) % 14)),
        Y(Math.sin(i) * 2),
        3 + (i % 5),
        5,
        "#a9a08c",
      );
  for (const id of [0, 160, 161]) {
    for (let j = id * 800; j < (id + 1) * 800; j += 8)
      if (a[j + 4] > 0) {
        const x = X(a[j]),
          y = Y(a[j + 1]);
        rect(x - 3, y - 2, 6, 7, "#232721");
        rect(x - 2, y - 3, 4, 5, id ? "#f6c26c" : "#97cde3");
      }
  }
  const z = a[256000 + 160 * 40 + 1],
    x = X(a[256000 + 160 * 40]);
  const engine = equipment.engines[weapon];
  const rest = 1 - f(1) / (engine.reload * 30);
  ctx.save();
  ctx.translate(x, Y(z));
  const beam = (x, y, w, h) => {
    rect(x - 1, y - 1, w + 2, h + 2, "#31251d");
    rect(x, y, w, h, "#ab7143");
    rect(x, y, 1, h, "#dfb372");
  };
  const circle = (x, y, r, c) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
  };
  for (const side of [-1, 1]) {
    beam(side * 8 - 2, -10, 4, 22);
    rect(side * 11 - 2, -6, 4, 12, "#342c23");
  }
  beam(-10, -6, 20, 3);
  beam(-10, 5, 20, 3);
  if (ram) {
    const shift = f(1) ? Math.min(1, rest * 6) * 6 : 6;
    beam(-3, -21 + shift, 6, 30);
    rect(-4, -21 + shift, 8, 6, "#37383b");
    for (let i = -9; i <= 9; i += 3)
      rect(i, -9, 3, 20, i < 0 ? "#bc8956" : "#845634");
    rect(-1, -10, 2, 22, "#e2b47c");
  } else if (weapon === "ballista") {
    beam(-2, -16, 4, 30);
    ctx.strokeStyle = "#ffe5b6";
    ctx.beginPath();
    ctx.moveTo(-17, -3);
    ctx.lineTo(0, rest * 13 - 3);
    ctx.lineTo(17, -3);
    ctx.stroke();
    ctx.strokeStyle = "#572f17";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-17, -3);
    ctx.quadraticCurveTo(0, -17, 17, -3);
    ctx.stroke();
  } else if (["onager", "firepot", "traction", "trebuchet"].includes(weapon)) {
    const arm = weapon === "trebuchet" ? 26 : 18;
    const tip = (rest * 2 - 1) * arm;
    beam(-2, Math.min(-tip * 0.35, tip), 4, Math.abs(tip) * 1.35 + 2);
    if (weapon === "trebuchet") rect(-5, -tip * 0.35 - 4, 10, 8, "#514536");
    circle(0, tip, 4, "#252823");
  } else {
    const r = weapon === "cannon" ? 3 : 6;
    const y = weapon === "mortar" ? -5 : -17 + Math.max(0, 1 - rest * 14) * 5;
    rect(-r, y, r * 2, 8 - y, "#272824");
    rect(-r + 1, y, 2, 7 - y, "#777567");
    for (const dy of [y, 1, 6]) rect(-r - 1, dy, 2 * r + 2, 2, "#958259");
    if (weapon === "mortar") circle(0, -3, 5, "#151714");
  }
  ctx.restore();
  text(engine.name, Math.min(W - 150, x + 30), Y(z) + 4);
  if (f(2)) {
    const t = 1 - f(2) / f(3),
      y = Y(z * (1 - t));
    const lift = 4 * engine.arc * Math.abs(z) * s * t * (1 - t);
    circle(x, y, 4, "#24232166");
    circle(x, y - lift * 0.58, 4 + lift * 0.02, "#292721");
    circle(x - 1, y - lift * 0.58 - 1, 2, "#ffdda2");
  }
  if (w.fort_state(0, 3))
    for (let i = 0; i < 35; i++)
      rect(
        X(-7 + ((i * 3.23) % 14)),
        Y(0) - (i % 10),
        4,
        -Math.abs(Math.sin(i + performance.now() / 230)) * 20,
        "#ff9844aa",
      );
  if (flash > performance.now())
    for (let i = 0; i < 24; i++)
      rect(
        X(Math.sin(i) * i * 0.25),
        Y(Math.cos(i) * i * 0.22),
        5,
        5,
        "#f8e0b0bb",
      );
}
function frame(t) {
  const before = tick;
  if (w && !paused) {
    credit += Math.min(100, t - last) * 0.03 * +$("speed").value;
    const start = performance.now();
    while (credit >= 1 && performance.now() - start < 13) {
      w.step();
      tick++;
      credit--;
    }
    credit = Math.min(12, credit);
  }
  if (w && (before !== tick || view.needsDraw())) draw();
  last = t;
  requestAnimationFrame(frame);
}
await reset();
requestAnimationFrame(frame);
