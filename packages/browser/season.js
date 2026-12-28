// Game approximations at the middle of each month. No weather or soil inference.
export const months =
  "January February March April May June July August September October November December".split(
    " ",
  );
const grasses = { meadow: 1, steppe: 0.74, alpine: 0.48, pasture: 0.36 };
const crops = {
  winter: [3, 7, 8],
  spring: [4.5, 8, 9],
  late: [5.5, 9, 10],
  fallow: null,
};
const clamp = (x) => Math.min(1, Math.max(0, x));
const rise = (x, a, b) => clamp((x - a) / (b - a));
export function settings(data, query = new URLSearchParams(), date = "") {
  const g = data.geography;
  const alpine = data.region === "Alpine pass",
    snow = data.region === "Snowfields";
  const month = months.findIndex((m) => date.includes(m)) + 1;
  const opts = {
    month: month || (g?.battle === "agincourt" ? 10 : snow ? 1 : 7),
    latitude: g?.latitude ?? (snow ? 62 : alpine ? 46 : 48),
    elevation: g?.centerM ?? (alpine ? 1450 : 0),
    grass: alpine ? "alpine" : "meadow",
    crop: "winter",
    ...data.season,
  };
  for (const key of ["month", "latitude", "elevation", "grass", "crop"])
    if (query.has(key))
      opts[key] = ["grass", "crop"].includes(key)
        ? query.get(key)
        : Number(query.get(key));
  validateSeason(opts);
  return opts;
}
function validateSeason(s) {
  if (
    !Number.isInteger(s.month) ||
    s.month < 1 ||
    s.month > 12 ||
    !Number.isFinite(s.latitude) ||
    Math.abs(s.latitude) > 90 ||
    !Number.isFinite(s.elevation) ||
    s.elevation < -500 ||
    s.elevation > 9000 ||
    !Object.hasOwn(grasses, s.grass) ||
    !Object.hasOwn(crops, s.crop)
  )
    throw Error("Invalid growing season");
}

export function growth(s, elevation = s.elevation) {
  const m = 1 + ((s.month - 1 + (s.latitude < 0 ? 6 : 0)) % 12);
  const altitude = Math.max(0, elevation);
  const zone = Math.abs(s.latitude) + altitude / 120;
  const cold = rise(zone, 22, 44);
  const delay = Math.max(-1.25, Math.min(2.5, (zone - 48) / 13));
  const spring = 4 + delay,
    fall = 10 - delay * 0.72;
  const viable = 1 - rise(zone, 68, 85);
  const leaf =
    (1 -
      cold +
      cold *
        rise(m, spring - 0.7, spring + 1) *
        (1 - rise(m, fall - 0.25, fall + 1.15))) *
    viable;
  const autumn =
    cold * rise(m, fall - 1.6, fall) * (1 - rise(m, fall + 0.3, fall + 1.45));
  // Dry stems persist after leaf fall. Higher fields have a shorter growing period.
  const summer =
    rise(m, spring - 1, spring + 2) * (1 - rise(m, fall + 0.25, fall + 2.25));
  const grass =
    grasses[s.grass] *
    (1 - 0.34 * rise(altitude, 300, 2400)) *
    (1 - cold * 0.82 * (1 - summer)) *
    viable;
  const cycle = crops[s.crop];
  let crop = 0,
    stage = "Fallow";
  if (cycle) {
    const [start, peak, end] = cycle.map((n) => n + delay);
    const progress = rise(m, start, peak);
    const harvest = Math.min(end, fall + 0.5);
    if (viable < 0.35 || harvest <= start) stage = "Dormant";
    else if (m >= harvest) {
      stage = "Stubble";
      crop = 0.12;
    } else if (!progress) {
      stage = s.crop === "winter" ? "Overwintering" : "Seedbed";
      crop = s.crop === "winter" ? 0.1 : 0.02;
    } else {
      stage =
        progress >= 0.92 ? "Ripe" : progress > 0.45 ? "Growing" : "Seedling";
      crop = progress * viable;
    }
  }
  return {
    leaf,
    autumn,
    grass,
    crop,
    stage,
    dry: Math.max(autumn, cold * (1 - leaf)),
    reeds: 0.36 + 0.64 * summer * cold + 0.64 * (1 - cold),
  };
}
export function localGrowth(data) {
  const s = settings(data);
  const levels = new Map(),
    scale = (data.geography?.widthM ?? 320) / 320;
  return (y) => {
    const level = Math.round((s.elevation + y * scale) / 5) * 5;
    if (!levels.has(level)) levels.set(level, growth(s, level));
    return levels.get(level);
  };
}
export function cover(code, p, style) {
  if (code === "o") return p.leaf < 0.45 ? "-" : "o";
  if (code === "f") {
    if (style === "coniferous") return "f";
    if (p.leaf < 0.2 && style === "deciduous") return "B";
    return p.leaf < 0.65 ? "o" : "f";
  }
  if (
    (code === "q" && p.grass >= 0.64) ||
    (code === "c" && p.crop >= 0.74) ||
    (code === "e" && p.reeds >= 0.65)
  )
    return "q";
  return "-";
}
export function bakeCover(data, heightAt) {
  const at = localGrowth(data);
  return data.ground.map((row, j) =>
    row.replace(/[a-z]/g, (c, i) =>
      "foqce".includes(c)
        ? cover(c, at(heightAt(data, i - 160, j - 160)), data.forestStyle)
        : "-",
    ),
  );
}

