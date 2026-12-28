import { validDefenses, equipment, burden } from "./defenses";
import { byKey, validKit } from "./weapons";
import { BattleAudio } from "./battle-audio";
import {
  PER_SIDE,
  PER_UNIT,
  FORMATIONS,
  SOLDIERS as CAPACITY_SOLDIERS,
  META_OFFSET as CAPACITY_META,
} from "../../../packages/protocol";
import { formationDestinations } from "../../../packages/protocol/layout";
import * as THREE from "three/webgpu";
import {
  UNIT_TYPES,
  SHIELDS,
  defaultShield,
  UNIT_OFFSET as U,
  UNIT_STRIDE as S,
  META_OFFSET as M,
  WEATHER_OFFSET as W,
  type Command,
  type Snapshot,
  type Replay,
} from "../../../packages/protocol";
import { TERRAIN, terrainAt } from "./terrain-layer";
const costs = UNIT_TYPES.map((s) => s.cost);
const $ = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const download = (name: string, value: unknown) => {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
export function wireGameUI(host: {
  state: () => Float32Array | null;
  selection: () => number[];
  send: (c: Command) => void;
  scene: THREE.Scene;
  height: (x: number, z: number) => number;
  quality: (value: string) => void;
  select: (ids: number[]) => void;
}) {
  const toggle = document.createElement("button");
  toggle.id = "game-tools-toggle";
  toggle.textContent = "Battle tools";
  document.querySelector(".toolbar")!.append(toggle);
  const panel = document.createElement("aside");
  panel.id = "game-tools";
  panel.className = "panel hidden";
  panel.setAttribute("aria-label", "Battle tools");
  panel.innerHTML = `<button id="tools-close">Close tools</button><h2>ORDERS AND FEEDBACK</h2>
  <label>Ground order<select id="ground-order"><option value="0">Move</option><option value="1">Attack-move</option></select></label><button id="guard-order">Guard position</button><button id="skirmish-order">Skirmish</button>
  <label><input id="preserve-group" type="checkbox"> Keep relative positions and facing</label><label><input id="group-pace" type="checkbox"> Match group pace</label><p id="morale-feedback" aria-live="polite"></p><p id="extended-feedback" role="status">Select a formation.</p><p id="preview-feedback"></p>
  <h2>SAVE AND REPLAY</h2><button id="save-battle">Export battle replay</button><label>Load replay<input id="load-battle" type="file" accept=".json"></label><label>Replay timeline<input id="replay-timeline" type="range" min="0" max="0" value="0"></label><span id="replay-time"></span><button id="take-control">Take control at this point</button><p>Load a replay from the same game build. Seek to a point, then take control to continue the saved battle.</p><div id="event-timeline"></div>
  <h2>ARMIES</h2><label>Shield size<select id="shield-size">${SHIELDS.map((s, i) => `<option value="${i}">${s.name}</option>`).join("")}</select></label><button id="apply-shield">Equip selected units</button><p id="shield-effects"></p><label>Budget per army<select id="army-budget"><option value="0">Sandbox: no limit</option>${[1600, 2000, 2400].map((base) => `<option value="${(base * PER_SIDE) / 10}">${(base * PER_SIDE) / 10}</option>`).join("")}</select></label><p id="army-cost"></p><button id="save-roster">Save both armies</button><button id="load-roster">Restore saved armies</button><label>Battle seed<input id="battle-seed" type="number" min="1" max="4294967295" value="123456789"></label><button id="apply-seed">Use seed</button>
  <h2>WEATHER PLAN</h2><label>Change after battle second<input id="weather-time" type="number" min="1" max="899" value="120"></label><label>Preset<select id="weather-plan"><option value="clear">Clear</option><option value="rain">Rain and wind</option><option value="fog">Thick fog</option><option value="snow">Snow</option></select></label><button id="schedule-weather">Schedule change</button><button id="clear-weather-plan">Clear plan</button><p id="weather-plan-status"></p>
  <h2>DISPLAY AND SOUND</h2><label>Quality<select id="quality"><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></label><label>Interface size<select id="ui-size"><option value="1">Normal</option><option value="1.15">Large</option><option value="1.3">Extra large</option></select></label><label><input id="reduce-motion" type="checkbox"> Reduce motion and effects</label><label><input id="team-patterns" type="checkbox"> High-contrast team markers</label><label><input id="sound-enabled" type="checkbox"> Enable sound</label><label>Volume<input id="sound-volume" type="range" min="0" max="1" step="0.05" value="0.25"></label>
  <h2>CONTROLS AND TRAINING</h2><label>Hold key<input id="hold-key" maxlength="1" value="h"></label><label>Pause key<input id="pause-key" maxlength="1" value="p"></label><button id="tutorial-start">Start tactical tutorial</button><p id="tutorial-text"></p><button id="tutorial-next">Next lesson</button>
  <h2>BATTLE ANALYSIS</h2><button id="report-export">Export battle report</button><div id="extended-report"></div>`;
  document.body.append(panel);
  toggle.onclick = () => panel.classList.toggle("hidden");
  $("tools-close").onclick = () => panel.classList.add("hidden");
  let defenseKeys: number[] = [];
  let weaponKeys: number[] = [];
  let shieldSizes: number[] = [];
  let detail: number[] = [],
    last: Float32Array | null = null,
    replaying = false,
    lastNotice = 0;
  const battleAudio = new BattleAudio(() => ({
    enabled: $<HTMLInputElement>("sound-enabled").checked,
    volume: Number($<HTMLInputElement>("sound-volume").value),
  }));
  let audio: AudioContext | null = null;
  let plans: { time: number; name: string; weather: number[] }[] = [];
  const history: { second: number; text: string }[] = [];
  const lessons = [
    "Select a unit card. The inspector shows its equipment and condition.",
    "Choose Walk, then right-click open ground. Running spends stamina.",
    "Choose Close density and Hold. Wait for formation readiness before contact.",
    "Choose Attack-move and right-click beyond the enemy. The unit engages threats on its route.",
    "Guard keeps a unit in place. Skirmish lets a missile unit withdraw from close threats.",
    "Move scouts into suitable cover. The preview explains the cover rules.",
    "Save a replay after a battle. Load it and seek to inspect a decision.",
  ];
  let lesson = -1;
  const showLesson = () => {
    document
      .querySelectorAll(".tutorial-focus")
      .forEach((el) => el.classList.remove("tutorial-focus"));
    const targets = [
      ".cards",
      "#walk",
      "#density",
      "#ground-order",
      "#guard-order",
      "#preview-feedback",
      "#save-battle",
    ];
    const target = document.querySelector(targets[lesson] ?? "#tutorial-text");
    target?.classList.add("tutorial-focus");
    $("tutorial-text").textContent =
      `${Math.min(lesson + 1, lessons.length)}/${lessons.length}: ` +
      (lessons[lesson] ?? "Training complete. Try a battle with a saved army.");
    $("tutorial-text").scrollIntoView({ block: "nearest" });
  };
  $("tutorial-start").onclick = () => {
    lesson = 0;
    showLesson();
  };
  $("tutorial-next").onclick = () => {
    lesson++;
    showLesson();
  };
  const notice = (text: string) => {
    $("status").textContent = text;
  };
  const addEvent = (text: string, second: number) => {
    history.push({ second, text });
    if (history.length > 200) history.shift();
    $("event-timeline").textContent = history
      .slice(-8)
      .map((e) => `${e.second.toFixed(0)}s: ${e.text}`)
      .join("\n");
    notice(text);
  };
  function tone(frequency: number, length = 0.12) {
    if (!$<HTMLInputElement>("sound-enabled").checked) return;
    audio ??= new AudioContext();
    void audio.resume();
    const osc = audio.createOscillator(),
      gain = audio.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(frequency, audio.currentTime);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(30, frequency * 0.3),
      audio.currentTime + length,
    );
    gain.gain.setValueAtTime(
      Number($<HTMLInputElement>("sound-volume").value) * 0.15,
      audio.currentTime,
    );
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + length);
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + length);
  }
  $("sound-enabled").onchange = () => tone(440);
  $("guard-order").onclick = () =>
    host.send({
      type: "directive",
      ids: host.selection(),
      mode: 2,
      x: 0,
      z: 0,
    });
  $("skirmish-order").onclick = () =>
    host.send({
      type: "directive",
      ids: host.selection(),
      mode: 3,
      x: 0,
      z: 0,
    });
  $("save-battle").onclick = () => host.send({ type: "save-replay" });
  $("load-battle").onchange = async () => {
    try {
      const f = $<HTMLInputElement>("load-battle").files?.[0];
      if (!f) return;
      if (f.size > 20_000_000) throw new Error("Replay file is too large.");
      host.send({ type: "load-replay", replay: JSON.parse(await f.text()) });
    } catch (e) {
      notice(String(e));
    }
  };
  $("replay-timeline").onchange = () =>
    host.send({
      type: "seek",
      frame: Number($<HTMLInputElement>("replay-timeline").value),
    });
  $("take-control").onclick = () => host.send({ type: "take-control" });
  $("apply-shield").onclick = () =>
    host.send({
      type: "shield",
      ids: host.selection(),
      size: Number($<HTMLSelectElement>("shield-size").value),
    });
  const showShield = () => {
    const q = Number($<HTMLSelectElement>("shield-size").value),
      s = SHIELDS[q];
    $("shield-effects").textContent =
      `${s.name}: +${s.armor} armor, ${Math.round(s.arrow * 100)}% less frontal arrow damage, ${Math.round((1 - s.speed) * 100)}% less speed. ${q >= 2 ? "Close, settled ranks form a shield wall with 50% more frontal arrow protection." : "Cannot form a shield wall."} Changes apply during deployment.`;
  };
  $("shield-size").onchange = showShield;
  showShield();
  $("save-roster").onclick = () => {
    const s = host.state();
    if (!s) return;
    try {
      localStorage.setItem(
        "fieldwork-roster",
        JSON.stringify(
          Array.from({ length: FORMATIONS }, (_, i) => ({
            kind: s[U + i * S + 5],
            count: s[U + i * S + 34],
            defenses: equipment(defenseKeys, i).map((d) => d?.id ?? null),
            weaponId: byKey.get(weaponKeys[2 * i])?.id,
            sidearmId: byKey.get(weaponKeys[2 * i + 1])?.id,
            shield: shieldSizes[i] ?? defaultShield(s[U + i * S + 5]),
          })),
        ),
      );
      notice("Both armies saved.");
    } catch {
      notice("The browser could not save these armies.");
    }
  };
  $("load-roster").onclick = () => {
    try {
      const s = host.state();
      if (!s || s[M] !== 0)
        throw new Error("Restore armies during deployment.");
      const saved = JSON.parse(
        localStorage.getItem("fieldwork-roster") ?? "null",
      );
      const roster = Array.isArray(saved)
        ? saved.map((n) =>
            typeof n === "number"
              ? {
                  kind: n,
                  shield:
                    Number.isInteger(n) && n >= 0 && n < UNIT_TYPES.length
                      ? defaultShield(n)
                      : 0,
                }
              : n,
          )
        : saved;
      if (
        !Array.isArray(roster) ||
        roster.length !== FORMATIONS ||
        !roster.every(
          (n) =>
            n &&
            Number.isInteger(n.kind) &&
            n.kind >= 0 &&
            n.kind < UNIT_TYPES.length &&
            (n.count === undefined ||
              (Number.isInteger(n.count) &&
                n.count >= 1 &&
                n.count <= UNIT_TYPES[n.kind].count)) &&
            (n.defenses === undefined || validDefenses(n.defenses)) &&
            validKit(n.kind, n.weaponId, n.sidearmId) &&
            Number.isInteger(n.shield) &&
            n.shield >= 0 &&
            n.shield <= 3,
        )
      )
        throw new Error("No valid saved armies.");
      roster.forEach(
        ({ kind, shield, count, weaponId, sidearmId, defenses }, id) => {
          host.send({
            type: "configure",
            ids: [id],
            kind,
            count,
            weaponId,
            sidearmId,
          });
          host.send({ type: "shield", ids: [id], size: shield });
          if (defenses?.some(Boolean))
            host.send({ type: "protection", ids: [id], defenses });
        },
      );
    } catch (e) {
      notice(String(e));
    }
  };
  $("apply-seed").onclick = () => {
    const seed = Number($<HTMLInputElement>("battle-seed").value);
    if (
      host.state()?.[M] === 0 &&
      Number.isInteger(seed) &&
      seed > 0 &&
      seed <= 4294967295
    )
      host.send({ type: "seed", seed });
    else notice("Set a valid seed during deployment.");
  };
  $("schedule-weather").onclick = () => {
    const time = Number($<HTMLInputElement>("weather-time").value),
      name = $<HTMLSelectElement>("weather-plan").value;
    const presets: Record<string, number[]> = {
      clear: [0, 0, 0, 0, 1],
      rain: [2, 2, 0, 0, 1],
      fog: [0, 0, 3, 0, 1],
      snow: [0, 1, 1, 2, 1],
    };
    if (Number.isInteger(time) && time > 0 && time < 900) {
      plans.push({ time, name, weather: presets[name] });
      plans.sort((a, b) => a.time - b.time);
    }
  };
  $("clear-weather-plan").onclick = () => {
    plans = [];
  };
  for (const id of [
    "quality",
    "ui-size",
    "reduce-motion",
    "team-patterns",
    "hold-key",
    "pause-key",
  ]) {
    try {
      const stored = localStorage.getItem("fieldwork-" + id);
      if (stored !== null) {
        const el = $<HTMLInputElement>(id);
        if (el.type === "checkbox") el.checked = stored === "true";
        else el.value = stored;
      }
    } catch {}
    $(id).onchange = () => {
      const el = $<HTMLInputElement>(id);
      try {
        localStorage.setItem(
          "fieldwork-" + id,
          el.type === "checkbox" ? String(el.checked) : el.value,
        );
      } catch {}
      settings();
    };
  }
  function settings() {
    host.quality($<HTMLSelectElement>("quality").value);
    document.documentElement.style.setProperty(
      "--ui-scale",
      $<HTMLSelectElement>("ui-size").value,
    );
    document.body.classList.toggle(
      "reduced-motion",
      $<HTMLInputElement>("reduce-motion").checked,
    );
    document.body.classList.toggle(
      "team-patterns",
      $<HTMLInputElement>("team-patterns").checked,
    );
  }
  settings();
  window.addEventListener("keydown", (e) => {
    if (
      (e.target as HTMLElement)?.matches("input,select,textarea,button") ||
      e.repeat
    )
      return;
    if (
      e.key.toLowerCase() ===
      $<HTMLInputElement>("hold-key").value.toLowerCase()
    ) {
      host.send({ type: "hold", ids: host.selection() });
      e.preventDefault();
    }
    if (
      e.key.toLowerCase() ===
      $<HTMLInputElement>("pause-key").value.toLowerCase()
    ) {
      document
        .querySelector<HTMLButtonElement>(
          document
            .querySelector('[data-speed="0"]')
            ?.classList.contains("active")
            ? '[data-speed="1"]'
            : '[data-speed="0"]',
        )
        ?.click();
      e.preventDefault();
    }
  });
  $("report-export").onclick = () =>
    download("battle-report.json", { units: reportRows(), events: history });
  function reportRows() {
    const s = host.state();
    return s
      ? Array.from({ length: FORMATIONS }, (_, id) => {
          const b = U + id * S,
            d = id * 12;
          return {
            id,
            type: UNIT_TYPES[s[b + 5]].name,
            shield: SHIELDS[shieldSizes[id] ?? defaultShield(s[b + 5])].name,
            starting: s[b + 34],
            living: s[b + 6],
            kills: s[b + 33],
            damage: Math.round(detail[d + 7] ?? 0),
            received: Math.round(detail[d + 8] ?? 0),
            friendlyDamage: Math.round(detail[d + 9] ?? 0),
            ammoLeft: s[b + 9],
            shockSeconds: Math.round(detail[d + 10] ?? 0),
            routedAtSeconds: (detail[d + 11] ?? 0) / 30,
          };
        }).filter(
          (row) =>
            row.id < PER_SIDE || s[M] === 2 || s[U + row.id * S + 23] > 0,
        )
      : [];
  }
  const preview = new THREE.LineSegments(
    new THREE.BufferGeometry(),
    new THREE.LineBasicMaterial({ color: "#d8f28a", depthTest: false }),
  );
  host.scene.add(preview);
  const zone = new THREE.Line(
    new THREE.BufferGeometry(),
    new THREE.LineBasicMaterial({ color: "#f4db79", depthTest: false }),
  );
  host.scene.add(zone);
  zone.visible = false;
  let zoneMode = -1;
  function command(c: Command): Command | null {
    if (["move", "attack", "hold", "directive", "rally"].includes(c.type))
      battleAudio.play("order");
    const s = host.state();
    if (c.type === "begin" && s) {
      const budget = Number($<HTMLSelectElement>("army-budget").value);
      const totals = [0, 0];
      for (let i = 0; i < FORMATIONS; i++)
        totals[Math.floor(i / PER_SIDE)] +=
          costs[s[U + i * S + 5]] +
          SHIELDS[shieldSizes[i] ?? defaultShield(s[U + i * S + 5])].cost -
          SHIELDS[defaultShield(s[U + i * S + 5])].cost;
      if (budget && totals.some((n) => n > budget)) {
        notice(
          "An army exceeds the selected budget. Change its roster before starting.",
        );
        return null;
      }
    }
    if (c.type === "load-replay") {
      last = null;
      history.length = 0;
      if (Array.isArray(c.replay?.notes))
        history.push(
          ...c.replay.notes
            .slice(-200)
            .filter(
              (e) => Number.isFinite(e.second) && typeof e.text === "string",
            ),
        );
      else if (Array.isArray(c.replay?.events))
        for (const event of c.replay.events.slice(-200)) {
          if (
            Number.isFinite(event.frame) &&
            typeof event.command?.type === "string"
          )
            history.push({
              second: event.frame / 30,
              text: event.command.type,
            });
        }
      $("event-timeline").textContent = history
        .map((e) => `${e.second.toFixed(1)}s: ${e.text}`)
        .join("\n");
    }
    if (c.type === "seek") last = null;
    if (c.type === "reset") {
      last = null;
      history.length = 0;
      plans = [];
      preview.visible = false;
    }
    if (c.type === "move") {
      if ($<HTMLSelectElement>("ground-order").value === "1")
        return {
          ...c,
          type: "directive",
          mode: 1,
          preserve: $<HTMLInputElement>("preserve-group").checked,
          matchPace: $<HTMLInputElement>("group-pace").checked,
        };
      return {
        ...c,
        preserve: $<HTMLInputElement>("preserve-group").checked,
        matchPace: $<HTMLInputElement>("group-pace").checked,
      };
    }
    return c;
  }
  let previewRequest = 0;
  const pathLine = new THREE.Line(
    new THREE.BufferGeometry(),
    new THREE.LineBasicMaterial({ color: "#faf3ab", depthTest: false }),
  );
  host.scene.add(pathLine);
  let previewGoal = { id: -1, x: 0, z: 0 };
  function path(data: { id: number; x: number; z: number; points: number[] }) {
    if (
      data.id !== previewGoal.id ||
      Math.hypot(data.x - previewGoal.x, data.z - previewGoal.z) > 1
    )
      return;
    const s = host.state();
    if (!s) return;
    const points = [
      new THREE.Vector3(
        s[U + data.id * S],
        host.height(s[U + data.id * S], s[U + data.id * S + 1]) + 1,
        s[U + data.id * S + 1],
      ),
    ];
    for (let i = 0; i < data.points.length; i += 2)
      points.push(
        new THREE.Vector3(
          data.points[i],
          host.height(data.points[i], data.points[i + 1]) + 1,
          data.points[i + 1],
        ),
      );
    pathLine.geometry.dispose();
    pathLine.geometry = new THREE.BufferGeometry().setFromPoints(points);
    pathLine.visible = data.points.length > 0;
    if (!data.points.length)
      $("preview-feedback").textContent += " No route to this position.";
  }
  function hover(x: number, z: number, facing = 0, width?: number) {
    const s = host.state(),
      ids = host.selection();
    if (!s || !ids.length) {
      preview.visible = false;
      pathLine.visible = false;
      return;
    }
    const points: THREE.Vector3[] = [];
    const columns = width ?? Number($<HTMLInputElement>("width").value);
    const destinations = formationDestinations(s, {
      ids,
      x,
      z,
      facing,
      columns,
      preserve: $<HTMLInputElement>("preserve-group").checked,
    });
    if (performance.now() - previewRequest > 150 && destinations.length) {
      const first = destinations[0];
      previewGoal = { id: first.id, x: first.x, z: first.z };
      host.send({ type: "preview", ...previewGoal });
      previewRequest = performance.now();
    }
    const messages: string[] = [];
    for (const p of destinations) {
      const b = U + p.id * S,
        type = UNIT_TYPES[s[b + 5]],
        spacing = type.spacing * [1.5, 1, 0.76][s[b + 17]],
        width = p.columns * spacing,
        depth = Math.ceil(s[b + 6] / p.columns) * spacing;
      const world = (dx: number, dz: number) => {
        const x = p.x + dx * Math.cos(p.facing) + dz * Math.sin(p.facing),
          z = p.z - dx * Math.sin(p.facing) + dz * Math.cos(p.facing);
        return new THREE.Vector3(x, host.height(x, z) + 0.8, z);
      };
      const corners = [
        [-width / 2, -depth / 2],
        [width / 2, -depth / 2],
        [width / 2, depth / 2],
        [-width / 2, depth / 2],
      ];
      for (let n = 0; n < 4; n++)
        for (const [dx, dz] of [corners[n], corners[(n + 1) % 4]])
          points.push(world(dx, dz));
      points.push(world(0, 0), world(0, -depth / 2 - 5));
      // Show the final soldier slots, including the last partial rank.
      for (let n = 0; n < s[b + 6]; n++) {
        const dx = ((n % p.columns) - (p.columns - 1) / 2) * spacing;
        const dz =
          (Math.floor(n / p.columns) -
            (Math.ceil(s[b + 6] / p.columns) - 1) / 2) *
          spacing;
        points.push(world(dx - 0.22, dz), world(dx + 0.22, dz));
      }
      const samples = [
        world(0, 0),
        ...corners.map(([dx, dz]) => world(dx, dz)),
      ];
      const covers = samples.map((q) => terrainAt(q.x, q.z));
      const t = covers[0];
      const blocked =
        type.category === "cavalry" && covers.some((t) => t?.blocked_cavalry);
      const weight = burden(defenseKeys, p.id);
      const load = !equipment(defenseKeys, p.id)[0]
        ? type.load
        : weight >= 9 ? "heavy" : weight >= 5 ? "medium" : "light";
      const thick = covers.every((t) => t === TERRAIN.types[0]);
      const canWalk = load !== "heavy" &&
        (thick || (load === "light" && type.hiding === "light_infantry"));
      const eligible = covers.every(
        (t) =>
          !!t &&
          (load !== "heavy" || thick) &&
          (load !== "medium" || t.forest || t === TERRAIN.types[3]) &&
          (type.hiding === "light_infantry"
            ? t.light
            : type.hiding === "infantry"
              ? t.infantry
              : type.hiding === "cavalry"
                ? t.cavalry
                : false),
      );
      messages.push(
        `${type.name}: ${blocked ? "formation overlaps restricted ground" : (t?.name ?? "open ground")}. ${eligible ? "At least 90% of the troops need this cover." : "The footprint does not have continuous hiding cover."} ${s[b + 16] ? "Running reveals troops." : eligible ? (canWalk ? "Walking can keep this unit hidden." : "This unit must stop to hide here.") : ""}`,
      );
    }
    preview.geometry.dispose();
    preview.geometry = new THREE.BufferGeometry().setFromPoints(points);
    preview.visible = true;
    $("preview-feedback").textContent = messages.join(" ");
  }
  function snapshot(data: Snapshot) {
    detail = data.controls;
    defenseKeys = data.defenseKeys;
    weaponKeys = data.weaponKeys;
    shieldSizes = data.shieldSizes;
    document
      .querySelectorAll<HTMLSelectElement>("[data-shield]")
      .forEach((el) => {
        if (document.activeElement !== el)
          el.value = String(shieldSizes[Number(el.dataset.shield)]);
        el.disabled = host.state()?.[M] !== 0;
      });
    $<HTMLButtonElement>("apply-shield").disabled =
      host.state()?.[M] !== 0 || !host.selection().length;
    replaying = data.replaying;
    const s = host.state();
    if (!s) return;
    const second = s[M + 18];
    if (zoneMode !== s[M + 15]) {
      zoneMode = s[M + 15];
      zone.visible = [2, 3, 4].includes(zoneMode);
      const z = zoneMode === 4 ? 125 : -120;
      zone.geometry.dispose();
      zone.geometry = new THREE.BufferGeometry().setFromPoints(
        Array.from({ length: 65 }, (_, i) => {
          const x = -160 + i * 5;
          return new THREE.Vector3(x, host.height(x, z) + 1, z);
        }),
      );
    }
    $<HTMLInputElement>("replay-timeline").max = String(data.replayLength);
    if (document.activeElement !== $("replay-timeline"))
      $<HTMLInputElement>("replay-timeline").value = String(data.replayFrame);
    $("replay-time").textContent =
      `${(data.replayFrame / 30).toFixed(1)}s${replaying ? " · replay" : ""}`;
    const totals = [0, 0];
    for (let i = 0; i < FORMATIONS; i++)
      totals[Math.floor(i / PER_SIDE)] +=
        costs[s[U + i * S + 5]] +
        SHIELDS[shieldSizes[i] ?? defaultShield(s[U + i * S + 5])].cost -
        SHIELDS[defaultShield(s[U + i * S + 5])].cost;
    $("army-cost").textContent =
      `Allied ${totals[0]} · Enemy ${totals[1]} points`;
    const id = host.selection()[0];
    if (id !== undefined) {
      const b = U + id * S,
        d = id * 12;
      const factors = data.morale.slice(id * 8, id * 8 + 8);
      const labels = [
        "Training",
        "Command support",
        "Casualties",
        "Fatigue",
        "Shock",
        "Flank pressure",
        "Nearby routs",
        "Recent losses",
      ];
      const advice =
        factors[1] === -18
          ? "The command banner is lost. Reduce the other morale penalties."
          : s[b + 10] === 6
            ? s[b + 7] <= 5 || s[b + 6] < s[b + 34] * 0.18
              ? "Shattered troops cannot rally."
              : s[b + 8] >= 85
                ? "Too exhausted to rally."
                : "Use Rally near the command banner when the area is clear."
            : factors[5] < 0
              ? "Turn to face the threat and bring support."
              : factors[4] < -5 || factors[7] < -5
                ? "Leave enemy fire and allow time to recover."
                : factors[3] < -5
                  ? "Stop in a safe position to recover stamina."
                  : factors[1] <= 0
                    ? "Move near the command banner for support."
                    : "Keep the flanks secure.";
      $("morale-feedback").textContent =
        `Morale ${Math.round(s[b + 7])}. ${factors
          .map((v, i) =>
            Math.abs(v) >= 0.5
              ? `${labels[i]} ${v >= 0 ? "+" : ""}${Math.round(v)}`
              : "",
          )
          .filter(Boolean)
          .join(" · ")}. ${advice}`;
      const reasons = [
        "Order active",
        "Shot blocked: terrain or friendly troops",
        "Low stamina: walk or rest",
        "Route recovery: checking another approach",
      ];
      $("extended-feedback").textContent =
        `${["Direct order", "Attack-move", "Guard", "Skirmish"][detail[d] ?? 0]}. ${reasons[detail[d + 3] ?? 0]}. Charge run-up ${Math.round(detail[d + 5] ?? 0)}/8. Shock ${Math.round(detail[d + 6] ?? 0)}. Fatigue ${Math.round(s[b + 8])}%. Formation ${Math.round(s[b + 18] * 100)}% ready. Flank pressure ${Math.round(s[b + 32])}.`;
    }
    if (id === undefined) $("morale-feedback").textContent = "";
    $("weather-plan-status").textContent =
      plans
        .map((p) => `${p.name} in ${Math.max(0, Math.ceil(p.time - second))}s`)
        .join(" · ") || "No weather changes scheduled.";
    if (s[M] === 1 && !replaying) {
      while (plans[0]?.time <= second) {
        const p = plans.shift()!;
        const [rain, wind, fog, snow, direction] = p.weather;
        host.send({ type: "weather", rain, wind, fog, snow, direction });
        addEvent(`Weather changes to ${p.name}.`, second);
      }
    }
    if (last && s[M] === 1 && !replaying) {
      for (let i = 0; i < PER_SIDE; i++) {
        const b = U + i * S;
        if (s[b + 10] === 6 && last[b + 10] !== 6) {
          addEvent(`Formation ${i + 1} is routing.`, second);
          tone(130, 0.4);
        }
        if (s[b + 7] < 38 && last[b + 7] >= 38)
          addEvent(
            `Formation ${i + 1} is wavering. Move support close and stop to rest.`,
            second,
          );
        if (s[b + 8] >= 85 && last[b + 8] < 85)
          addEvent(`Formation ${i + 1} needs rest.`, second);
        if (s[b + 32] >= 12 && last[b + 32] < 12)
          addEvent(`Formation ${i + 1} is under flank pressure.`, second);
        if (s[b + 9] === 0 && last[b + 9] > 0)
          addEvent(`Formation ${i + 1} has no ammunition.`, second);
        if (performance.now() - lastNotice > 220) {
          if (s[b + 6] < last[b + 6]) {
            tone(85, 0.09);
            lastNotice = performance.now();
          } else if (s[b + 10] === 2 && last[b + 10] !== 2) {
            tone(170, 0.12);
            lastNotice = performance.now();
          } else if (s[b + 4] > 0 && last[b + 4] === 0) {
            tone(320, 0.06);
            lastNotice = performance.now();
          }
        }
        if (s[b + 13] > last[b + 13] && performance.now() - lastNotice > 150) {
          tone(UNIT_TYPES[s[b + 5]].category === "siege" ? 65 : 230, 0.18);
          lastNotice = performance.now();
        }
      }
    }
    if (s[M] === 2) {
      $("extended-report").textContent = reportRows()
        .map(
          (r) =>
            `${r.id + 1} ${r.type}: ${r.kills} kills, ${r.damage} damage, ${r.friendlyDamage} friendly damage, ${r.ammoLeft} ammo`,
        )
        .join("\n");
    }
    battleAudio.update(s, last, data.speed);
    // The renderer retains the current pose through the next UI update.
    last = s;
  }
  return {
    command,
    path,
    snapshot,
    hover,
    file: (replay: Replay) =>
      download("fieldwork-replay.json", {
        ...replay,
        notes: replay.notes ?? history,
      }),
    get reduced() {
      return $<HTMLInputElement>("reduce-motion").checked;
    },
    get quality() {
      return $<HTMLSelectElement>("quality").value;
    },
    get replaying() {
      return replaying;
    },
  };
}
