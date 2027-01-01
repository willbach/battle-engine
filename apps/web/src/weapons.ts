import data from "../../../content/arsenal/ratings.json" with { type: "json" };

interface Rating {
  id: string;
  key: number;
  name: string;
  family: string;
  evidence: string;
  primary: number[];
  secondary: number[];
  stats: {
    mode: string;
    damage: number;
    penetration: number;
    cycle: number;
    reach?: number;
    range?: number;
    shieldBreak?: number;
    handling?: number;
  };
}
export const ratings: Rating[] = data;
export const weapons = new Map(ratings.map((w) => [w.id, w]));
export const byKey = new Map(ratings.map((w) => [w.key, w]));
export function validKit(kind: number, weapon?: string, secondary?: string) {
  if (weapon === undefined) return secondary === undefined;
  if (
    secondary &&
    weapons.get(secondary)?.family === "Bayonet" &&
    !["Musket", "Rifle", "Breechloader", "Repeater"].includes(
      weapons.get(weapon)?.family ?? "",
    )
  )
    return false;
  return (
    !!weapons.get(weapon)?.primary.includes(kind) &&
    (secondary === undefined ||
      !!weapons.get(secondary)?.secondary.includes(kind))
  );
}
