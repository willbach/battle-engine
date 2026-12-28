import {
  PER_SIDE,
  PER_UNIT,
  FORMATIONS,
  SOLDIERS as CAPACITY_SOLDIERS,
  META_OFFSET as CAPACITY_META,
} from "../../../packages/protocol";
import fields from "../../../content/battlefields.json";
import {
  UNIT_TYPES,
  SHIELDS,
  defaultShield,
  UNIT_OFFSET,
  UNIT_STRIDE,
  META_OFFSET,
  type Command,
} from "../../../packages/protocol";
export const FIELDS = fields;
export function heightOn(map: number, x: number, z: number) {
  const f = fields[map];
  return (
    (Math.sin(x * 0.021) * Math.cos(z * 0.025) * 2.4 +
      Math.sin((x + z) * 0.012) * 1.8) *
      f.scale +
    f.hills.reduce(
      (sum, h) =>
        sum + h[2] * Math.exp(-((x - h[0]) ** 2 + (z - h[1]) ** 2) / h[3] ** 2),
      0,
    )
  );
}
export const setupHTML = `<aside id="setup-panel" class="setup-panel panel hidden" aria-label="Battle setup"><h2>BATTLE SETUP</h2><div class="setup-options"><label>Battlefield<select id="battle-map" aria-label="Battlefield">${fields.map((f, i) => `<option value="${i}">${f.name}</option>`).join("")}</select></label><label>Difficulty<select id="difficulty" aria-label="Difficulty"><option value="0">Easy</option><option value="1" selected>Normal</option><option value="2">Hard</option></select></label><label>Objective<select id="objective" aria-label="Objective"><option value="0">Defeat the enemy</option><option value="1">Hold the point</option><option value="2">Breakthrough</option><option value="3">Escort command banner</option><option value="4">Withdrawal</option><option value="5">Timed defense</option><option value="6">Reinforcements</option></select></label></div><p>Hold the point: collect 90 seconds of uncontested control. A battle ends in a draw after 15 minutes. Difficulty changes AI decisions. Unit stats stay the same.</p><h3>Formation equipment</h3><label>Formation<select id="arm-unit">${Array.from({ length: FORMATIONS }, (_, i) => `<option value="${i}">${i < PER_SIDE ? "Allied" : "Enemy"} ${(i % PER_SIDE) + 1}</option>`).join("")}</select></label><label>Weapon<select id="arm-primary"></select></label><label id="arm-backup">Sidearm<select id="arm-secondary"></select></label><label>Body<select id="gear-body"></select></label><label>Head and neck<select id="gear-head"></select></label><label>Limbs<select id="gear-limbs"></select></label><label>Shield type<select id="gear-shield"></select></label><label>Horse armor<select id="gear-mount"></select></label><p id="gear-preview"></p><button class="action" id="arm-apply">Equip formation</button><span id="arm-label"></span><div class="roster-editor">${["Allied", "Enemy"].map((side, s) => `<section><h3>${side} army</h3><label>Preset<select aria-label="${side} preset" data-preset="${s}"><option value="balanced">Balanced</option><option value="infantry">Infantry line</option><option value="mobile">Mobile army</option><option value="siege">Siege support</option></select></label>${Array.from({ length: PER_SIDE }, (_, i) => `<label>${i + 1}<select data-roster="${s * PER_SIDE + i}" aria-label="${side} formation ${i + 1}">${UNIT_TYPES.map((t) => `<option value="${t.id}">${t.name}</option>`).join("")}</select><select data-shield="${s * PER_SIDE + i}" aria-label="${side} shield ${i + 1}">${SHIELDS.map((q, n) => `<option value="${n}">${q.name} shield</option>`).join("")}</select></label>`).join("")}</section>`).join("")}</div><button id="setup-close" class="action">Return to field</button></aside>`;
const $ = (id: string) => document.getElementById(id)!;
export function wireTacticalUI(
  send: (c: Command) => void,
  state: () => Float32Array | null,
  selection: () => number[],
  select: (ids: number[]) => void,
) {
  $("setup-toggle").onclick = () => {
    $("setup-panel").classList.toggle("hidden");
  };
  $("setup-close").onclick = () => {
    $("setup-panel").classList.add("hidden");
  };
  for (const id of ["battle-map", "difficulty", "objective"])
    $(id).onchange = () => {
      if (state()?.[META_OFFSET] !== 0) return;
      send({
        type: "setup",
        map: Number(($("battle-map") as HTMLSelectElement).value),
        difficulty: Number(($("difficulty") as HTMLSelectElement).value),
        objective: Number(($("objective") as HTMLSelectElement).value),
      });
    };
  document.querySelectorAll<HTMLSelectElement>("[data-roster]").forEach(
    (el) =>
      (el.onchange = () =>
        send({
          type: "configure",
          ids: [Number(el.dataset.roster)],
          kind: Number(el.value),
        })),
  );
  document.querySelectorAll<HTMLSelectElement>("[data-shield]").forEach(
    (el) =>
      (el.onchange = () =>
        send({
          type: "shield",
          ids: [Number(el.dataset.shield)],
          size: Number(el.value),
        })),
  );
  const presets: Record<string, number[]> = {
    balanced: [0, 0, 1, 0, 1, 2, 3, 2, 4, 5],
    infantry: [0, 6, 7, 8, 9, 0, 6, 7, 2, 3],
    mobile: [0, 1, 1, 0, 1, 2, 3, 2, 1, 2],
    siege: [0, 6, 7, 0, 1, 2, 3, 4, 4, 5],
  };
  document.querySelectorAll<HTMLSelectElement>("[data-preset]").forEach(
    (el) =>
      (el.onchange = () =>
        Array.from(
          { length: PER_SIDE },
          (_, i) => presets[el.value][i % presets[el.value].length],
        ).forEach((kind, i) =>
          send({
            type: "configure",
            ids: [Number(el.dataset.preset) * PER_SIDE + i],
            kind,
          }),
        )),
  );
  for (const type of ["search", "ambush"] as const)
    $(type).onclick = () => {
      send({ type, ids: selection() });
      $("status").textContent =
        type === "search"
          ? "Search cover and last known enemy positions."
          : "Hold fire in cover. Issue an attack order to spring the ambush.";
    };
  const groups = new Map<number, number[]>();
  $("save-group").onclick = () => {
    const n = Number(($("group-slot") as HTMLSelectElement).value);
    groups.set(n, selection());
    $("status").textContent = `Group ${n} saved.`;
  };
  $("recall-group").onclick = () =>
    select(
      groups.get(Number(($("group-slot") as HTMLSelectElement).value)) ?? [],
    );
  window.addEventListener("keydown", (e) => {
    if (
      (e.target as HTMLElement).matches("input,select,textarea") ||
      !/^Digit[1-5]$/.test(e.code)
    )
      return;
    e.preventDefault();
    const n = Number(e.code.slice(-1));
    if (e.ctrlKey || e.metaKey) {
      groups.set(n, selection());
      $("status").textContent = `Group ${n} saved.`;
    } else select(groups.get(n) ?? []);
  });
  $("face-left").onclick = () => turn(-Math.PI / 4);
  $("face-right").onclick = () => turn(Math.PI / 4);
  function turn(delta: number) {
    const s = state();
    if (!s) return;
    for (const id of selection()) {
      const b = UNIT_OFFSET + id * UNIT_STRIDE;
      send({
        type: "move",
        ids: [id],
        x: s[b],
        z: s[b + 1],
        facing: s[b + 2] + delta,
        columns: s[b + 3],
      });
    }
  }
  return () => groups.clear();
}
export function updateTacticalUI(
  s: Float32Array,
  selected: number[],
  shieldSizes: number[] = [],
) {
  const phase = s[META_OFFSET];
  for (const [id, offset] of [
    ["battle-map", 13],
    ["difficulty", 14],
    ["objective", 15],
  ] as const) {
    const el = $(id) as HTMLSelectElement;
    el.value = String(s[META_OFFSET + offset]);
    el.disabled = phase !== 0;
  }
  document
    .querySelectorAll<HTMLSelectElement>("[data-roster]")
    .forEach((el) => {
      el.value = String(
        s[UNIT_OFFSET + Number(el.dataset.roster) * UNIT_STRIDE + 5],
      );
      el.disabled = phase !== 0;
    });
  document
    .querySelectorAll<HTMLSelectElement>("[data-preset]")
    .forEach((el) => (el.disabled = phase !== 0));
  $("map-name").textContent = fields[s[META_OFFSET + 13]].name;
  $("objective-status").textContent =
    s[META_OFFSET + 15] === 1
      ? `Control point · Allied ${Math.floor(s[META_OFFSET + 16])}/90s · Enemy ${Math.floor(s[META_OFFSET + 17])}/90s`
      : [
          "Defeat the enemy army",
          "Hold the point",
          "Breakthrough: move 3 units beyond the north line (z −120)",
          "Escort formation I beyond z −120. It must not rout.",
          "Withdraw 3 units beyond the south line (z 125)",
          "Keep an active force for 180 seconds",
          "Reinforcements: formations VIII–X arrive after 60 seconds",
        ][s[META_OFFSET + 15]];
  for (const id of ["search", "ambush", "face-left", "face-right"])
    ($(id) as HTMLButtonElement).disabled = !selected.length || phase === 2;
  if (selected.length) {
    const b = UNIT_OFFSET + selected[0] * UNIT_STRIDE,
      t = UNIT_TYPES[s[b + 5]],
      target = s[b + 11],
      enemy =
        target >= 0
          ? UNIT_TYPES[s[UNIT_OFFSET + target * UNIT_STRIDE + 5]]
          : null;
    const reasons: string[] = [];
    if (s[b + 8] > 35)
      reasons.push(
        `Fatigue ${Math.round(s[b + 8])}% reduces combat and movement`,
      );
    if (s[b + 32] > 0)
      reasons.push(
        s[b + 32] >= 22
          ? "Rear attack lowers morale"
          : "Flank attack lowers morale",
      );
    if (s[b + 31] < 1)
      reasons.push(`Terrain movement ${Math.round(s[b + 31] * 100)}%`);
    if (t.category === "cavalry" && [0, 1].includes(s[b + 21]))
      reasons.push("Forest: melee hit chance −5 points");
    if (s[b + 7] < 38) reasons.push("Low morale: risk of routing");
    if (s[b + 30] > 0)
      reasons.push(`Ambushed: morale shock (${s[b + 30].toFixed(1)}s)`);
    if (s[b + 15])
      reasons.push("Shot blocked by ground, rock, or friendly troops");
    if (enemy) {
      if (
        enemy.shield_break > 0 &&
        (shieldSizes[selected[0]] ?? defaultShield(t.id)) > 0
      )
        reasons.push("Enemy weapons reduce shield protection");
      const bonus = (enemy.matchup_bonuses as any)[t.category]?.attack ?? 0;
      if (bonus > 0)
        reasons.push(`Enemy has +${bonus} attack against this unit class`);
      const delta = s[b + 39] - s[UNIT_OFFSET + target * UNIT_STRIDE + 39];
      if (delta > 0.5) reasons.push(`Higher ground: charge bonus up to +15%`);
    }
    $("combat-feedback").textContent = reasons.length
      ? reasons.join(" · ")
      : "No current combat penalty";
    $("order-feedback").textContent =
      `${s[b + 28] ? "Searching · " : ""}${s[b + 29] ? "Ambush: hold fire · " : ""}${s[b + 37]} queued waypoints · ${["Manual orders", "Searching", "Battle line", "Ranged support", "Flank attack", "Reserve", "Moving to ambush position", "Waiting in ambush", "Springing ambush"][s[b + 36]] ?? "Manual orders"}`;
  } else {
    $("combat-feedback").textContent = "";
    $("order-feedback").textContent = "";
  }
  if (phase === 2) {
    const reason = [
      "Army defeated or routed",
      "Control point secured",
      "Time limit reached",
    ][s[META_OFFSET + 19]];
    $("result-detail").textContent =
      `${reason}. Battle time: ${Math.floor(s[META_OFFSET + 18] / 60)}m ${Math.floor(s[META_OFFSET + 18] % 60)}s.`;
    $("casualty-report").innerHTML =
      `<table><thead><tr><th>Formation</th><th>Start</th><th>Alive</th><th>Dead</th><th>Escaped</th><th>Kills</th></tr></thead><tbody>${Array.from(
        { length: FORMATIONS },
        (_, id) => {
          const b = UNIT_OFFSET + id * UNIT_STRIDE;
          return `<tr><td>${id < PER_SIDE ? "Allied" : "Enemy"} ${(id % PER_SIDE) + 1} · ${UNIT_TYPES[s[b + 5]].name}</td><td>${s[b + 34]}</td><td>${s[b + 6]}</td><td>${s[b + 34] - s[b + 6]}</td><td>${s[b + 35]}</td><td>${s[b + 33]}</td></tr>`;
        },
      ).join("")}</tbody></table>`;
  }
}
