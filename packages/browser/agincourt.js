import {loadField} from "./fields.mjs";
import {district,drill,defenceMenu,profiles} from "./district.js";
import { settings, calendar, growth, cover } from "./season.js";
import { createBattle } from "./fieldwork.js";
const $ = (id) => document.getElementById(id);
import {
  generate,fordControl,
  heightAt,
  infer,
  regions,
  surfaces,
  playerView,
  validate,
} from "./terrain.js";
const q = new URLSearchParams(location.search),
  preview = q.has("preview");
const base = await loadField("agincourt",true);
const raw = q.has("custom")
  ? JSON.parse(sessionStorage.getItem("fieldwork") || "null") || base
  : base;
const region = Number(
  q.get("region") ?? infer(q.get("domain") + " " + q.get("description")),
);
const seed = q.get("seed") || "1415";
const site = preview && !q.has("region") && q.get("relief");
const random = q.has("region") || (preview && !site);
const training=q.get("district")==="village"&&!preview&&!q.has("region")&&!q.has("custom");
let input = raw;
if(training){
 input=drill(base,await district(q));
 const menu=document.createElement("select");menu.setAttribute("aria-label","Defence");menu.add(new Option("Open ground","none"));$("season").after(menu);defenceMenu(menu,q);
}else if (site) {
  if (!/^[a-z0-9_-]+$/i.test(site)) throw Error("Invalid site");
  const terrain=await loadField(site);
  if (terrain.geography.battle !== site) throw Error("Terrain ID mismatch");
  input = {
    ...base,
    mudIsFarmland: terrain.geography?.battle === "agincourt",
    ground: Array(321).fill("g".repeat(321)),
    ...terrain,
  };
} else if (random) {
  input = { ...raw, ...generate(seed, region, Number(q.get("depth")||3)) };
  if([1,5].includes(region))fordControl($("season"),q);
  delete input.geography;
}
let data;
try {
  if (!site) {
    input.season = settings(input, q);
    if (q.has("forest")) input.forestStyle = q.get("forest");
    calendar($("season"), input.season, false, input.forestStyle || "auto");
  } else $("season").hidden = true;
  data = preview ? input : validate(input);
} catch (e) {
  $("note").textContent = e.message + ". Return to the original deployment.";
  $("restore").onclick = () => (location.href = location.pathname);
  throw e;
}
const { ground, signals, objective, armies } = data;
const groups = structuredClone(data.groups);
$("rally-radius").textContent = data.rally?.radius ?? 48;
$("rally-delay").textContent = data.rally?.cooldownSeconds ?? 45;
const canvas = document.querySelector("canvas");
let view;
const title = preview ? q.get("preview") : data.title;
document.title = document.querySelector("h1").textContent = title;
document.querySelector("header small").textContent = random
  ? "Fieldwork / " + data.region + " · " + seed
  : raw === base
    ? "Fieldwork / 25 October 1415"
    : "Fieldwork / Imported battle";
$("note").textContent = preview
  ? q.get("description")
    ? "Generated terrain based on keywords in the atlas notes. Locations and elevations are illustrative."
    : "Random example only. This record has no terrain survey or map data."
  : random
    ? "Generated terrain with the current armies and orders."
    : "Estimated formation positions and illustrative elevation.";
