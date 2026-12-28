import { validate } from "./terrain.js";
export function scene(
  siege = "onager",
  target = {},
  distance = siege === "ram" ? 4 : 68,
) {
  const group = (side, kind, z, size, ammo) => ({
    side,
    kind,
    count: 1,
    columns: 5,
    size,
    layout: [1, 0, z, 0, 0],
    ammo,
  });
  const wall = (a, b) => ({ kind: "curtain", a: [a, 0], b: [b, 0] });
  return validate({
    heights: Array(6561).fill(0),
    ground: Array(321).fill("g".repeat(321)),
    objective: { x: 105, y: 70, radius: 7, hold: 3, limit: 1800 },
    groups: [
      group(0, 0, 39, 20, 0),
      { ...group(1, 4, -distance, 15, 80), siege },
      group(1, 0, -23, 25, 0),
    ],
    fortifications: [
      { ...wall(-7, 7), kind: "gate", ...target },
      wall(-150, -7),
      wall(7, 150),
    ],
  });
}
export async function deploy(module, data) {
  const w = (await WebAssembly.instantiate(module)).exports;
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  const p = w.scenario_buffer(bytes.length);
  new Uint8Array(w.memory.buffer, p, bytes.length).set(bytes);
  if (!w.load_scenario()) throw Error("Invalid siege scenario");
  w.begin(0);
  for (const id of [0, 160, 161]) {
    w.hold(id);
    w.fire_at_will(id, 0);
  }
  return w;
}

export function assaultScene(section = {}, size = 10, crew = "cannon") {
  const data = scene(crew, {
    kind: "curtain",
    height: 6,
    thickness: 2,
    ...section,
  });
  data.groups[0] = {
    ...data.groups[0],
    kind: 2,
    size: 10,
    ammo: 60,
    layout: [1, 0, 4, 0, 0],
  };
  data.groups[2] = { ...data.groups[2], size, layout: [1, 0, -5, 0, 0] };
  data.fortifications[1].a = [-25, 0];
  data.fortifications[2].b = [25, 0];
  return validate(data);
}
export function gateScene() {
  const d = assaultScene({ kind: "portcullis", material: "iron", height: 5 });
  d.groups[2].layout[2] = -18;
  d.fortifications[1].a = [-160, 0];
  d.fortifications[2].b = [160, 0];
  d.groups[0].layout[2] = 16;
  for (let z = -12; z <= -6; z++)
    d.ground[160 + z] = "w".repeat(155) + "b".repeat(11) + "w".repeat(155);
  d.fortifications.push({ kind: "drawbridge", a: [-6, -12], b: [6, -12] });
  return validate(d);
}

// Each enclosure runs clockwise, so the positive normal points into the court.
export function ringsScene(count = 3) {
  const data = assaultScene();
  data.groups[2].layout[2] = -10;
  data.groups[0].layout[2] = count * 20 + 5;
  data.fortifications = [];
  for (let ring = 0; ring < count; ring++) {
    const z = 20 * ring,
      r = 46 - 9 * ring,
      back = 94 - ring * 10;
    const pts = [
      [-7, z],
      [7, z],
      [r, z],
      [r, back],
      [-r, back],
      [-r, z],
      [-7, z],
    ];
    for (let i = 0; i < 6; i++)
      data.fortifications.push({
        ring,
        kind: i === 0 ? "gate" : "curtain",
        a: pts[i],
        b: pts[i + 1],
        height: 5 + ring,
        thickness: i === 0 ? 1 : 2,
        strength: i === 0 ? 88 : 2400,
      });
  }
  data.objective = {
    x: 125 - (20 * (count - 1) + 10) / 1.1,
    y: 70,
    radius: 5,
    hold: 3,
    limit: 1800,
  };
  return validate(data);
}
