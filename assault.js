import { siegeView } from "./siege3d.js";
import { assaultScene, gateScene, ringsScene, deploy } from "./siege-scene.js";
const $ = (id) => document.getElementById(id);
const canvas = document.querySelector("canvas"),
  c = canvas.getContext("2d");
const view = siegeView(canvas);
const binary = WebAssembly.compileStreaming(fetch("./battle-32000.wasm"));
let geometry;
let w,
  mode,
  h,
  guard,
  paused = false,
  launched = false,
  resumed = false,
  token = 0,
  credit = 0,
  last = 0,
  tick = 0;
const say = (s) => {
  if ($("message").textContent === s) return;
  $("message").textContent = s;
};
const state = (id, k) => w.wall_state(id, k);
async function reset() {
  const generation = ++token;
  w = null;
  launched = false;
  resumed = false;
  tick = 0;
  for (const id of ["launch", "respond", "walk", "down"]) $(id).disabled = true;
  mode = +$("method").value;
  guard = $("defense").value === "1";
  $("height").disabled = mode >= 11;
  $("defense").disabled = mode >= 11;
  h = mode === 11 ? 5 : +$("height").value;
  const data =
    mode === 12
      ? ringsScene()
      : mode === 11
        ? gateScene()
        : assaultScene({
            height: h,
            ...(mode === 7
              ? { kind: "palisade", material: "timber", thickness: 0.8 }
              : {}),
            ...(mode === 10 ? { strength: 320 } : {}),
          });
  if (mode === 2) data.groups[2].layout[2] = -22;
  if (!guard && mode < 11) data.groups[0].layout[2] = 65;
  const next = await deploy(await binary, data);
  if (token !== generation) return;
  w = next;
  geometry = data;
  view.reset(data, mode, "cannon");
  if (guard && [1, 2, 10].includes(mode)) {
    w.wall_order(0, 0, 0);
    w.fire_at_will(0, 1);
  }
  $("launch").textContent = {
    1: "Raise ladder",
    2: "Roll tower",
    12: "Take all rings",
    5: "Start mine",
    7: "Set fire",
    10: "Order assault",
    11: "Lower bridge",
  }[mode];
  $("respond").textContent =
    { 5: "Countermine", 7: "Fight fire", 11: "Lift portcullis" }[mode] ||
    "Repel attackers";
  const tall = mode === 1 && h > 9;
  $("launch").disabled = tall;
  $("health").max = w.fort_state(0, 1);
  say(
    tall
      ? "The ladder reaches 9 m. Select a tower or a lower wall."
      : mode === 11
        ? "Lower the bridge and lift the inner gate to open the route."
        : guard && [1, 2, 10].includes(mode)
          ? "Archers are taking position. You can start the assault now."
          : "Ready for the assault.",
  );
  draw();
}
$("reset").onclick = reset;
$("settings").onchange = reset;
$("pause").onclick = () => {
  paused = !paused;
  $("pause").textContent = paused ? "Resume" : "Pause";
};
$("launch").onclick = () => {
  if (!w) return;
  const ok =
    mode === 10 || mode === 12
      ? w.siege_ai(160, 161)
      : mode === 11
        ? w.gate(0, 3, 1)
        : w.wall_order(161, 0, mode);
  if (!ok) return say("The crew cannot start this order.");
  launched = true;
  $("launch").disabled = true;
  say(
    {
      1: "The crew raises the ladder. Soldiers climb in single file.",
      2: "The crew rolls the tower to the wall.",
      12: "The battery is targeting the outer ring.",
      5: "The attackers dig under the foundations.",
      7: "Fire spreads through the timber.",
      10: "The battery selects a target. Infantry wait for a breach.",
      11: "The bridge is down. The portcullis still blocks the route.",
    }[mode],
  );
  draw();
};
$("respond").onclick = () => {
  const ok =
    mode === 11
      ? w.gate(0, 0, 1)
      : w.wall_order(0, 0, mode === 5 ? 6 : mode === 7 ? 8 : 9);
  if (ok)
    say(
      {
        5: "The defenders are digging a countermine.",
        7: "The defenders are fighting the fire.",
        11: "The route is open.",
      }[mode] || "The defenders damage the assault equipment.",
    );
  draw();
};
$("walk").onclick = () => {
  const id = state(161, 2) ? 161 : 0;
  const side = state(id, 0) === 1 ? 1 : 0;
  if (w.wall_order(id, side, 4)) say("The formation is moving along the wall.");
  else say("The adjacent wall must be within 1 m of this height.");
  draw();
};
$("down").onclick = () => {
  if (w.fort_state(0, 0) === 0 || mode === 11) {
    w.command(161, 0, 9, 0, 5);
    say("The attackers advance into the court.");
  } else if (
    !w.wall_order(
      state(161, 2) ? 161 : 0,
      (state(161, 2) ? state(161, 0) : state(0, 0)) - 1,
      3,
    )
  )
    say("Enemy troops still contest the section.");
  else say("The troops descend into the court.");
  draw();
};
function draw() {
  const p = w.snapshot(),
    a = new Float32Array(w.memory.buffer, p, 268800 + 8192);
  const unit = (id, field) => a[256000 + 40 * id + field];
  const ring = w.siege_ring(160);
  const hp = w.fort_state(
      mode === 12 ? 6 * ((ring || (launched ? 3 : 1)) - 1) : 0,
      0,
    ),
    fire = w.fort_state(0, 3),
    dig = w.fort_state(0, 4),
    gate = mode === 11,
    open = w.fort_state(0, 2);
  const tool = state(161, 3),
    cool = state(0, 6),
    done = state(161, 2);
  const entry = gate ? open : !hp;
  $("respond").disabled =
    !launched ||
    state(161, 8) ||
    !hp ||
    (gate
      ? open
      : !guard ||
        ([5, 7].includes(mode)
          ? state(0, 0)
          : !state(0, 2) || state(0, 0) !== 1 || !tool || cool || done));
  if (mode <= 2)
    $("respond").textContent = cool
      ? "Repel again in " + Math.ceil(cool / 30) + " s"
      : "Repel attackers";
  $("walk").textContent =
    state(done ? 161 : 0, 0) === 2 ? "Return" : "Move left";
  $("walk").disabled = gate || !(done || state(0, 2));
  $("down").disabled = !entry && !(done || state(0, 2));
  $("down").textContent = entry ? "Advance" : "Descend";
  $("hp").value = hp + " / " + $("health").max;
  $("health").value = hp;
  const detail =
    mode === 5
      ? "Tunnel progress · " + Math.min(100, Math.floor(dig / 3.6)) + "%"
      : mode === 7
        ? "Fire intensity · " + fire + "%"
        : gate
          ? open
            ? "Route open"
            : "Route blocked"
          : mode === 10
            ? "Cannon rounds · " + w.siege_state(160, 0)
            : "Equipment strength · " + tool;
  $("stats").textContent = detail;
  if (mode === 10 && !hp && unit(161, 1) <= 2) {
    if (!unit(161, 6)) say("The defenders stopped the assault.");
    else if (unit(0, 6) && guard)
      say("The wall fell. Infantry are fighting for the breach.");
    else {
      say("The wall fell. Infantry are moving through the breach.");
      // Close combat can consume the initial movement order.
      if (!resumed && guard && !unit(0, 6) && !unit(161, 4)) {
        w.command(161, 0, 9, 0, 5);
        resumed = true;
      }
    }
  }
  if (!hp && unit(161, 1) < 0 && mode !== 10)
    say("The section collapsed. Advance through the rubble.");
  if (launched && unit(161, 6) > 0 && unit(161, 1) > 2 && !state(161, 0))
    say("Attackers entered the court.");
  if (mode <= 2 && launched && !state(161, 0) && unit(161, 1) < 0 && hp)
    say("The assault stopped. Reset to try another approach.");
  if (done && mode <= 2 && state(161, 0) === 1)
    say(
      state(0, 0) === 1
        ? "Both sides are fighting on the parapet."
        : "Attackers hold the wall. Descend to enter the court.",
    );
  if (mode === 2 && launched && state(161, 0) && !done) {
    if (state(161, 8))
      say(
        "Tower moving · " +
          Math.abs(unit(161, 1)).toFixed(1) +
          " m from the wall.",
      );
    else if (state(161, 4) < state(161, 5))
      say("The tower has docked. The crew is lowering the ramp.");
    else say("Boarding · " + state(161, 7) + " attackers on the wall.");
  }
  if (mode === 12) {
    $("stats").textContent =
      "Ring " +
      (ring || (launched ? 3 : 1)) +
      " of 3 · " +
      w.siege_state(160, 0) +
      " rounds";
    $("down").disabled = true;
    say(
      !launched
        ? "One order sends the battery and infantry through all three defenses."
        : ring
          ? hp
            ? "The battery is attacking ring " + ring + "."
            : "Infantry advancing through ring " + ring + "."
          : unit(161, 1) > 42
            ? "Infantry entered the inner court."
            : "Assault halted.",
    );
  }
  if (view.render(w, a, tick)) return;
  const W = canvas.clientWidth,
    H = canvas.clientHeight,
    d = Math.min(devicePixelRatio, 2);
  if (
    canvas.width !== Math.round(W * d) ||
    canvas.height !== Math.round(H * d)
  ) {
    canvas.width = Math.round(W * d);
    canvas.height = Math.round(H * d);
  }
  c.setTransform(d, 0, 0, d, 0, 0);
  if (mode === 12) {
    c.fillStyle = "#45543c";
    c.fillRect(0, 0, W, H);
    const s = Math.min(W / 100, H / 134);
    for (const [i, f] of geometry.fortifications.entries()) {
      if (!w.fort_state(i, 0)) continue;
      c.beginPath();
      c.moveTo(W / 2 + s * f.a[0], H * 0.77 - s * f.a[1]);
      c.lineTo(W / 2 + s * f.b[0], H * 0.77 - s * f.b[1]);
      c.lineWidth = 5;
      c.strokeStyle = i % 6 ? "#cdc0a0" : "#995927";
      c.stroke();
    }
    c.fillStyle = "#ffc068";
    c.fillRect(
      W / 2 + s * unit(161, 0) - 5,
      H * 0.77 - s * unit(161, 1) - 5,
      10,
      10,
    );
    return;
  }
  const scale = Math.min(W / 43, H / (gate ? 29 : Math.max(23, h + 12)));
  const project = (x, z, y = 0) => [
    W / 2 + (x + z * 0.32) * scale,
    H * (gate ? 0.42 : 0.61) - (z * 0.6 + y) * scale,
  ];
  function line(a, b, color, width = 1) {
    c.beginPath();
    c.moveTo(...a);
    c.lineTo(...b);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  function poly(points, color) {
    c.beginPath();
    for (const p of points) c.lineTo(...p);
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
  function plane(x, z, y, length, depth, color) {
    poly(
      [
        project(x, z, y),
        project(x + length, z, y),
        project(x + length, z + depth, y),
        project(x, z + depth, y),
      ],
      color,
    );
  }
  function face(x, z, y, length, height, color) {
    poly(
      [
        project(x, z, y),
        project(x + length, z, y),
        project(x + length, z, y + height),
        project(x, z, y + height),
      ],
      color,
    );
  }
  function label(x, y, t, col) {
    c.font = "600 12px monospace";
    c.fillStyle = col;
    c.fillText(t, x, y);
  }
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#35463c");
  g.addColorStop(1, "#77764e");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 1450; i++) {
    c.fillStyle = i % 2 ? "#13261a22" : "#f4edbd20";
    c.fillRect((i * 83.1) % W, (i * i * 1.73) % H, 2 + (i % 4), 1);
  }
  plane(-5, -45, 0, 10, 90, "#bb9d705e");
  if (gate) {
    plane(-55, -12.5, 0, 110, 7, "#355e66");
    const lowered = w.fort_state(3, 2);
    for (let i = 0; i < 14; i++) {
      if (lowered) plane(-5.5, -12.5 + i * 0.5, 0, 11, 0.46, "#996a45");
      else face(-5.5, -12, 0.35 * i, 11, 0.33, "#9f774b");
    }
  }
  function wall(l, r, y) {
    const z = -1;
    face(l, z, 0, r - l, y, "#756c5b");
    plane(l, z, y, r - l, 2, "#b5ab92");
    for (let j = 0; j < y; j += 0.55) {
      const a = project(l, z, j),
        b = project(r, z, j);
      line(a, b, "#403b324f");
      for (let x = l + ((j * 10) % 2) * 0.75; x < r; x += 1.55)
        line(
          project(x, z, j),
          project(x, z, Math.min(y, j + 0.55)),
          "#44372d4d",
        );
    }
    if (mode === 7 && l === -7)
      for (let x = l; x < r; x += 0.42)
        face(x, z, 0, 0.39, y, x % 1 > 0.5 ? "#875c36" : "#794d30");
    for (let x = l; x < r - 0.7; x += 1.6) {
      face(x, z, y, 0.85, 0.58, "#857b68");
      plane(x, z, y + 0.58, 0.85, 0.44, "#c6baa0");
    }
  }
  plane(-28, 0, 0, 56, 6, "#15241950");
  wall(-25, -7, 6);
  wall(7, 25, 6);
  if (gate) {
    if (!open) {
      for (let x = -7; x <= 7; x += 0.56) face(x, 0, 0, 0.18, h, "#212320");
      for (let y = 1; y < h; y += 1) face(-7, 0, y, 14, 0.15, "#393b38");
    }
  } else if (hp) {
    wall(-7, 7, h);
    for (let i = 0; i < w.fort_state(0, 5) * 4; i++) {
      const x = ((i * 3) % 13) - 6;
      line(project(x, -1, h), project(x + 0.6, -1, h * 0.5), "#382f26", 2);
      line(
        project(x + 0.6, -1, h * 0.5),
        project(x - 0.2, -1, 0.3),
        "#382f26",
        2,
      );
    }
  } else
    for (let j = 0; j < 110; j++)
      face(
        -7 + ((j * 7.37) % 13.7),
        Math.sin(j) * 1.6,
        0,
        0.65,
        0.3 + (j % 3) * 0.2,
        j % 2 ? "#978f7d" : "#564f43",
      );
  if (tool && hp && mode <= 2) {
    const t = Math.min(1, state(161, 4) / state(161, 5));
    if (mode === 1) {
      const rail = (x, k) =>
        project(x, -2.2 + 1.7 * k * t - (1 - t) * k * h, h * k * t);
      for (const x of [-0.54, 0.54])
        line(rail(x, 0), rail(x, 1.08), "#4b2f19", 5);
      for (let j = 0; j <= h * 2; j++)
        line(rail(-0.54, j / (h * 2)), rail(0.54, j / (h * 2)), "#e1b273", 2);
    } else {
      const base = state(161, 8) ? unit(161, 1) : -4;
      for (const x of [-2, 2])
        line(project(x, base, 0), project(x, base, h + 1), "#4b301f", 6);
      for (let y = 0; y < h; y += 2) {
        face(-2, base, y, 4, 0.28, "#b48952");
        line(
          project(-2, base, y),
          project(2, base, Math.min(h, y + 2)),
          "#80592f",
          4,
        );
      }
      plane(-2, base, h, 4, 3.55 * t, "#b18253");
    }
  }
  for (let j = 0; j < fire * 0.55; j++) {
    const x = -6.5 + ((j * 7.37) % 13);
    poly(
      [
        project(x, -1, 0),
        project(x + 0.5, -1, 0),
        project(
          x + 0.3,
          -1,
          (0.4 + 0.55 * Math.abs(Math.sin(j + tick * 0.1))) * h,
        ),
      ],
      j % 2 ? "#e88d31b8" : "#ffd973b8",
    );
  }
  if (mode === 10 && w.siege_state(160, 2)) {
    const fraction = 1 - w.siege_state(160, 2) / w.siege_state(160, 3);
    const [x, y] = project(
      0,
      -68 * (1 - fraction),
      1.4 + (h / 2 - 1.4) * fraction,
    );
    c.fillStyle = "#211b16";
    c.beginPath();
    c.arc(x, y, 5, 0, 7);
    c.fill();
  }
  const men = [];
  for (const id of [0, 161])
    for (let i = id * 100; i < id * 100 + 100; i++)
      if (a[i * 8 + 4] > 0)
        men.push([a[i * 8], a[i * 8 + 1], w.wall_height(i), id, a[i * 8 + 6]]);
  for (const [x, z, y, id, action] of men.sort((a, b) => b[1] - a[1])) {
    if (y === 0 && z > 0 && z < 10 && Math.abs(x) < 25 && hp && !gate) continue;
    const r = Math.max(2, scale * 0.21),
      [px, py] = project(x, z, y);
    line([px, py], [px, py - r * 6], "#202821", r * 1.9);
    line([px, py - r], [px, py - r * 5], id ? "#e7ae54" : "#86cce0", r * 1.5);
    c.fillStyle = "#ede1ba";
    c.beginPath();
    c.arc(px, py - r * 6.2, r * 0.91, 0, 7);
    c.fill();
    const swing = Math.min(1, Math.abs(action) * 4);
    if (id)
      line(
        [px + r, py - r * 2],
        [px + r * (1.6 + 3 * swing), py - r * (8 - 4 * swing)],
        "#36291a",
        1.3,
      );
    else {
      c.strokeStyle = "#402e1b";
      c.beginPath();
      c.arc(px - r, py - r * 3, r * 2.7, 1.9, 4.35);
      c.stroke();
    }
  }
  label(
    16,
    27,
    "DEFENDERS   " +
      (guard || gate ? unit(0, 6) : 0) +
      "   /   " +
      state(0, 7) +
      " ON WALL",
    "#b3e4f0",
  );
  label(
    16,
    H - 20,
    "ATTACKERS   " + unit(161, 6) + "   /   " + state(161, 7) + " ON WALL",
    "#ffe0a2",
  );
  label(W - 84, 27, (tick / 30).toFixed(1) + " s", "#ede6d7");
}
function frame(t) {
  const before = tick;
  if (w && !paused) {
    credit = Math.min(
      10,
      credit + Math.min(t - last, 100) * 0.03 * +$("speed").value,
    );
    const started = performance.now();
    while (credit >= 1 && performance.now() - started < 13) {
      w.step();
      credit--;
      tick++;
    }
  }
  if (w && (before !== tick || view.needsDraw())) draw();
  last = t;
  requestAnimationFrame(frame);
}
await reset();
requestAnimationFrame(frame);