// Both browser hosts apply changes through a reload so simulation and graphics
// start with exactly the same cover grid.
export function calendar(button, s, relief = false, forest) {
  const dialog = document.createElement("dialog");
  dialog.id = "growing-season";
  dialog.style.cssText =
    "background:#152521;color:#f8ecd5;border:1px solid #6b796b;border-radius:10px;padding:24px;width:min(410px,94vw);font:15px/1.5 system-ui";
  dialog.innerHTML = `<form><strong style="font:24px Georgia;color:#efd29e;margin:0">Growing season</strong>
    <p>Estimated vegetation at the map centre</p>
    <label>Month <select name="month"></select></label>
    <label>Latitude (°) <input name="latitude" type="number" step="any" min="-90" max="90" required></label>
    <label>Elevation (m) <input name="elevation" type="number" step="any" min="-500" max="9000" required></label>
    <label>Grass <select name="grass"><option value="meadow">Meadow</option><option value="steppe">Steppe</option><option value="alpine">Alpine</option><option value="pasture">Grazed pasture</option></select></label>
    <label>Crop <select name="crop"><option value="winter">Winter grain</option><option value="spring">Spring grain</option><option value="late">Late grain</option><option value="fallow">Fallow</option></select></label>
    ${forest ? '<label>Woodland <select name="forest"><option value="auto">Local mix</option><option value="sparse">Sparse</option><option value="dense">Dense</option><option value="deciduous">Oak</option><option value="coniferous">Spruce</option></select></label>' : ""}
    <p><output></output></p>
    <p style="font-size:13px;color:#bfccc0"></p>
    <button type="submit">Apply and reload</button> <button type="button">Cancel</button></form>`;
  document.body.append(dialog);
  const form = dialog.querySelector("form");
  const fields = form.elements;
  months.forEach((m, i) => fields.month.add(new Option(m, i + 1)));
  for (const label of form.querySelectorAll("label")) {
    label.style.cssText =
      "display:flex;align-items:center;justify-content:space-between;margin:6px 0";
    const input = label.lastElementChild;
    input.style.cssText =
      "background:#30403e;border:1px solid #65746b;border-radius:4px;padding:7px;color:#fff;width:56%;font:inherit";
    input.value = input.name === "forest" ? forest : s[input.name];
  }
  const get = () => settings({}, new URLSearchParams(new FormData(form)));
  form.oninput = () => {
    if (!form.checkValidity()) return;
    const p = growth(get());
    form.querySelector("output").textContent =
      "Deciduous canopy " +
      Math.round(p.leaf * 100) +
      "% · " +
      (p.autumn > 0.3 && p.leaf > 0.1 ? "Autumn colour · " : "") +
      "Grass height " +
      Math.round(p.grass * 100) +
      "% of a full meadow · " +
      p.stage +
      (relief
        ? ""
        : " · " +
          (cover("o", p) === "-"
            ? "Sparse woods give no cover"
            : "Sparse woods give cover"));
  };
  form.querySelector("p:last-of-type").textContent = relief
    ? "This map shows elevation and evidence only. Seasonal estimates do not establish historic land use."
    : "Use negative latitude south of the equator. Changing the season restarts the scenario. Snow and rain use separate settings.";
  button.textContent =
    months[s.month - 1].slice(0, 3) +
    " · " +
    Math.abs(s.latitude).toFixed(1) +
    "°" +
    (s.latitude < 0 ? "S" : "N");
  button.onclick = () => {
    form.oninput();
    dialog.showModal();
  };
  form.querySelector('button[type="button"]').onclick = () => dialog.close();
  form.onsubmit = (e) => {
    e.preventDefault();
    const q = new URLSearchParams(location.search);
    for (const [k, v] of new FormData(form)) q.set(k, v);
    location.search = q;
  };
}
