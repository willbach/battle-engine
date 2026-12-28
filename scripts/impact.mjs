// The dominant attack is a game abstraction. The projectile carrier alone
// cannot distinguish a sling stone from an arrow or a gun from a ballista.
export function impact(id, family, s) {
  if (
    ["Cannon", "Catapult", "Siege bow"].includes(family) ||
    /bed-crossbow|oyumi/.test(id)
  )
    return "heavy";
  if (s.mode === "mine" || s.blast > 0) return "blast";
  if (s.mode === "ranged") {
    if (["Sling", "Thrown object"].includes(family)) return "impact";
    if (["Siege bow", "Crossbow"].includes(family)) return "bolt";
    if (
      ["Bow", "Blowgun", "Thrower", "Javelin"].includes(family) ||
      id === "yumi-yari"
    )
      return "arrow";
    if (family === "Throwing blade") return "chop";
    return "bullet";
  }
  if (
    [
      "Club",
      "Hammer",
      "Mace",
      "Fist",
      "Flexible",
      "Siege assault",
      "Naval",
    ].includes(family) ||
    /hammer|mace|staff|cudgel/.test(id)
  )
    return "impact";
  if (
    ["Spear", "Dagger", "Pike", "Bayonet", "Lance", "Field obstacle"].includes(
      family,
    ) ||
    /rapier|estoc|smallsword|stiletto|pick|panzerstecher/.test(id)
  )
    return "thrust";
  if (
    ["Axe", "Polearm"].includes(family) ||
    /falx|greatsword|zweihander|claymore/.test(id)
  )
    return "chop";
  return "cut";
}
