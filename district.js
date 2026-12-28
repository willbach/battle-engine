import {loadField} from "./fields.mjs";
import profiles from "./fortifications.json" with { type: "json" };
import { heightAt } from "./terrain.js";
export { profiles };

// Coordinates use metres east and south. A directed face shelters the side
// pointed to by (-dz,dx). Reverse an edge to defend the opposite bank.
export function perimeter(points, kind, closed = false) {
  const path = closed ? [...points, points[0]] : points;
  return path.slice(1).map((b, i) => ({ kind, a: path[i], b }));
}
export function emplacement(kind) {
  if (kind === "none") return [];
  if (kind === "redoubt")
    return perimeter(
      [
        [-5, 24],
        [-20, 18],
        [-20, 2],
        [-16, 0],
        [16, 0],
        [20, 2],
        [20, 18],
        [5, 24],
      ],
      "breastwork",
    );
  if (kind === "bastion")
    return perimeter(
      [
        [-29, 11],
        [-19, 11],
        [-22, 6],
        [-12, 0],
        [12, 0],
        [22, 6],
        [19, 11],
        [29, 11],
      ],
      "battlement",
    );
  if (kind === "gateway")
    return [
      ...perimeter(
        [
          [-21, 0],
          [-4, 0],
        ],
        "battlement",
      ),
      ...perimeter(
        [
          [4, 0],
          [21, 0],
        ],
        "battlement",
      ),
    ];
  if (!Object.hasOwn(profiles, kind)) throw Error("Unknown fortification");
  return perimeter(
    [
      [-20, 0],
      [20, 0],
    ],
    kind,
  );
}
function raster(route, callback) {
  const r = route.width / 2;
  for (let i = 1; i < route.points.length; i++) {
    const [x, z] = route.points[i - 1],
      [u, v] = route.points[i],
      dx = u - x,
      dz = v - z;
    for (
      let b = Math.max(-160, Math.floor(Math.min(z, v) - r));
      b <= Math.min(160, Math.max(z, v) + r);
      b++
    )
      for (
        let a = Math.max(-160, Math.floor(Math.min(x, u) - r));
        a <= Math.min(160, Math.max(x, u) + r);
        a++
      ) {
        const t = Math.max(
          0,
          Math.min(1, ((a - x) * dx + (b - z) * dz) / (dx * dx + dz * dz || 1)),
        );
        if ((a - x - dx * t) ** 2 + (b - z - dz * t) ** 2 <= r * r)
          callback(a, b);
      }
  }
}
export function transform(s, u, v) {
  const c = Math.cos(s.angle),
    d = Math.sin(s.angle);
  return [s.x + c * u - d * v, s.z + d * u + c * v];
}
export function districtMap(
  relief,
  model,
  generated = true,
  post = "none",
  feet = null,
) {
  const g = relief.geography;
  if (!model || g.battle !== model.battle || g.version !== model.version)
    throw Error("District needs matching relief");
  const [ox, oz] = model.origin,
    scale = g.widthM / 320;
  const anchor = model.structures[0],
    bridge = anchor.kind === "bridge";
  const structures = model.structures.filter(
    (s) => generated || s.certainty === "site",
  );
  const fortifications = bridge ? [] : emplacement(post);
  if (profiles[post]?.boundary && feet !== null) {
    const value = Number(feet);
    if (!heightsFt.includes(value)) throw Error("Invalid boundary height");
    for (const edge of fortifications)
      edge.height = Number((value * 0.3048).toFixed(5));
  }
  const rows = Array.from({ length: 321 }, () => Array(321).fill("g"));
  const set = (x, z, c) => {
    rows[z + 160][x + 160] = c;
  };
  for (const route of model.routes) {
    if (route.certainty === "generated" && !generated) continue;
    if (route.kind === "boundary") {
      if (!profiles[route.profile]?.boundary)
        throw Error("Invalid field boundary");
      fortifications.push(
        ...perimeter(route.points, route.profile).map((edge) => ({
          ...edge,
          parcel: route.id,
        })),
      );
      continue;
    }
    raster(route, (x, z) => {
      if (route.kind === "river") set(x, z, "w");
      else if (rows[z + 160][x + 160] !== "w") set(x, z, "d");
    });
  }
  // Fit a flat water surface and smooth approaches in the local copy. The
  // source DEM cannot resolve riverbanks, a bridge deck or individual parcels.
  const plane = -4.5;
  const channel = model.routes.find((r) => r.kind === "river");
  const heights = Array.from({ length: 6561 }, (_, i) => {
    const x = (i % 81) * 4 - 160,
      z = Math.floor(i / 81) * 4 - 160;
    let h = heightAt(relief, (ox + x) / scale, (oz + z) / scale) * scale;
    if (bridge) {
      let dist = Infinity;
      for (let n = 1; n < channel.points.length; n++) {
        const [a, b] = channel.points[n - 1],
          [u, v] = channel.points[n],
          dx = u - a,
          dz = v - b;
        const t = Math.max(
          0,
          Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1)),
        );
        dist = Math.min(dist, Math.hypot(x - a - dx * t, z - b - dz * t));
      }
      const bank = Math.min(1, Math.max(0, (dist - 17.5) / 7));
      h =
        plane +
        bank * 4 +
        Math.max(0, Math.min(1, (dist - 25) / 38)) * (h - plane - 4);
    }
    return h;
  });
  for (const s of structures) {
    const L = s.length / 2,
      W = s.width / 2;
    if (s.kind !== "bridge") {
      const corners = [
        [-L, -W],
        [L, -W],
        [L, W],
        [-L, W],
      ].map(([u, v]) => transform(s, u, v));
      fortifications.push(
        ...perimeter(corners, "facade", true).map((f) => ({
          ...f,
          owner: s.id,
        })),
      );
    }
    const r = Math.ceil(L + W);
    for (let z = Math.floor(s.z) - r; z <= s.z + r; z++)
      for (let x = Math.floor(s.x) - r; x <= s.x + r; x++) {
        const u = (x - s.x) * Math.cos(s.angle) + (z - s.z) * Math.sin(s.angle);
        const v = (z - s.z) * Math.cos(s.angle) - (x - s.x) * Math.sin(s.angle);
        if (Math.abs(u) <= L && Math.abs(v) <= W) set(x, z, bridge ? "b" : "h");
      }
  }
  return {
    seed: "pfuenz-" + model.model,
    region: bridge ? "River valley" : "Rolling farmland",
    ground: rows.map((r) => r.join("")),
    heights,
    season: { month: 9, latitude: g.latitude, elevation: g.centerM },
    urban: {
      structures,
      model: model.model,
      origin: model.origin,
      water: plane,
    },
    fortifications,
  };
}
export async function district(q) {
  const [relief, models] = await Promise.all(
    [loadField("pfuenz"),fetch("urban.json").then(r=>r.json())],
  );
  const model = models.pfuenz[q.get("district")];
  return districtMap(
    relief,
    model,
    q.get("houses") !== "0",
    q.get("post") || "none",
    q.get("feet"),
  );
}
export function drill(base, data) {
  const group = (side, kind, x, z, size = 20) => ({
    side,
    kind,
    label: kind === 3 ? "Gunmen" : kind === 1 ? "Cavalry" : "Spearmen",
    size,
    count: 1,
    columns: 20,
    layout: [1, x, z, 0, 0],
    ammo: kind === 3 ? 60 : 0,
  });
  return {
    ...data,
    title: "Pfünz · Defence drill",
    armies: ["Defenders", "Attackers"],
    signals: base.signals,
    hq: [
      { x: 85, y: 70 },
      { x: 185, y: 70 },
    ],
    objective: { x: 104, y: 70, radius: 5, hold: 10, limit: 120 },
    groups: [
      group(0, 3, 0, 2),
      group(0, 0, 0, 15, 40),
      group(1, 3, 0, -66),
      group(1, 0, 0, -97, 40),
      ...(data.fortifications.some(
        (f) => !f.parcel && profiles[f.kind].boundary,
      )
        ? [group(1, 1, 0, -122)]
        : []),
    ],
  };
}
const heightsFt = [2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7];
function crossing(feet) {
  return feet <= 3
    ? "Infantry and cavalry can cross"
    : feet < 6
      ? "Only infantry can cross"
      : "Blocks infantry and cavalry";
}
export function defenceMenu(node, q) {
  for (const [id, p] of Object.entries(profiles))
    if (id !== "facade")
      node.add(new Option(p.name + " · " + p.protection + "%", id));
  for (const [id, label] of [
    ["redoubt", "Open redoubt · 70%"],
    ["bastion", "Bastion · 80%"],
    ["gateway", "Gate gap · 80% sides"],
  ])
    node.add(new Option(label, id));
  node.value = q.get("post") || "none";
  node.onchange = () => {
    q.delete("feet");
    q.set("post", node.value);
    location.search = q;
  };

  const profile = profiles[node.value];
  if (!profile?.boundary) return;
  const height = document.createElement("select");
  height.setAttribute("aria-label", "Boundary height");
  const defaultFeet = Number((profile.height / 0.3048).toFixed(2));
  for (const feet of [...new Set([...heightsFt, defaultFeet])].sort(
    (a, b) => a - b,
  )) {
    height.add(
      new Option(feet + " ft", feet === defaultFeet ? "default" : String(feet)),
    );
  }
  height.value =
    q.has("feet") && Number(q.get("feet")) !== defaultFeet
      ? q.get("feet")
      : "default";
  height.onchange = () => {
    if (height.value === "default") q.delete("feet");
    else q.set("feet", height.value);
    location.search = q;
  };
  const hint = document.createElement("small");
  hint.textContent = crossing(Number(q.get("feet") ?? defaultFeet));
  hint.style.display = "block";
  hint.style.margin = "6px 0";
  node.after(height, hint);
}
