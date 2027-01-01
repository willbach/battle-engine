/** Resolve equipment references outside the simulation loop. The engine
 * accepts roster IDs only. Keep the historical identity on the scenario. */
export function createArsenal(catalog) {
  const clean = (text) =>
    text
      .normalize("NFKD")
      .toLowerCase()
      .replace(/\p{M}/gu, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const names = new Map(),
    units = new Map(catalog.roster.map((unit) => [unit.id, unit]));
  for (const w of catalog.weapons) {
    for (const n of [w.id, w.name, ...w.aliases]) {
      const key = clean(n);
      if (names.has(key) && names.get(key) !== w)
        throw new Error("Ambiguous weapon " + n);
      names.set(key, w);
    }
  }
  function lookup(name) {
    return names.get(clean(name));
  }
  function configure(
    { weaponId, sidearmId, kind, ids, count },
    { allowApproximation = false, allowCandidates = false } = {},
  ) {
    const type = units.get(kind);
    if (!type) throw new RangeError("Unknown roster entry");
    if (
      !Array.isArray(ids) ||
      !ids.length ||
      ids.some((i) => !Number.isSafeInteger(i) || i < 0)
    )
      throw new RangeError("Invalid formation IDs");
    if (
      count !== undefined &&
      (!Number.isSafeInteger(count) || count < 1 || count > type.count)
    )
      throw new RangeError("Invalid formation size");
    function bind(name, slot) {
      const w = lookup(name);
      if (!w) throw new RangeError("Unknown weapon " + name);
      if (!w.profile || !w[slot].includes(kind))
        throw new RangeError("No compatible " + slot + " profile for " + name);
      if (w.support === "Approximation" && !allowApproximation)
        throw new Error("Approximation requires opt-in");
      if (
        ["Needs research", "Index match"].includes(w.evidence) &&
        !allowCandidates
      )
        throw new Error("Candidate requires opt-in");
      return w.id;
    }
    const equipment = { weaponId: bind(weaponId, "primary") };
    if (sidearmId !== undefined)
      equipment.sidearmId = bind(sidearmId, "secondary");
    if (
      sidearmId &&
      lookup(sidearmId).family === "Bayonet" &&
      !["Musket", "Rifle", "Breechloader", "Repeater"].includes(
        lookup(weaponId).family,
      )
    )
      throw new RangeError("A fixed bayonet requires a compatible long gun");
    return {
      equipment,
      command: {
        type: "configure",
        ...equipment,
        ids: [...ids],
        kind,
        ...(count === undefined ? {} : { count }),
      },
    };
  }
  return { lookup, configure };
}