if(training){
 document.querySelector("header small").textContent="Hypothetical drill · September 1704 · Pfünz";
 const edge=data.fortifications.find(f=>!f.owner&&!f.parcel);
 const profile=edge&&profiles[edge.kind];
 const instructions=!profile?"Use the defence menu to add cover."
   :!profile.arc?"This barrier stops movement and direct fire in both directions. Guard the ends."
   :`Hold within 2 m of the inner edge. The defence stops ${profile.protection}% of incoming direct fire. Aim within ${profile.arc}° of straight ahead. ${profile.boundary?"Use the ends to bypass a high boundary.":profile.pitch?"Line up with the openings. Only one shooter can use each opening per tick.":"Foot spearmen and pikemen can thrust over this defence."}`;
 $("note").textContent=instructions+" The drill uses estimated buildings and invented troop positions.";
 const credit=document.createElement("a");credit.href="https://www.openstreetmap.org/copyright";credit.textContent=" © OpenStreetMap";credit.style.color="#ecd39b";$("note").append(credit);
 const back=document.createElement("a");back.href="landscape.html?relief=pfuenz&"+q;back.textContent=" Terrain study ↗";back.style.color="#ecd39b";$("note").append(back);
}
const geo = data.geography;
const neutral = geo && !geo.features.length;
if (geo) {
  document.querySelector("header small").textContent =
    "Fieldwork / " +
    (preview ? "Terrain preview" : "Battle") +
    " · " +
    geo.latitude.toFixed(5) +
    ", " +
    geo.longitude.toFixed(5);
  const note = $("note");
  note.textContent =
    "Modern elevation · " +
    geo.widthM.toLocaleString("en-US") +
    " m square · " +
    geo.minM.toFixed(1) +
    "–" +
    geo.maxM.toFixed(1) +
    " m · " +
    geo.pixelM +
    (geo.provider ? " m sample spacing. " : " m tile pixels. ") +
    (geo.pixelM > 40 ? "Coarse regional relief. " : "") +
    (neutral
      ? "Neutral ground. No historical surface layer."
      : "Historical features and troop positions are estimates.") +
    " ";
  const credit = document.createElement("a");
  credit.textContent = "Mapzen terrain credits ↗";
  credit.href =
    "https://github.com/tilezen/joerd/blob/master/docs/attribution.md";
  if (geo.provider === "IGN RGE ALTI") {
    credit.textContent = "© IGN France · RGE ALTI ↗";
    credit.href = "https://geoservices.ign.fr/rgealti";
  }
  credit.style.color = "#ecd39b";
  note.append(credit);
}
regions.forEach((name, i) => {
  if (i !== 9 || preview) $("region").add(new Option(name, i));
});
$("region").value = String(region);
$("seed").value = seed;
$("restore").onclick = () => (location.href = location.pathname);
$("shuffle").onclick = () => {
  $("seed").value = "";
  $("generate").click();
};
$("generate").onclick = () => {
  q.set("region", $("region").value);
  const value = $("seed").value.trim();
  q.set(
    "seed",
    !value ? String(crypto.getRandomValues(new Uint32Array(1))[0]) : value,
  );
  location.search = q.toString();
};
$("file").onchange = async (e) => {
  try {
    const obj = validate(JSON.parse(await e.target.files[0].text()));
    if (
      !obj.title ||
      obj.armies?.length !== 2 ||
      obj.hq?.length !== 2 ||
      !obj.hq.every((h) => Number.isFinite(h.x) && Number.isFinite(h.y)) ||
      !obj.signals?.length ||
      !obj.signals.every(
        (s) => Array.isArray(s.orders) && Number.isFinite(s.delay),
      )
    )
      throw Error("Include title, armies, headquarters and signals");
    sessionStorage.setItem("fieldwork", JSON.stringify(obj));
    location.search = "?custom=1";
  } catch (err) {
    $("note").textContent = err.message;
  }
};
$("save").onclick = () => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(data)], { type: "application/json" }),
  );
  link.download = "battle.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
$("mode").onclick = () => {
  q.has("flat") ? q.delete("flat") : q.set("flat", "1");
  location.search = q.toString();
};
if (!q.has("flat")) {
  try {
    const { createView } = await import("./view3d.js");
    view = createView(
      canvas,
      preview ? { ...data, objective: null } : data,
      () => track(false),
    );
  } catch (err) {
    console.warn(err);
    q.set("flat", "1");
    location.replace("?" + q);
    throw err;
  }
}
$("mode").textContent = view ? "2D map" : "3D map";
function track(value) {
  $("follow").setAttribute("aria-pressed", String(value));
  view?.track(value);
}
$("follow").onclick = () =>
  track($("follow").getAttribute("aria-pressed") !== "true");
$("follow").hidden = $("home").hidden = $("focus").hidden = !view;
$("home").onclick = () => {
  track(false);
  view.home();
};
document.querySelector("figcaption").textContent = view
  ? "Pan with WASD or arrows. Hold Shift to speed up. Orbit with Q/E, tilt with R/F and zoom with Z/X or the wheel."
  : "Each dot represents one soldier.";
