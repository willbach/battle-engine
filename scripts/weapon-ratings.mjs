// Game balance estimates. Distances use engine yards, times use simulation seconds.
// Do not use a name hash to fabricate differences between undocumented variants.
const melee = {
  // chassis, reach, damage, cycle, armor bypass, shield break, effort, handling
  Sword: ["sword", 1.8, 32, 1.5, 0.18, 0.04, 1, 0],
  Sabre: ["sword", 1.88, 33, 1.42, 0.09, 0.02, 0.94, 1],
  Dagger: ["dagger", 1.46, 24, 1.08, 0.14, 0, 0.68, 2],
  Fist: ["dagger", 1.41, 19, 0.93, 0.04, 0, 0.6, 1],
  Axe: ["axe", 1.9, 40, 2.2, 0.32, 0.28, 1.25, -1],
  Club: ["axe", 1.86, 33, 1.84, 0.22, 0.12, 1.1, 0],
  Hammer: ["axe", 1.87, 39, 2.05, 0.63, 0.18, 1.3, -1],
  Mace: ["axe", 1.76, 37, 1.87, 0.5, 0.13, 1.18, 0],
  Flexible: ["axe", 2.32, 36, 2.3, 0.28, 0.42, 1.3, -3],
  Spear: ["spear", 3.2, 32, 1.5, 0.2, 0.04, 1, 0],
  Bayonet: ["spear", 2.44, 28, 1.55, 0.24, 0, 1.03, 0],
  Lance: ["spear", 3.65, 38, 2.1, 0.35, 0.08, 1.35, -2],
  Pike: ["pike", 5.2, 30, 1.5, 0.25, 0.03, 1.3, -1],
  Polearm: ["spear", 3.02, 41, 2.04, 0.42, 0.18, 1.27, -1],
  "Siege assault": ["axe", 2.75, 62, 4, 0.54, 0.7, 1.8, -5],
  "Field obstacle": ["spear", 2.4, 32, 3, 0.32, 0, 1, 0],
  Mine: ["spear", 2.7, 175, 10, 0.88, 0.8, 1, 4],
  Naval: ["axe", 3.5, 82, 4, 0.68, 0.65, 2, -4],
};
const ranged = {
  // chassis, range, damage, reload, penetration, velocity, dispersion multiplier, ammo, blast, shock
  Bow: ["bow", 125, 65, 3.4, 0.65, 48, 1, 28, 0, 2],
  Crossbow: ["crossbow", 95, 65, 4.8, 0.85, 57, 0.87, 22, 0, 2.4],
  Sling: ["bow", 98, 44, 2.9, 0.26, 46, 1.22, 35, 0, 1.7],
  Thrower: ["bow", 62, 69, 3.2, 0.44, 37, 1.09, 10, 0, 2],
  Javelin: ["bow", 39, 76, 2.6, 0.48, 30, 0.96, 5, 0, 3],
  "Throwing blade": ["bow", 27, 52, 2.2, 0.27, 24, 1.2, 5, 0, 2],
  "Thrown object": ["bow", 25, 40, 2, 0.14, 22, 1.35, 7, 0, 1],
  Blowgun: ["bow", 33, 28, 1.85, 0.06, 33, 0.88, 24, 0, 0.9],
  "Hand cannon": ["matchlock", 49, 107, 9, 0.71, 82, 1.85, 10, 0, 5],
  Matchlock: ["matchlock", 95, 125, 6, 0.9, 115, 1, 18, 0, 4],
  Musket: ["matchlock", 115, 122, 5.6, 0.9, 130, 0.97, 21, 0, 4],
  Rifle: ["matchlock", 177, 124, 6.6, 0.92, 149, 0.58, 24, 0, 4],
  Breechloader: ["matchlock", 195, 119, 3.5, 0.94, 165, 0.55, 32, 0, 4],
  Repeater: ["matchlock", 173, 101, 2.3, 0.83, 154, 0.64, 42, 0, 3],
  Shotgun: ["matchlock", 46, 147, 4, 0.36, 108, 1.56, 16, 0, 5],
  Pistol: ["matchlock", 41, 88, 5.1, 0.56, 89, 1.45, 12, 0, 3],
  Revolver: ["matchlock", 52, 79, 1.85, 0.51, 98, 1.22, 30, 0, 2.6],
  "Self-loading pistol": [
    "matchlock",
    61,
    76,
    1.45,
    0.59,
    115,
    1.08,
    38,
    0,
    2.5,
  ],
  Combination: ["matchlock", 31, 75, 7, 0.46, 78, 1.55, 7, 0, 3],
  "Volley gun": ["cannon", 148, 112, 5, 0.77, 135, 0.95, 24, 0, 4],
  "Machine gun": ["cannon", 208, 102, 0.83, 0.88, 173, 0.71, 95, 0, 3],
  Cannon: ["cannon", 205, 160, 8, 0.85, 113, 1, 20, 4, 8],
  Howitzer: ["catapult", 179, 153, 9, 0.69, 69, 0.81, 16, 6, 9],
  Mortar: ["catapult", 166, 164, 11, 0.62, 48, 1.13, 13, 7, 10],
  Catapult: ["catapult", 190, 145, 11, 0.65, 56, 1, 12, 7, 8],
  "Siege bow": ["cannon", 158, 162, 7.5, 0.82, 80, 0.72, 18, 0, 6],
  Rocket: ["catapult", 183, 108, 7, 0.41, 64, 1.8, 14, 4, 9],
  Grenade: ["bow", 32, 99, 4, 0.43, 23, 1.31, 5, 3, 6],
  "Fire weapon": ["bow", 34, 79, 4.6, 0.22, 24, 1.18, 6, 2.5, 8],
  torpedo: ["cannon", 124, 225, 12, 0.94, 27, 0.64, 4, 5, 12],
};
const named = {
  "english-longbow": { range: 154, damage: 74, penetration: 0.71, cycle: 3.75 },
  "mary-rose-longbow": { range: 156, damage: 78, cycle: 4.05 },
  yumi: { range: 141, cycle: 3.35, dispersion: 0.95 },
  "manchu-bow": { range: 119, damage: 83, penetration: 0.76, cycle: 4.1 },
  "short-bow": { range: 99, damage: 56, cycle: 2.86 },
  "land-mine": { reach: 2.7, damage: 175 },
  gladius: { reach: 1.62, cycle: 1.27, handling: 2, penetration: 0.22 },
  spatha: { reach: 1.94, cycle: 1.57 },
  katana: { reach: 1.91, damage: 36, cycle: 1.51, penetration: 0.12 },
  rapier: { reach: 2.08, cycle: 1.24, damage: 26, handling: 3 },
  estoc: { reach: 2.04, penetration: 0.51, damage: 29 },
  falx: { reach: 2.32, damage: 43, shieldBreak: 0.39, cycle: 2.03 },
  sarissa: { reach: 6.1, cycle: 1.91, effort: 1.62 },
  "swiss-pike": { reach: 5.65, cycle: 1.7 },
  halberd: { reach: 3.12, damage: 44, shieldBreak: 0.32 },
  pilum: { range: 34, damage: 88, ammo: 2, penetration: 0.62 },
  "maxim-gun": { cycle: 0.72, range: 217, ammo: 110 },
  "gatling-gun": { cycle: 1.32, range: 192, ammo: 68 },
  "mauser-c96": { range: 78, damage: 86, dispersion: 0.93 },
  "battering-ram": { damage: 86, reach: 3.3, cycle: 5.5 },
  "siege-tower": { damage: 18, reach: 2, cycle: 4, shieldBreak: 0.05 },
  caltrop: { damage: 14, reach: 1.73, cycle: 1.6 },
  pitfall: { damage: 56, reach: 1.84, cycle: 8 },
};
export function rate(id, family) {
  let type = family;
  if (family === "Naval" && /torpedo/.test(id)) type = "torpedo";
  if (/fire-arrow|yumi-yari/.test(id)) type = "Bow";
  if (/bed-crossbow|oyumi/.test(id)) type = "Siege bow";
  if (/grappling-hook|siege-hook|sapping-pick/.test(id)) type = "Polearm";
  const mode =
    type === "Mine"
      ? "mine"
      : type === "Field obstacle"
        ? "obstacle"
        : ranged[type]
          ? "ranged"
          : "melee";
  const [profile, ...values] = ranged[type] ?? melee[type];
  const keys =
    mode === "ranged"
      ? [
          "range",
          "damage",
          "cycle",
          "penetration",
          "speed",
          "dispersion",
          "ammo",
          "blast",
          "shock",
        ]
      : [
          "reach",
          "damage",
          "cycle",
          "penetration",
          "shieldBreak",
          "effort",
          "handling",
        ];
  const stats = Object.fromEntries(keys.map((k, i) => [k, values[i]]));
  function adjust(pattern, changes) {
    if (pattern.test(id))
      for (const [k, v] of Object.entries(changes))
        if (k in stats) stats[k] *= v;
  }
  adjust(/short|compact|pocket|carbine|pistol-crossbow|hunting|light-|small-/, {
    range: 0.79,
    reach: 0.91,
    damage: 0.86,
    cycle: 0.84,
    effort: 0.8,
    dispersion: 1.1,
  });
  adjust(
    /two-handed|great-|greatsword|heavy-|zweihander|odachi|claymore|battle-axe|dane-axe|poleaxe|pollaxe|longsword|bastard-sword/,
    { reach: 1.22, damage: 1.34, cycle: 1.26, effort: 1.35, shieldBreak: 1.45 },
  );
  adjust(/bronze|stone-|wooden|obsidian|shark-tooth|bamboo/, {
    penetration: 0.42,
    damage: 0.89,
  });
  adjust(/longbow|long-bow|war-bow/, {
    range: 1.17,
    damage: 1.09,
    cycle: 1.08,
  });
  adjust(/composite|horn-bow|recurve|reflex/, {
    speed: 1.12,
    cycle: 0.94,
    range: 1.09,
  });
  adjust(/repeating-crossbow|zhuge-nu/, {
    cycle: 0.37,
    damage: 0.66,
    penetration: 0.54,
    range: 0.68,
  });
  adjust(/trebuchet/, { range: 1.27, cycle: 1.44, blast: 1.32, damage: 1.3 });
  adjust(/bombard|siege-gun|heavy-gun|naval-gun|32-pound|42-pound/, {
    range: 1.1,
    cycle: 1.41,
    blast: 1.45,
    damage: 1.38,
  });
  adjust(/rifled|whitworth|sharps|needle-gun/, {
    range: 1.13,
    dispersion: 0.79,
  });
  adjust(/percussion|caplock/, { cycle: 0.89, dispersion: 0.93 });
  adjust(/flintlock/, { cycle: 0.96 });
  adjust(/gatling|nordenfelt|agar-machine/, { cycle: 0.45 });
  adjust(/stake|cheval-de-frise/, { reach: 1.19, penetration: 1.45 });
  adjust(/floating|naval-mine|keg-torpedo|powder-ship/, {
    damage: 1.35,
    reach: 1.35,
  });
  adjust(
    /tomahawk|hatchet|boarding-axe|cutlass|machete|cinquedea|wakizashi|seax|acinaces|butterfly-sword/,
    { reach: 0.89, damage: 0.9, cycle: 0.79, effort: 0.78 },
  );
  adjust(/hussar|cavalry|shashka|kilij|shamshir/, {
    reach: 1.13,
    damage: 1.06,
    cycle: 1.09,
  });
  adjust(/stiletto|rondel|misericorde|main-gauche|katar|punch-dagger/, {
    penetration: 2.1,
    damage: 0.94,
    cycle: 0.92,
  });
  adjust(/rapier|smallsword|colichemarde/, {
    reach: 1.1,
    cycle: 0.88,
    effort: 0.84,
  });
  adjust(/bronze-jian|jian|chokuto/, { cycle: 0.92, effort: 0.92 });
  adjust(/bill|guisarme|hook|bearded|kopis|khopesh/, {
    shieldBreak: 1.56,
    cycle: 1.05,
  });
  adjust(/naginata|glaive|fauchard|gisarme|guisarme|sovnya|war-scythe/, {
    reach: 1.1,
    penetration: 0.78,
  });
  adjust(/polehammer|bec-de-|war-pick|raven-s-beak|lucerne-hammer/, {
    penetration: 1.3,
    cycle: 1.09,
  });
  adjust(/bardiche|lochaber|double-axe|guandao|bisento|zhanmadao/, {
    damage: 1.27,
    reach: 1.23,
    cycle: 1.3,
    effort: 1.25,
  });
  adjust(/quarterstaff|bo-staff|staff-club/, {
    reach: 1.44,
    cycle: 0.81,
    penetration: 0.53,
  });
  adjust(/long-spear|yari|kontos|awlpike|langdebeve/, {
    reach: 1.14,
    cycle: 1.1,
  });
  adjust(/assegai|iklwa|boarding-pike/, {
    reach: 0.75,
    cycle: 0.85,
    effort: 0.88,
  });
  adjust(/staff-sling|lead-bullet-sling/, {
    range: 1.18,
    damage: 1.22,
    cycle: 1.19,
  });
  adjust(/arbalest|windlass|cranequin/, {
    penetration: 1.1,
    range: 1.25,
    damage: 1.42,
    cycle: 1.6,
  });
  adjust(/blunderbuss|howdah/, { range: 0.49, damage: 1.3, dispersion: 1.8 });
  adjust(/derringer|deringer|bull-dog|velo-dog/, {
    range: 0.61,
    damage: 0.8,
    dispersion: 1.42,
  });
  adjust(/pepperbox|double-barrel|double-derringer|revolving/, {
    cycle: 0.68,
    dispersion: 1.17,
  });
  adjust(/duelling|target-pistol|sharpshooter/, {
    range: 1.24,
    dispersion: 0.64,
  });
  adjust(/dragoon-revolver|walker-colt|lemat|webley|colt-single-action/, {
    damage: 1.22,
    cycle: 1.08,
    penetration: 1.12,
  });
  adjust(/pinfire|1851-navy|paterson|sidehammer/, {
    cycle: 1.18,
    damage: 0.91,
  });
  adjust(
    /mauser|schmidt-rubin|mosin|krag|gewehr|lee-enfield|lee-metford|lebel|carcano|mannlicher|berthier/,
    { range: 1.23, penetration: 1.11, dispersion: 0.84, speed: 1.17 },
  );
  adjust(/winchester|henry-rifle|spencer|marlin|volcanic|ring-lever/, {
    range: 0.86,
    cycle: 0.79,
    penetration: 0.89,
  });
  adjust(/swivel|falconet|mountain-gun|leather-cannon|robinet/, {
    blast: 0.62,
    range: 0.71,
    cycle: 0.69,
    damage: 0.78,
  });
  adjust(/quick-firing|qf-|canon-de-75-modele-1897/, { cycle: 0.43 });
  adjust(/parrott|armstrong|ordnance-rifle|krupp|breech-load|rbl-|bl-|rml-/, {
    range: 1.16,
    dispersion: 0.76,
  });
  adjust(/carronade|demi-cannon/, { range: 0.67, damage: 1.23 });
  const pounds = id.match(/(?:^|-)([0-9]+)-pounder/);
  if (pounds && stats.blast) {
    const scale = Math.max(0.65, Math.min(2, (Number(pounds[1]) / 12) ** 0.27));
    stats.blast *= scale;
    stats.damage *= Math.sqrt(scale);
    stats.cycle *= Math.sqrt(scale);
  }
  Object.assign(stats, named[id]);
  stats.penetration = Math.min(
    mode === "ranged" ? 0.96 : 0.8,
    stats.penetration,
  );
  if (stats.reach) stats.reach = Math.max(1.43, Math.min(6.5, stats.reach));
  for (const k in stats) stats[k] = Number(stats[k].toFixed(3));
  return {
    profile,
    stats: {
      mode,
      ...stats,
      basis: named[id] ? "model estimate" : type + " estimate",
    },
  };
}

// These are game design choices, independent of the historical evidence.
// A longer weapon is harder to aim. More power takes longer to recover.
// Extra armor bypass costs effort or projectile speed.
export function tune(stats, [length, power, piercing]) {
  const s = { ...stats };
  if (s.range) {
    s.range = Math.round(s.range * (1 + 0.035 * length));
    s.dispersion *= 1 + 0.04 * length;
    s.speed *= 1 - 0.025 * piercing;
  } else {
    s.reach = Math.max(1.43, s.reach + 0.045 * length);
    s.handling -= length;
    s.effort *= 1 + 0.04 * piercing;
  }
  s.damage *= 1 + 0.045 * power;
  s.cycle *= 1 + 0.05 * power;
  s.penetration += 0.012 * piercing;
  s.basis = "game balance variant";
  for (const k in s)
    if (typeof s[k] === "number") s[k] = Number(s[k].toFixed(3));
  return s;
}
