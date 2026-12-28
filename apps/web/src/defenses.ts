import data from "../../../content/defenses/catalog.json" with { type: "json" };
export const slots = ["body", "head", "limbs", "shield", "mount"];
export const defenses = data.items;
export const defenseByKey = new Map(defenses.map((d) => [d.key, d]));
export const defenseById = new Map(defenses.map((d) => [d.id, d]));
export function validDefenses(items: unknown) {
  return (
    Array.isArray(items) &&
    items.length === 5 &&
    slots.every(
      (slot, i) =>
        items[i] === null || defenseById.get(items[i])?.slot === slot,
    )
  );
}
export function equipment(keys: number[], id: number) {
  return slots.map((_, i) => defenseByKey.get(keys[id * 5 + i]));
}
export function burden(keys: number[], id: number) {
  return equipment(keys, id).reduce((n, r) => n + (r?.burden ?? 0), 0);
}
