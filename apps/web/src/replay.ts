import { validDefenses } from "./defenses";
import { validKit } from "./weapons";
import {
  PER_SIDE,
  PER_UNIT,
  FORMATIONS,
  SOLDIERS as CAPACITY_SOLDIERS,
  META_OFFSET as CAPACITY_META,
} from "../../../packages/protocol";
import {
  UNIT_TYPES,
  VERSION,
  type Command,
  type Replay,
} from "../../../packages/protocol";
export function validateReplay(value: unknown, engine: string): Replay {
  const r = value as Replay;
  if (
    !r ||
    r.version !== 1 ||
    r.engine !== engine ||
    !Number.isInteger(r.frames) ||
    r.frames < 0 ||
    r.frames > 108000 ||
    !Array.isArray(r.events) ||
    r.events.length > 100000
  )
    throw new Error(
      "This replay needs the same game build and a valid timeline.",
    );
  if (
    r.notes !== undefined &&
    (!Array.isArray(r.notes) ||
      r.notes.length > 200 ||
      r.notes.some(
        (n) =>
          !n ||
          !Number.isFinite(n.second) ||
          n.second < 0 ||
          typeof n.text !== "string" ||
          n.text.length > 500,
      ))
  )
    throw new Error("Invalid replay notes.");
  let last = 0;
  for (const event of r.events) {
    if (
      !Number.isInteger(event.frame) ||
      event.frame < last ||
      event.frame > r.frames ||
      !validCommand(event.command)
    )
      throw new Error("Invalid replay command.");
    last = event.frame;
  }
  return r;
}
const integer = (v: unknown, a: number, b: number) =>
  typeof v === "number" && Number.isInteger(v) && v >= a && v <= b;
const finite = (v: unknown) =>
  typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= 10000;
export function validCommand(c: Command): boolean {
  if (!c || typeof c !== "object") return false;
  if (
    "ids" in c &&
    (!Array.isArray(c.ids) ||
      c.ids.length > FORMATIONS ||
      new Set(c.ids).size !== c.ids.length ||
      !c.ids.every((id) => integer(id, 0, FORMATIONS - 1)))
  )
    return false;
  if (
    [
      "configure",
      "protection",
      "shield",
      "move",
      "directive",
      "attack",
      "density",
      "melee",
      "fire",
      "pace",
      "search",
      "ambush",
      "hold",
    ].includes(c.type) &&
    !("ids" in c)
  )
    return false;
  if (
    c.type === "move" &&
    [c.queued, c.preserve, c.matchPace].some(
      (v) => v !== undefined && typeof v !== "boolean",
    )
  )
    return false;
  switch (c.type) {
    case "reset":
      return true;
    case "rally":
      return c.side === undefined || c.side === 0 || c.side === 1;
    case "begin":
      return (
        typeof c.ai === "boolean" &&
        (c.both === undefined || typeof c.both === "boolean")
      );
    case "seed":
      return integer(c.seed, 0, 4294967295);
    case "setup":
      return (
        integer(c.map, 0, 5) &&
        integer(c.difficulty, 0, 2) &&
        integer(c.objective, 0, 6)
      );
    case "protection":
      return validDefenses(c.defenses);
    case "shield":
      return integer(c.size, 0, 3);
    case "configure":
      return (
        integer(c.kind, 0, UNIT_TYPES.length - 1) &&
        validKit(c.kind, c.weaponId, c.sidearmId) &&
        (c.count === undefined || integer(c.count, 1, UNIT_TYPES[c.kind].count))
      );
    case "move":
      return (
        finite(c.x) &&
        finite(c.z) &&
        finite(c.facing) &&
        integer(c.columns, 5, 20)
      );
    case "directive":
      return (
        integer(c.mode, 0, 3) &&
        finite(c.x) &&
        finite(c.z) &&
        (c.facing === undefined || finite(c.facing)) &&
        (c.columns === undefined || integer(c.columns, 5, 20)) &&
        [c.preserve, c.matchPace].every(
          (v) => v === undefined || typeof v === "boolean",
        )
      );
    case "attack":
      return integer(c.target, 0, FORMATIONS - 1);
    case "density":
      return integer(c.density, 0, 2);
    case "melee":
    case "fire":
      return typeof c.enabled === "boolean";
    case "pace":
      return typeof c.running === "boolean";
    case "search":
    case "ambush":
    case "hold":
      return true;
    case "weather":
      return [c.rain, c.wind, c.fog, c.snow, c.direction].every((n) =>
        integer(n, 0, 3),
      );
    default:
      return false;
  }
}
export const replayProtocol = VERSION;