const colors = Object.fromEntries(
  Object.entries(surfaces).map(([k, v]) => [k, v[1]]),
);
const names = Object.fromEntries(
  Object.entries(surfaces).map(([k, v]) => [k, v[0]]),
);
names.v="Ford · Infantry walk · Cavalry run at 75%";
if (data.season && !neutral) {
  const p = growth(data.season);
  names.c = "Crops · " + p.stage;
  if (p.crop < 0.25) colors.c = "#996f4c";
  else if (p.stage !== "Ripe") colors.c = "#7a993d";
  for (const key of ["f", "o", "e", "q", "c"]) {
    const conceal = cover(key, p, data.forestStyle);
    if (conceal === "-") names[key] += " · No cover";
    if (key === "f" || key === "o") {
      if (data.forestStyle !== "coniferous") {
        if (p.leaf < 0.25) colors[key] = key === "f" ? "#66594b" : "#918062";
        else if (p.autumn > 0.4)
          colors[key] = key === "f" ? "#9c5028" : "#bf813b";
      }
    } else if (key !== "c" && p.dry > 0.5) colors[key] = "#b6a170";
  }
}
for (const key of new Set(ground.join(""))) {
  const item = document.createElement("span"),
    chip = document.createElement("i");
  chip.style.background = colors[key];
  item.append(
    chip,
    neutral
      ? "Elevation only"
      : key === "m" && data.mudIsFarmland
        ? "Wet farmland"
        : names[key],
  );
  $("legend").append(item);
}
const ctx = view ? null : canvas.getContext("2d", { alpha: false });
const map = document.createElement("canvas");
map.width = map.height = 1120;
const bg = map.getContext("2d");
const screen = (x) => (x + 160) * 3.5;
for (let z = 0; z <= 320; z++)
  for (let x = 0; x <= 320; x++) {
    bg.fillStyle = colors[ground[z][x]];
    if (neutral) {
      const m =
        geo.centerM + (heightAt(data, x - 160, z - 160) * geo.widthM) / 320;
      bg.fillStyle =
        "hsl(80 21% " +
        (28 + (45 * (m - geo.minM)) / Math.max(1, geo.maxM - geo.minM)) +
        "%)";
    }
    bg.fillRect(Math.floor(x * 3.5), Math.floor(z * 3.5), 4, 4);
  }
