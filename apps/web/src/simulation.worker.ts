import { defenseById, burden } from "./defenses";
import { weapons } from "./weapons";
import {
  PER_SIDE,
  PER_UNIT,
  FORMATIONS,
  SOLDIERS as CAPACITY_SOLDIERS,
  META_OFFSET as CAPACITY_META,
} from "../../../packages/protocol";
import { formationDestinations } from "../../../packages/protocol/layout";
import weatherRules from "../../../content/weather.json";
import { validCommand, validateReplay } from "./replay";
import {
  VERSION,
  SHIELDS,
  UNIT_TYPES,
  UNIT_OFFSET,
  UNIT_STRIDE,
  type Replay,
  META_OFFSET,
  SNAPSHOT_FLOATS,
  type WasmAPI,
  type Command,
} from "../../../packages/protocol";
const scope = self as unknown as {
  postMessage: (value: unknown, transfer?: Transferable[]) => void;
  onmessage: ((e: MessageEvent<Command>) => void) | null;
};
async function start(scenario?: unknown) {
  const portable = new URL(self.location.href).searchParams.has("portable");
  const file = `battle${CAPACITY_SOLDIERS === 2000 ? "" : `-${CAPACITY_SOLDIERS}`}.wasm`;
  const response = await fetch(
    portable ? new URL(file, self.location.href) : "/" + file,
  );
  if (!response.ok)
    throw new Error("Cannot load battle.wasm. Run npm run build:wasm.");
  const binary = await response.arrayBuffer();
  // Preserve replay identity without expanding the WASM into a JS number array.
  const rules = new TextEncoder().encode(
    JSON.stringify([
      VERSION,
      SHIELDS,
      UNIT_TYPES,
      weatherRules,
      "worker-orders-3",
      scenario ?? null,
    ]),
  );
  const signature = new Uint8Array(binary.byteLength + rules.byteLength);
  signature.set(new Uint8Array(binary));
  signature.set(rules, binary.byteLength);
  const digest = await crypto.subtle.digest("SHA-256", signature);
  const engine = Array.from(new Uint8Array(digest), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
  const { instance } = await WebAssembly.instantiate(binary);
  const api = instance.exports as unknown as WasmAPI;
  if (scenario) {
    const bytes = new TextEncoder().encode(JSON.stringify(scenario));
    const loader = instance.exports as unknown as {
      scenario_buffer: (len: number) => number;
      load_scenario: () => number;
    };
    const offset = loader.scenario_buffer(bytes.length);
    new Uint8Array(api.memory.buffer, offset, bytes.length).set(bytes);
    if (!loader.load_scenario()) throw Error("Invalid scenario");
  }
  if (
    api.protocol_version() !== VERSION ||
    api.snapshot_len() !== SNAPSHOT_FLOATS
  )
    throw new Error("Simulation protocol mismatch");
  if (portable)
    scope.postMessage({
      type: "ready",
      version: VERSION,
      size: CAPACITY_SOLDIERS,
      formations: FORMATIONS,
      perSide: PER_SIDE,
      perUnit: PER_UNIT,
      unitOffset: UNIT_OFFSET,
      unitStride: UNIT_STRIDE,
      projectileOffset: UNIT_OFFSET + UNIT_STRIDE * FORMATIONS,
      metaOffset: META_OFFSET,
      floats: SNAPSHOT_FLOATS,
      types: UNIT_TYPES,
    });
  let speed = portable ? 0 : 1,
    tick = 0,
    dropped = 0,
    last = performance.now(),
    accumulator = 0;
  const pool: ArrayBuffer[] = [
    new ArrayBuffer(SNAPSHOT_FLOATS * 4),
    new ArrayBuffer(SNAPSHOT_FLOATS * 4),
    new ArrayBuffer(SNAPSHOT_FLOATS * 4),
  ];
  let frame = 0,
    events: Replay["events"] = [],
    playback: Replay | null = null,
    cursor = 0,
    seeking = false,
    generation = 0;
  const ground = (scenario as { ground?: string[] } | undefined)?.ground;
  const cellIndex = (x: number) =>
    Math.max(0, Math.min(320, Math.round(x + 160)));
  // Refresh only when the deployment changes, including replay seeks.
  let defenseKeys: number[] | undefined;
  const gear = () =>
    (defenseKeys ??= Array.from(
      { length: FORMATIONS * 5 },
      (_, i) => api.defense_key(Math.floor(i / 5), i % 5) >>> 0,
    ));
  let paceGroups: number[][] = [];
  const matchPace = () => {
    if (!paceGroups.length) return;
    const ptr = api.snapshot();
    const state = new Float32Array(
      api.memory.buffer,
      ptr,
      SNAPSHOT_FLOATS,
    ).slice();
    for (const ids of paceGroups) {
      const active = ids.filter(
        (id) =>
          state[UNIT_OFFSET + id * UNIT_STRIDE + 6] > 0 &&
          state[UNIT_OFFSET + id * UNIT_STRIDE + 10] < 6,
      );
      if (!active.length) continue;
      const cap = Math.min(
        ...active.map((id) => {
          const b = UNIT_OFFSET + id * UNIT_STRIDE,
            t = UNIT_TYPES[state[b + 5]],
            weight =
              t.category === "cavalry" ? 1.5 : t.category === "siege" ? 2 : 1;
          return (
            t.speed *
            (gear()[5 * id + 3] ? 1 : SHIELDS[api.shield_size(id)].speed) *
            (1 - 0.012 * burden(gear(), id)) *
            (state[b + 16] ? 1 : 0.55) *
            (state[b + 17] === 2 ? 0.8 : 1) *
            (1 - state[b + 8] * 0.003) *
            state[b + 31] *
            Math.max(
              0.4,
              1 -
                weight *
                  ((ground?.[cellIndex(state[b + 1])]?.[cellIndex(state[b])] ===
                  "c"
                    ? weatherRules.rain_slow[state[META_OFFSET + 8]]
                    : 0) +
                    weatherRules.snow_slow[state[META_OFFSET + 11]]),
            )
          );
        }),
      );
      active.forEach((id) => api.pace_limit(id, cap));
    }
  };
  function apply(c: Command) {
    if (["configure", "protection", "shield", "setup"].includes(c.type))
      defenseKeys = undefined;
    if (c.type === "protection") {
      const [body, head, limbs, shield, mount] = c.defenses.map((n) =>
        n ? defenseById.get(n)!.key : 0,
      );
      for (const id of c.ids)
        api.set_protection(id, body, head, limbs, shield, mount);
    }
    if (
      "ids" in c &&
      [
        "move",
        "attack",
        "hold",
        "directive",
        "pace",
        "density",
        "melee",
        "search",
        "ambush",
      ].includes(c.type)
    ) {
      paceGroups = paceGroups
        .map((group) => group.filter((id) => !c.ids.includes(id)))
        .filter((group) => group.length > 0);
      c.ids.forEach((id) => {
        api.pace_limit(id, 100);
        api.manual_control(id);
      });
    }

    if (c.type === "recycle") {
      pool.push(c.buffer);
      return;
    }
    if (c.type === "speed") {
      speed = [0, 1, 2, 4].includes(c.value) ? c.value : 1;
      accumulator = 0;
      last = performance.now();
    }
    if (c.type === "reset") {
      api.reset();
      defenseKeys = undefined;
      paceGroups = [];
      tick = 0;
      accumulator = 0;
      dropped = 0;
    }
    if (c.type === "shield") c.ids.forEach((id) => api.set_shield(id, c.size));
    if (c.type === "seed") api.set_seed(c.seed);
    if (c.type === "directive") {
      if (c.mode === 1) {
        const ptr = api.snapshot();
        const state = new Float32Array(
          api.memory.buffer,
          ptr,
          SNAPSHOT_FLOATS,
        ).slice();
        for (const p of formationDestinations(state, {
          ...c,
          facing: c.facing ?? 0,
          columns: c.columns ?? 10,
        })) {
          api.command(p.id, p.x, p.z, p.facing, p.columns);
          api.directive(p.id, c.mode, p.x, p.z);
        }
        if (c.matchPace) {
          paceGroups.push([...c.ids]);
          matchPace();
        }
      } else c.ids.forEach((id) => api.directive(id, c.mode, c.x, c.z));
    }
    if (c.type === "setup") api.setup(c.map, c.difficulty, c.objective);
    if (c.type === "search" || c.type === "ambush")
      c.ids.forEach((id) => api[c.type](id));
    if (c.type === "weather")
      api.set_weather(c.rain, c.wind, c.fog, c.snow, c.direction);
    if (c.type === "begin") {
      api.begin(c.ai ? 1 : 0);
      api.automate_player(c.both ? 1 : 0);
    }
    if (c.type === "attack") c.ids.forEach((id) => api.attack(id, c.target));
    if (c.type === "configure")
      c.ids.forEach((id) => {
        if (
          !(c.weaponId
            ? api.configure_kit(
                id,
                c.kind,
                c.count ?? UNIT_TYPES[c.kind].count,
                weapons.get(c.weaponId)!.key,
                c.sidearmId ? weapons.get(c.sidearmId)!.key : 0,
              )
            : c.count === undefined
              ? api.configure(id, c.kind)
              : api.configure_size(id, c.kind, c.count))
        )
          scope.postMessage({
            type: "notice",
            message:
              "Cannot change this formation here. Cavalry needs ground outside swamp and broken ground. Types can only change during deployment.",
          });
      });
    if (c.type === "fire")
      c.ids.forEach((id) => api.fire_at_will(id, c.enabled ? 1 : 0));
    if (c.type === "rally") {
      const success = api.rally(c.side ?? 0);
      scope.postMessage({
        type: "notice",
        message: success
          ? "The leader restored morale nearby."
          : "Rally failed. Check leader, range, enemies, fatigue and morale.",
      });
    }
    if (c.type === "melee")
      c.ids.forEach((id) => api.set_melee_mode(id, +c.enabled));
    if (c.type === "density")
      c.ids.forEach((id) => api.set_density(id, c.density));
    if (c.type === "pace")
      c.ids.forEach((id) => api.set_running(id, c.running ? 1 : 0));
    if (c.type === "hold") c.ids.forEach((id) => api.hold(id));
    if (c.type === "move") {
      if (c.matchPace) paceGroups.push([...c.ids]);
      const ptr = api.snapshot();
      const state = new Float32Array(
        api.memory.buffer,
        ptr,
        SNAPSHOT_FLOATS,
      ).slice();
      for (const p of formationDestinations(state, c)) {
        (c.queued ? api.queue_order : api.command)(
          p.id,
          p.x,
          p.z,
          p.facing,
          p.columns,
        );
      }
      if (c.matchPace) matchPace();
    }
  }
  function replayEvents() {
    while (
      playback &&
      cursor < playback.events.length &&
      playback.events[cursor].frame === frame
    )
      apply(playback.events[cursor++].command);
  }
  async function seek(to: number) {
    if (!playback) return;
    const token = ++generation;
    seeking = true;
    speed = 0;
    accumulator = 0;
    api.reset();
    defenseKeys = undefined;
    paceGroups = [];
    frame = 0;
    cursor = 0;
    const target = Math.max(0, Math.min(playback.frames, Math.floor(to)));
    while (frame < target && token === generation) {
      const end = Math.min(target, frame + 300);
      while (frame < end) {
        replayEvents();
        if (frame % 15 === 0) matchPace();
        api.step();
        frame++;
      }
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    if (token === generation) {
      replayEvents();
      seeking = false;
      dirty = true;
      last = performance.now();
    }
  }
  let dirty = true;
  scope.onmessage = ({ data: c }) => {
    if (
      portable &&
      ![
        "recycle",
        "speed",
        "preview",
        "seek",
        "load-replay",
        "save-replay",
        "take-control",
      ].includes(c.type) &&
      !validCommand(c)
    ) {
      scope.postMessage({
        type: "notice",
        message: "Invalid command: " + c.type,
      });
      return;
    }
    if (c.type !== "recycle") dirty = true;
    if (c.type === "preview") {
      const ptr = api.route_preview(c.id, c.x, c.z);
      const data = Array.from(new Float32Array(api.memory.buffer, ptr, 129));
      scope.postMessage({
        type: "path-preview",
        id: c.id,
        x: c.x,
        z: c.z,
        points: data.slice(1, 1 + data[0] * 2),
      });
      return;
    }
    if (c.type === "save-replay") {
      scope.postMessage({
        type: "replay-file",
        replay: playback ?? { version: 1, engine, frames: frame, events },
      });
      return;
    }
    if (c.type === "load-replay") {
      try {
        playback = validateReplay(c.replay, engine);
        void seek(0);
      } catch (error) {
        scope.postMessage({ type: "notice", message: String(error) });
      }
      return;
    }
    if (c.type === "seek") {
      if (Number.isFinite(c.frame)) void seek(c.frame);
      return;
    }
    if (c.type === "take-control") {
      if (playback && !seeking) {
        events = playback.events.filter((e) => e.frame <= frame);
        playback = null;
      }
      return;
    }
    if (c.type === "reset") {
      generation++;
      seeking = false;
      playback = null;
      events = [];
      frame = 0;
    }
    if (c.type !== "recycle" && c.type !== "speed") {
      if (playback || seeking) return;
      if (events.length >= 100000 || frame >= 108000) {
        scope.postMessage({
          type: "notice",
          message: "Recording limit reached. Save and restart the battle.",
        });
        return;
      }
      events.push({ frame, command: c });
    }
    apply(c);
  };
  setInterval(() => {
    const now = performance.now();
    accumulator += seeking ? 0 : Math.min(now - last, 250) * speed;
    last = now;
    const started = performance.now();
    let steps = 0;
    while (accumulator >= 1000 / 30 && steps < 8) {
      if (!playback && frame >= 108000) {
        speed = 0;
        accumulator = 0;
        scope.postMessage({
          type: "notice",
          message: "Recording limit reached. Save and reset the battle.",
        });
        break;
      }
      if (playback) {
        replayEvents();
        if (frame >= playback.frames) {
          speed = 0;
          accumulator = 0;
          break;
        }
      }
      if (frame % 15 === 0) matchPace();
      api.step();
      frame++;
      accumulator -= 1000 / 30;
      tick++;
      steps++;
      // A large melee can take several refresh intervals per step. Publish
      // intermediate poses during catch-up. Reserve a buffer for the final
      // state and keep the original step count and replay order.
      if (
        portable &&
        pool.length > 1 &&
        accumulator >= 1000 / 30 &&
        (steps === 2 || steps === 5) &&
        performance.now() - started > 45
      ) {
        publish(steps, performance.now() - started);
        if (!speed) {
          accumulator = 0;
          return;
        }
      }
    }
    if (accumulator >= 1000 / 30) {
      dropped += Math.floor(accumulator / (1000 / 30));
      accumulator %= 1000 / 30;
    }
    const simMs = performance.now() - started;
    if (portable && !steps && !dirty) return;
    publish(steps, simMs);
  }, portable ? 4 : 1000 / 30);
  function publish(steps: number, simMs: number) {
    const buffer = pool.pop();
    if (!buffer) return;
    dirty = false;
    const pointer = api.snapshot();
    new Float32Array(buffer).set(
      new Float32Array(api.memory.buffer, pointer, SNAPSHOT_FLOATS),
    );
    const state = new Float32Array(buffer);
    tick = state[META_OFFSET + 7];
    if (portable && state[META_OFFSET] === 2) speed = 0;
    const controlsPointer = api.control_snapshot();
    const resolvePtr = api.resolve_snapshot();
    const resolve = new Uint8Array(
      api.memory.buffer,
      resolvePtr,
      FORMATIONS * 2,
    ).slice();
    scope.postMessage(
      {
        type: "snapshot",
        resolve: resolve.subarray(0, FORMATIONS),
        rallyConditions: resolve.subarray(FORMATIONS),
        leaders: [api.leader(0), api.leader(1)],
        rallySeconds: [api.rally_seconds(0), api.rally_seconds(1)],
        morale: (() => {
          const ptr = api.morale_snapshot();
          return Array.from(
            new Float32Array(api.memory.buffer, ptr, FORMATIONS * 8),
          );
        })(),
        contactStatus: Array.from({ length: FORMATIONS }, (_, id) =>
          api.contact_status(id),
        ),
        defenseKeys: gear(),
        weaponKeys: Array.from(
          { length: FORMATIONS * 2 },
          (_, i) => api.weapon_key(i >> 1, i % 2) >>> 0,
        ),
        meleeModes: Array.from({ length: FORMATIONS }, (_, id) =>
          api.melee_mode(id),
        ),
        shieldSizes: Array.from({ length: FORMATIONS }, (_, id) =>
          api.shield_size(id),
        ),
        controls: Array.from(
          new Float32Array(api.memory.buffer, controlsPointer, FORMATIONS * 12),
        ),
        replayFrame: frame,
        replayLength: playback?.frames ?? frame,
        replaying: !!playback,
        speed,
        buffer,
        tick,
        simMs,
        stepMs: steps ? simMs / steps : 0,
        dropped,
        bytes: api.memory.buffer.byteLength,
      },
      [buffer],
    );
  }
}
async function boot() {
  if (CAPACITY_SOLDIERS !== 32000) return start();
  const input = await new Promise<unknown>((resolve) => {
    scope.onmessage = (e) => resolve(e.data);
  });
  const data =
    input === "agincourt"
      ? await (
          await fetch(new URL("agincourt.json", self.location.href))
        ).json()
      : input;
  // @ts-ignore Browser SDK shares the validation code with the importer.
  const { validate } = await import("../../../packages/browser/terrain.js");
  if (input === "agincourt" && !data.season)
    data.season = { month: 10, latitude: data.geography.latitude };
  return start(validate(data));
}
boot().catch((error) =>
  scope.postMessage({ type: "error", message: String(error) }),
);
