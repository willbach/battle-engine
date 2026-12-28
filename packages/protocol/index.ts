import shields from "../../content/shields.json" with { type: "json" };
export const SHIELDS = shields;
import specs from "../../content/unit-types.json" with { type: "json" };
export const UNIT_TYPES = specs;
export const ROSTER = [0, 0, 1, 0, 1, 2, 3, 2, 4, 5];
const requestedSize =
  typeof location === "undefined"
    ? 2000
    : Number(
        new URLSearchParams(location.search).get("size") ??
          (typeof self !== "undefined" && self.name ? self.name : 2000),
      );
export const BATTLE_SIZE =
  requestedSize === 32000 &&
  typeof location !== "undefined" &&
  new URLSearchParams(location.search).has("portable")
    ? 32000
    : [2000, 4000, 10000, 25000].includes(requestedSize)
      ? requestedSize
      : 2000;
export const PER_UNIT = 100,
  PER_SIDE = BATTLE_SIZE / PER_UNIT / 2;
export const VERSION = 8,
  SOLDIERS = BATTLE_SIZE,
  FORMATIONS = PER_SIDE * 2,
  SOLDIER_STRIDE = 8,
  UNIT_STRIDE = 40,
  UNIT_OFFSET = SOLDIERS * SOLDIER_STRIDE,
  PROJECTILE_CAP = (1024 * BATTLE_SIZE) / 2000,
  PROJECTILE_OFFSET = UNIT_OFFSET + FORMATIONS * UNIT_STRIDE,
  META_OFFSET = PROJECTILE_OFFSET + PROJECTILE_CAP * 8,
  WEATHER_OFFSET = META_OFFSET + 8,
  SNAPSHOT_FLOATS = META_OFFSET + 20;
export const STATES = [
  "Ready",
  "Moving",
  "Melee",
  "Firing",
  "Reloading",
  "Wavering",
  "Routing",
  "Withdrawn",
  "Blocked shot",
];
export const OBSTACLES = [
  [-48, 0, 13],
  [43, -12, 16],
  [8, 57, 10],
] as const;
export type Replay = {
  version: 1;
  engine: string;
  frames: number;
  notes?: { second: number; text: string }[];
  events: { frame: number; command: Command }[];
};
export type Command =
  | { type: "protection"; ids: number[]; defenses: (string | null)[] }
  | { type: "shield"; ids: number[]; size: number }
  | { type: "preview"; id: number; x: number; z: number }
  | {
      type: "directive";
      ids: number[];
      mode: number;
      x: number;
      z: number;
      facing?: number;
      columns?: number;
      preserve?: boolean;
      matchPace?: boolean;
    }
  | { type: "seed"; seed: number }
  | { type: "save-replay" }
  | { type: "load-replay"; replay: Replay }
  | { type: "seek"; frame: number }
  | { type: "take-control" }
  | { type: "setup"; map: number; difficulty: number; objective: number }
  | { type: "search" | "ambush"; ids: number[] }
  | {
      type: "move";
      queued?: boolean;
      preserve?: boolean;
      matchPace?: boolean;
      ids: number[];
      x: number;
      z: number;
      facing: number;
      columns: number;
    }
  | { type: "attack"; ids: number[]; target: number }
  | {
      type: "configure";
      ids: number[];
      kind: number;
      count?: number;
      weaponId?: string;
      sidearmId?: string;
    }
  | { type: "begin"; ai: boolean; both?: boolean }
  | { type: "fire"; ids: number[]; enabled: boolean }
  | { type: "rally"; side?: 0 | 1 }
  | { type: "melee"; ids: number[]; enabled: boolean }
  | { type: "density"; ids: number[]; density: number }
  | { type: "pace"; ids: number[]; running: boolean }
  | { type: "hold"; ids: number[] }
  | {
      type: "weather";
      rain: number;
      wind: number;
      fog: number;
      snow: number;
      direction: number;
    }
  | { type: "reset" }
  | { type: "speed"; value: number }
  | { type: "recycle"; buffer: ArrayBuffer };
export type Snapshot = {
  type: "snapshot";
  resolve: Uint8Array;
  rallyConditions: Uint8Array;
  leaders: number[];
  rallySeconds: number[];
  controls: number[];
  morale: number[];
  shieldSizes: number[];
  defenseKeys: number[];
  weaponKeys: number[];
  meleeModes: number[];
  contactStatus: number[];
  replayFrame: number;
  replayLength: number;
  replaying: boolean;
  speed: number;
  buffer: ArrayBuffer;
  tick: number;
  simMs: number;
  stepMs: number;
  dropped: number;
  bytes: number;
};
export type WasmAPI = {
  memory: WebAssembly.Memory;
  automate_player: (enabled: number) => void;
  manual_control: (id: number) => void;
  set_protection: (
    id: number,
    body: number,
    head: number,
    limbs: number,
    shield: number,
    mount: number,
  ) => number;
  defense_key: (id: number, slot: number) => number;
  set_shield: (id: number, size: number) => number;
  shield_size: (id: number) => number;
  directive: (id: number, mode: number, x: number, z: number) => void;
  pace_limit: (id: number, speed: number) => void;
  route_preview: (id: number, x: number, z: number) => number;
  control_snapshot: () => number;
  morale_snapshot: () => number;
  set_seed: (seed: number) => void;
  protocol_version: () => number;
  set_weather: (
    rain: number,
    wind: number,
    fog: number,
    snow: number,
    direction: number,
  ) => void;
  setup: (map: number, difficulty: number, objective: number) => void;
  queue_order: (
    id: number,
    x: number,
    z: number,
    facing: number,
    columns: number,
  ) => void;
  search: (id: number) => void;
  ambush: (id: number) => void;
  reset: () => void;
  step: () => void;
  begin: (ai: number) => void;
  configure: (id: number, kind: number) => number;
  attack: (id: number, target: number) => void;
  fire_at_will: (id: number, enabled: number) => void;
  resolve_snapshot: () => number;
  leader: (side: number) => number;
  rally_seconds: (side: number) => number;
  rally: (side: number) => number;
  command: (
    id: number,
    x: number,
    z: number,
    facing: number,
    columns: number,
  ) => void;
  weapon_key: (id: number, slot: number) => number;
  configure_kit: (
    id: number,
    kind: number,
    count: number,
    primary: number,
    secondary: number,
  ) => number;
  configure_size: (id: number, kind: number, count: number) => number;
  contact_status: (id: number) => number;
  melee_mode: (id: number) => number;
  set_melee_mode: (id: number, enabled: number) => void;
  set_density: (id: number, density: number) => void;
  set_running: (id: number, running: number) => void;
  hold: (id: number) => void;
  snapshot: () => number;
  snapshot_len: () => number;
};

export const defaultShield = (kind: number) =>
  UNIT_TYPES[kind].shield >= 0.35 ? 3 : UNIT_TYPES[kind].shield > 0 ? 2 : 0;