for(const f of data.fortifications??[]){
  bg.strokeStyle=f.owner?"#533f32":"#392b22";
  bg.lineWidth=Math.max(2,profiles[f.kind].width*3.5);
  bg.beginPath();bg.moveTo(...f.a.map(screen));bg.lineTo(...f.b.map(screen));bg.stroke();
}
if (preview) {
  for (const el of document.querySelectorAll(
    "header .row,#focus,#follow,#save,#totals",
  ))
    el.style.display = "none";
  document.querySelector("aside").textContent =
    q.get("description") || "The atlas has no detailed terrain description.";
  if (ctx) ctx.drawImage(map, 0, 0);
} else {
  $("side").options[0].textContent = armies[0];
  $("side").options[1].textContent = armies[1];
  document.querySelector("aside p").textContent =
    armies[1] +
    " must hold the dashed area alone for " +
    objective.hold +
    " seconds. " +
    armies[0] +
    " must deny it for " +
    objective.limit +
    " seconds. Either army can win by routing the other.";
  bg.strokeStyle = "#fcf1c6";
  bg.lineWidth = 2;
  bg.setLineDash([9, 7]);
  bg.beginPath();
  bg.ellipse(
    screen((objective.y - 70) * 2.5),
    screen((125 - objective.x) * 1.1),
    objective.radius * 2.5 * 3.5,
    objective.radius * 1.1 * 3.5,
    0,
    0,
    2 * Math.PI,
  );
  bg.stroke();
  let next = [0, 160];
  const first = (side) => groups.findIndex((g) => g.side === side);
  groups.forEach((g, i) => {
    g.ids = Array.from({ length: g.count }, () => next[g.side]++);
    g.title =
      g.label +
      (groups.filter((a) => a.side === g.side && a.label === g.label).length > 1
        ? g.layout[1] < 0
          ? " · L"
          : " · R"
        : "");
  });
  signals.forEach((s, i) => $("signal").add(new Option(s.name, i)));
  $("signal").value = signals.length > 1 ? "1" : "0";
  // Only an explicit atlas launch starts combat.
  const launch = q.get("launch");
  const autoStart =
    !random &&
    !training &&
    !q.has("custom") &&
    (launch === "0" || launch === "1");
  if (autoStart) {
    $("side").value = launch;
    $("side").disabled = true;
    $("message").textContent = "Loading " + armies[+launch] + " for battle…";
  }
  let team = +$("side").value,
    selected = first(team),
    spectator = false,
    started = false,
    running = false,
    ended = false,
    tick = 0,
    aim = null,
    sequence = 0;
  let contactStatus = [],
    meleeModes = [],
    types = [];
  let leaders = [0, 160],
    cooldowns = [0, 0],
    conditions = new Uint8Array(320),
    bands = new Uint8Array(320);
  const names = ["Out", "Steady", "Shaken", "Wavering", "Routing", "Shattered"];
  const pending = new Map(),
    formations = new Float32Array(320 * 40),
    rawSoldiers = new Float32Array(32000 * 8),
    soldiers = new Float32Array(32000 * 8),
    projectiles = new Float32Array(16384 * 8);
  const fmt = (n) => n.toLocaleString("en-US");
  function choose(i) {
    selected = i;
    aim = null;
    if (started && !ended)
      $("message").textContent =
        groups[i].title + " selected. Choose an order.";
    $("groups").replaceChildren();
    for (let n = first(team); n < groups.length; n++) {
      if (groups[n].side !== team) continue;
      const b = document.createElement("button");
      b.setAttribute("aria-pressed", String(n === selected));
      b.append(groups[n].title, document.createElement("strong"));
      b.onclick = () => choose(n);
      groups[n].badge = b.lastChild;
      $("groups").append(b);
    }
    refresh();
    draw();
  }
  function live(i) {
    return groups[i].ids.filter(
      (id) =>
        formations[id * 40 + 6] > 0 &&
        ![6, 7].includes(formations[id * 40 + 10]),
    );
  }
  function center(ids) {
    let x = 0,
      z = 0;
    for (const id of ids) {
      x += formations[id * 40];
      z += formations[id * 40 + 1];
    }
    return { x: x / ids.length, z: z / ids.length };
  }
  function transmission(ids) {
    const s = signals[+$("signal").value],
      p = center(ids),
      hq = data.hq[team];
    const d = Math.hypot(125 - p.z / 1.1 - hq.x, 70 + p.x / 2.5 - hq.y);
    const contact = ids.some((id) => formations[id * 40 + 10] === 2);
    const chance = s.range
      ? Math.max(
          0,
          d > s.range
            ? 0
            : (1 - 0.65 * (d / s.range) ** 2) * (contact ? s.combat : 1),
        )
      : 1;
    const delay =
      s.delay +
      d / (s.kind === "Messenger" ? 12 : s.kind === "Sound" ? 150 : Infinity);
    return { chance, delay: Math.ceil(delay * 4) / 4, s };
  }
  function showResolve() {
    const counts = new Array(names.length).fill(0);
    const blocked = [0, 0, 0, 0, 0, 0];
    const reasons = [
      "",
      "Ready to rally",
      "Exhausted",
      "Outside leader range",
      "Enemy too close",
      "Leader unavailable",
    ];
    let ready = 0;
    for (let i = team * 160; i < (team + 1) * 160; i++)
      if (conditions[i] === 1) ready++;
    for (const id of groups[selected].ids) {
      const band = bands[id];
      counts[band]++;
      blocked[conditions[id]]++;
    }
    $("resolve").textContent =
      names
        .slice(1)
        .map((name, i) => (counts[i + 1] ? name + " " + counts[i + 1] : ""))
        .filter(Boolean)
        .join(" · ") || "No active formations";
    for (let reason = 1; reason < blocked.length; reason++)
      if (blocked[reason])
        $("resolve").textContent +=
          " · " + reasons[reason] + " " + blocked[reason];
    const active = live(selected);
    const spent = active.map((id) => formations[id * 40 + 8]);
    $("stamina").textContent = active.length
      ? "Mean stamina " +
        Math.round(100 - spent.reduce((sum, n) => sum + n, 0) / active.length) +
        "% · " +
        spent.filter((n) => n >= 85).length +
        " exhausted"
      : "";
    const id = leaders[team],
      group = groups.find((g) => g.ids.includes(id));
    const unavailable =
      !bands[id] || bands[id] >= 4 || formations[id * 40 + 8] >= 85;
    $("leader").disabled = !group || !bands[id];
    $("leader-info").textContent =
      "Leader · " +
      (group?.title || "Unavailable") +
      " · " +
      names[bands[id]] +
      (formations[id * 40 + 8] >= 85 ? " · Exhausted" : "");
    $("rally").disabled =
      spectator ||
      !started ||
      ended ||
      unavailable ||
      !ready ||
      cooldowns[team] > 0;
    $("rally").textContent =
      cooldowns[team] > 0
        ? "Rally · " + Math.ceil(cooldowns[team]) + "s"
        : ready
          ? "Rally · " + ready
          : "Rally";
    if (!ready && !unavailable)
      $("leader-info").textContent += " · No eligible formations";
  }
  function refresh() {
    showResolve();
    for (let i = first(team); i < groups.length; i++)
      if (groups[i].side === team)
        groups[i].badge.textContent = fmt(
          groups[i].ids.reduce((sum, id) => sum + formations[id * 40 + 6], 0),
        );
    const ids = live(selected),
      { chance, delay, s } = transmission(ids),
      order = pending.get(selected);
    const type = types[groups[selected].kind];
    const ranged = type?.sidearm && ids.some((id) => !meleeModes[id]);
    const closed = ids.some((id) => formations[id * 40 + 17] === 2);
    const locked =
      !ids.length ||
      spectator ||
      ended ||
      !!order ||
      (started && (!chance || !s.orders.includes("Hold")));
    const gun = groups[selected].kind % 11 === 3;
    const points = gun && groups[selected].sidearmId?.endsWith("bayonet");
    $("density").options[2].textContent = gun
      ? points ? "Square · bayonets" : "Square · no bayonets"
      : "Close · walk only";
    $("density").disabled = locked;
    $("density").options[2].disabled = !!ranged;
    $("density").title = gun
      ? "Hold position and let the square form. Fixed bayonets stop charging cavalry while the ranks stay steady."
      : ranged
      ? "Draw sidearms before closing ranks."
      : "Close ranks can only walk.";
    $("density").value = String(formations[ids[0] * 40 + 17] ?? 1);
    const bayonetOnly = points && ids.length && ids.every((id) => meleeModes[id]);
    $("sidearm").hidden = !type?.sidearm && !points;
    $("sidearm").disabled = locked;
    $("sidearm").title = points
      ? "The outer rank braces on all four sides. Use bayonets only to stop shooting, or resume musket fire without leaving square."
      : "";
    $("sidearm").textContent = points
      ? bayonetOnly ? "Resume fire" : "Bayonets only"
      : ranged
      ? "Draw " + type.sidearm
      : "Use " + (type?.weapon ?? "bow");
    $("pace").options[1].disabled = closed;
    if (closed) $("pace").value = "walk";
    const holding = ids.filter((id) => formations[id * 40 + 29]).length;
    for (const b of document.querySelectorAll("#orders button")) {
      const ambush = b.id === "ambush";
      const cancel = ambush && holding > 0;
      if (ambush) b.textContent = cancel ? "Cancel ambush" : "Ambush";
      b.disabled =
        spectator ||
        (!started && !ambush) ||
        ended ||
        !!order ||
        !ids.length ||
        (started &&
          (!chance || !s.orders.includes(ambush ? "Hold" : b.textContent)));
      b.setAttribute("aria-pressed", String(cancel || aim === b.textContent));
    }
    const surprised = groups[selected].ids.filter(
      (id) => formations[id * 40 + 30] > 0,
    );
    $("surprise").hidden = !surprised.length;
    if (surprised.length)
      $("surprise").textContent =
        "Ambushed · " + surprised.length + " under morale shock";
    $("info").textContent = spectator
      ? "Watching both armies"
      : !ids.length
        ? "No units can receive orders."
        : order
          ? order.action +
            " arrives in " +
            ((order.at - tick) / 30).toFixed(1) +
            " s"
          : chance
            ? delay +
              " s delay · " +
              Math.round(chance * 100) +
              "% chance of delivery. Distance and melee affect signals."
            : "Out of range. Try a courier.";
    if (spectator) {
      // Only spectators may see the opposing army's ambush plans.
      const phases = [0, 0, 0];
      for (let id = team * 160; id < (team + 1) * 160; id++) {
        const role = formations[id * 40 + 36];
        if (role >= 6 && role <= 8) phases[role - 6]++;
      }
      $("info").textContent +=
        " · " +
        armies[team] +
        " ambushes · Moving to cover " +
        phases[0] +
        " · Waiting " +
        phases[1] +
        " · Attacking " +
        phases[2];
    }
    if (ids.length) {
      const hidden = ids.filter((id) => formations[id * 40 + 24] === 6).length;
      const spotted = ids.filter((id) => formations[id * 40 + 24] === 7).length;
      $("info").textContent += " · Hidden " + hidden + "/" + ids.length;
      const ready = ids.filter((id) => contactStatus[id] & 4).length;
      const cooldown = ids.filter((id) => formations[id * 40 + 38] > 0).length;
      if (holding) $("info").textContent += " · Holding fire " + holding;
      if (ready) $("info").textContent += " · Ambush ready " + ready;
      if (cooldown) $("info").textContent += " · Ambush cooldown " + cooldown;
      if (spotted) $("info").textContent += " · Detected in cover " + spotted;
      const braced = ids.filter((id) => contactStatus[id] & 1).length;
      const charging = ids.filter((id) => contactStatus[id] & 2).length;
      const pressured = ids.reduce(
        (sum, id) => sum + (contactStatus[id] >>> 8),
        0,
      );
      if (points) {
        const guns = ids.filter((id) => !meleeModes[id]);
        const loaded = guns.filter((id) => formations[id * 40 + 9] > 0 && !formations[id * 40 + 12]);
        const reloading = guns.filter((id) => formations[id * 40 + 12] > 0);
        $("info").textContent += bayonetOnly ? " · Bayonets only" :
          (closed ? " · Four-sided defence" : " · Fixed bayonets") +
          " · " + loaded.length + "/" + guns.length + " loaded" +
          (reloading.length ? " · " + reloading.length + " reloading" : "");
      }
      if (braced) $("info").textContent += " · " + braced + " braced";
      if (charging) $("info").textContent += " · " + charging + " charging";
      if (pressured)
        $("info").textContent +=
          " · " + pressured + " troops under guard pressure";
    }
  }
  // The worker recycles each snapshot as soon as onFrame returns. Keep
  // two owned samples. Only interpolate continuous motion, never visibility,
  // casualties, commands or the state that is used by the simulation.
  const prior = new Float32Array(rawSoldiers.length);
  let sampleTick = -1,
    sampleTime = 0,
    scheduled = 0,
    presented = -1,
    duration = 34;
  let nextDraw = 0;
  function present(now) {
    scheduled = 0;
    const active = running && !ended && tick > sampleTick;
    // Pace the interpolation only. Never change the simulation clock.
    if (active && view.busy()) {
      if (now < nextDraw) {
        scheduled = requestAnimationFrame(present);
        return;
      }
      nextDraw = Math.max(now, nextDraw + 1000 / 40);
    } else nextDraw = 0;
    const t = Math.max(0, performance.now() - sampleTime) / duration;
    // Leave a short easing tail for late snapshots. Never predict a hit or
    // extrapolate through the next formation. Stop at the exact final pose.
    const u = t < 0.8 ? t : t >= 2 ? 1 : 1 - 0.2 * Math.exp(-5 * (t - 0.8));
    const at = active ? sampleTick + (tick - sampleTick) * u : tick;
    if (at > presented || !active) {
      draw(projectiles, at);
      presented = at;
    }
    if (at < tick) scheduled = requestAnimationFrame(present);
  }
  function draw(shots = projectiles, at = tick) {
    playerView(soldiers, rawSoldiers, formations, spectator ? null : team);
    if (view && at < tick) {
      const blend = (tick - at) / (tick - sampleTick);
      for (let i = 0; i < soldiers.length; i += 8) {
        if (
          soldiers[i + 4] <= 0 ||
          prior[i + 4] <= 0 ||
          prior[i + 3] !== soldiers[i + 3]
        )
          continue;
        const dx = prior[i] - soldiers[i],
          dz = prior[i + 1] - soldiers[i + 1];
        if (dx * dx + dz * dz > 16) continue;
        soldiers[i] += dx * blend;
        soldiers[i + 1] += dz * blend;
        let da = prior[i + 2] - soldiers[i + 2];
        if (Math.abs(da) > Math.PI) da -= Math.sign(da) * Math.PI * 2;
        soldiers[i + 2] += da * blend;
        if (Math.abs(prior[i + 6] - soldiers[i + 6]) < 0.2)
          soldiers[i + 6] += (prior[i + 6] - soldiers[i + 6]) * blend;
      }
    }
    if (view)
      return view.update(
        soldiers,
        new Set(spectator ? [] : groups[selected].ids),
        shots,
        at,
        formations,
        meleeModes,
      );
    ctx.drawImage(map, 0, 0);
    const ids = groups[selected].ids;
    for (let i = 0; i < 320; i++) {
      ctx.fillStyle = ids.includes(i)
        ? "#fff5bc"
        : i < 160
          ? "#87e2ff"
          : "#ff9782";
      for (let k = i * 800; k < (i + 1) * 800; k += 8) {
        if (soldiers[k + 4] <= 0) continue;
        const r = soldiers[k + 7] ? 1 : 3;
        ctx.fillRect(
          Math.round(screen(soldiers[k])) - 1,
          Math.round(screen(soldiers[k + 1])) - 1,
          r,
          r,
        );
      }
    }
  }
  function queue(action, point) {
    const ids = live(selected);
    if (!ids.length || pending.has(selected) || ended) return;
    const { chance, delay, s } = transmission(ids);
    const change = ["Spacing", "Weapon", "Ambush", "Cancel ambush"].includes(
      action,
    );
    if (change && !started) {
      deliver(selected, { action, point, success: true, recipients: ids });
      return;
    }
    if (!chance || !s.orders.includes(change ? "Hold" : action)) return;
    const roll = (Math.imul(++sequence, 2654435761) >>> 0) / 4294967296;
    pending.set(selected, {
      recipients: ids,
      run: $("pace").value === "run",
      action,
      point,
      at: tick + Math.ceil(delay * 30),
      success: roll < chance,
    });
    $("message").textContent =
      s.name + " sent to " + groups[selected].title + ".";
    aim = null;
    refresh();
  }
  function deliver(i, { action, point, success, recipients, run }) {
    const ids = live(i).filter((id) => recipients.includes(id));
    if (!ids.length || !success) {
      $("message").textContent = groups[i].title + " missed the signal.";
      return;
    }
    if (action === "Spacing")
      battle.send({ type: "density", ids, density: point });
    else if (action === "Weapon")
      battle.send({ type: "melee", ids, enabled: point });
    else if (action === "Ambush") battle.send({ type: "ambush", ids });
    else if (action === "Hold" || action === "Cancel ambush")
      battle.send({ type: "hold", ids });
    else if (action === "Attack") {
      const enemies = groups
        .flatMap((g, k) => (g.side === team ? [] : live(k)))
        .filter((id) => formations[id * 40 + 23]);
      if (!enemies.length) {
        $("message").textContent = "No visible target.";
        return;
      }
      const distance = (id) =>
        Math.hypot(
          formations[id * 40] - point.x,
          formations[id * 40 + 1] - point.z,
        );
      enemies.sort((a, b) => distance(a) - distance(b));
      battle.send({ type: "pace", ids, running: run });
      battle.send({ type: "attack", ids, target: enemies[0] });
    } else {
      const { x, z } = point ?? { x: center(ids).x, z: team ? -130 : 130 };
      battle.send({ type: "pace", ids, running: run });
      battle.send({
        type: "move",
        ids,
        x,
        z,
        columns: 10,
        facing: team ? Math.PI : 0,
        preserve: true,
      });
    }
    $("message").textContent =
      action === "Ambush"
        ? "Hold fire. Wait for Ambush ready, then use Attack."
        : groups[i].title + " received " + action + ".";
  }
  function onFrame(f) {
    if (view) {
      view.simulationCost(f.stepMs);
      const now = performance.now();
      if (f.tick > tick && presented >= 0 && f.tick - presented < 18) {
        // Start at the last displayed position, even when snapshots arrive
        // in a burst. Hidden and newly visible soldiers never share a path.
        prior.set(soldiers);
        sampleTick = presented;
        const interval = Math.min(360, Math.max(33, now - sampleTime));
        duration = Math.max(interval, duration * 0.72 + interval * 0.28);
      } else {
        presented = -1;
        sampleTick = f.tick;
        duration = 34;
      }
      sampleTime = now;
    }
    tick = f.tick;
    meleeModes = f.meleeModes;
    contactStatus = f.contactStatus;
    types = f.layout.types;
    formations.set(f.formations);
    leaders = f.leaders;
    cooldowns = f.rallySeconds;
    bands = f.resolve;
    conditions = f.rallyConditions;
    for (const order of pending.values())
      order.recipients = order.recipients.filter(
        (id) => bands[id] > 0 && bands[id] < 4,
      );
    rawSoldiers.set(f.soldiers);
    const m = f.meta;
    ended = m[0] === 2;
    if (!ended)
      for (const [i, o] of pending)
        if (tick >= o.at) {
          pending.delete(i);
          deliver(i, o);
        }
    $("eng").textContent = armies[0] + " · " + fmt(m[3]);
    $("fra").textContent = armies[1] + " · " + fmt(m[4]);
    $("clock").textContent = Math.floor(m[18]) + " / " + objective.limit + " s";
    $("score").textContent =
      armies[1] +
      " control · " +
      m[17].toFixed(1) +
      " / " +
      objective.hold +
      " s";
    $("report").textContent =
      fmt(m[2]) +
      " arrows in flight · " +
      fmt(m[5]) +
      " impacts · " +
      fmt(tick) +
      " ticks · " +
      f.dropped +
      " skipped";
    $("phase").textContent = ended
      ? [...armies.map((a) => a + " wins"), "Draw"][m[1]]
      : !started
        ? "Deployment"
        : running
          ? "In battle"
          : "Paused";
    if (ended) {
      $("play").disabled = true;
      pending.clear();
      $("message").textContent =
        $("phase").textContent + ". Reset to play again.";
    }
    if (view) projectiles.set(f.projectiles);
    if (view && running && !ended) {
      if (!scheduled) scheduled = requestAnimationFrame(present);
    } else {
      if (scheduled) cancelAnimationFrame(scheduled);
      scheduled = 0;
      draw();
    }
    refresh();
  }
  $("rally").onclick = () => battle.send({ type: "rally", side: team });
  $("leader").onclick = () => {
    const id = leaders[team];
    choose(groups.findIndex((g) => g.ids.includes(id)));
    track(false);
    if (view)
      view.focus(
        formations[id * 40],
        formations[id * 40 + 1],
        formations[id * 40 + 2],
      );
  };
  $("side").onchange = () => {
    team = +$("side").value;
    choose(first(team));
  };
  $("density").onchange = () => queue("Spacing", +$("density").value);
  $("sidearm").onclick = () =>
    queue(
      "Weapon",
      live(selected).some((id) => !meleeModes[id]),
    );
  $("signal").onchange = () => {
    aim = null;
    refresh();
  };
  $("reset").onclick = () => location.reload();
  $("watch").onclick = () => {
    if (started) return;
    spectator = true;
    $("play").click();
    if (view) track(true);
  };
  function toggleBattle() {
    if (!started) {
      started = true;
      $("watch").hidden = true;
      $("side").disabled = !spectator;
      $("signal").disabled = $("pace").disabled = spectator;
      battle.send({
        type: "begin",
        ai: spectator || team === 0,
        // The worker maps ai to side 1 and both to the side 0 controller.
        both: spectator || team === 1,
      });
      $("message").textContent = spectator
        ? "Both armies are automatic. Select either side to inspect its formations."
        : "Choose a group and an order. Use Ambush to hold fire.";
    }
    running = !running;
    battle.send({ type: "speed", value: running ? 1 : 0 });
    $("play").textContent = running ? "Pause" : "Resume";
  }
  $("play").onclick = toggleBattle;
  for (const b of document.querySelectorAll("#orders button"))
    b.onclick = () => {
      const action = b.textContent;
      aim = null;
      if (action === "Move" || action === "Attack") {
        aim = action;
        $("message").textContent =
          action === "Move"
            ? "Select a destination on the field."
            : "Select an enemy on the field.";
        refresh();
      } else queue(action);
    };
  $("focus").onclick = () => {
    const ids = live(selected);
    if (ids.length) {
      const { x, z } = center(ids);
      track(false);
      view.focus(x, z, formations[ids[Math.floor(ids.length / 2)] * 40 + 2]);
    }
  };
  let down;
  canvas.addEventListener(
    "pointerdown",
    (e) => (down = [e.clientX, e.clientY]),
  );
  canvas.onclick = (e) => {
    if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5)
      return;
    if (view && aim) {
      const p = view.pick(e);
      if (p) queue(aim, { x: p.x, z: p.z });
      return;
    }
    if (!aim) return;
    const r = canvas.getBoundingClientRect();
    queue(aim, {
      x: ((e.clientX - r.left) * 320) / r.width - 160,
      z: ((e.clientY - r.top) * 320) / r.height - 160,
    });
  };
  choose(selected);
  const battle = createBattle({
    scenario: data,
    onFrame,
    onEvent: (e) => {
      $("message").textContent = e.message;
    },
  });
  await battle.ready;
  $("watch").disabled = $("play").disabled = false;
  if (autoStart) {
    // Reset and view changes should return to deployment.
    q.delete("launch");
    const url = new URL(location.href);
    url.searchParams.delete("launch");
    history.replaceState(null, "", url);
    toggleBattle();
  } else {
    $("message").textContent =
      "Choose an army and press Start. The selected group appears in cream.";
  }
}
