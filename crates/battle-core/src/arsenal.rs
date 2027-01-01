use crate::*;
use std::sync::OnceLock;

#[derive(Debug, Deserialize, PartialEq, Copy, Clone)]
#[serde(rename_all = "lowercase")]
enum Mode {
    Melee,
    Ranged,
    Mine,
    Obstacle,
}
#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct Stats {
    impact: Impact,
    mode: Mode,
    damage: f32,
    cycle: f32,
    penetration: f32,
    #[serde(default)]
    reach: f32,
    #[serde(default)]
    range: f32,
    #[serde(default)]
    handling: f32,
    #[serde(default)]
    effort: f32,
    #[serde(default)]
    shield_break: f32,
    #[serde(default)]
    speed: f32,
    #[serde(default)]
    dispersion: f32,
    #[serde(default)]
    ammo: u32,
    #[serde(default)]
    blast: f32,
    #[serde(default)]
    shock: f32,
}
#[derive(Debug, Deserialize)]
struct Record {
    family: String,
    key: u32,
    primary: Vec<usize>,
    secondary: Vec<usize>,
    stats: Stats,
    id: String,
}
fn catalog() -> &'static [Record] {
    static DATA: OnceLock<Vec<Record>> = OnceLock::new();
    DATA.get_or_init(|| {
        let mut entries: Vec<Record> =
            serde_json::from_str(include_str!("../../../content/arsenal/ratings.json"))
                .expect("weapon data");
        entries.sort_unstable_by_key(|r| r.key);
        entries
    })
}
// Two precomputed specs per equipped formation. No string matching during play.
#[derive(Clone, Debug)]
pub(crate) struct Kit {
    pub(crate) bayonet: bool,
    impacts: [Impact; 2],
    keys: [u32; 2],
    primary: Spec,
    contact: Spec,
    dispersion: f32,
    mode: Mode,
}
impl Formation {
    pub(crate) fn impact(&self, weapon: Weapon, contact: bool) -> Impact {
        self.kit.as_ref().map_or_else(
            || Impact::default_for(weapon),
            |k| k.impacts[contact as usize],
        )
    }
    pub(crate) fn primary(&self, base: Spec) -> Spec {
        self.kit.as_ref().map_or(base, |k| k.primary)
    }
    pub(crate) fn contact(&self, base: Spec) -> Spec {
        self.kit
            .as_ref()
            .map_or_else(|| sidearm(base), |k| k.contact)
    }
    pub(crate) fn dispersion(&self) -> f32 {
        self.kit.as_ref().map_or(1., |k| k.dispersion)
    }
    pub(crate) fn fixed(&self) -> bool {
        self.kit
            .as_ref()
            .is_some_and(|k| matches!(k.mode, Mode::Mine | Mode::Obstacle))
    }
    pub(crate) fn mine(&self) -> bool {
        self.kit.as_ref().is_some_and(|k| k.mode == Mode::Mine)
    }
}
impl Stats {
    fn apply(&self, mut s: Spec, regular: Spec) -> Spec {
        if self.mode == Mode::Ranged {
            s.range = self.range;
            s.reload = self.cycle * s.reload / regular.reload;
            s.shot_damage = self.damage;
            s.penetration = self.penetration;
            s.flight_speed = self.speed;
            s.shock = self.shock;
            s.blast = self.blast;
            s.ammo = self.ammo;
        } else {
            s.reach = self.reach;
            s.damage = self.damage * s.damage / regular.damage;
            s.melee_seconds = self.cycle * s.melee_seconds / regular.melee_seconds;
            s.melee_penetration = self.penetration;
            s.shield_break = self.shield_break;
            s.attack += self.handling;
            s.stamina /= self.effort;
        }
        s
    }
}
impl World {
    pub fn weapon_key(&self, id: usize, slot: usize) -> u32 {
        self.units
            .get(id)
            .and_then(|u| u.kit.as_ref())
            .and_then(|k| k.keys.get(slot))
            .copied()
            .unwrap_or(0)
    }
    pub fn configure_kit(
        &mut self,
        id: usize,
        kind: usize,
        count: usize,
        key: u32,
        secondary: u32,
    ) -> bool {
        let Some(kit) = resolve(&self.specs, kind, [key, secondary]) else {
            return false;
        };
        if !self.configure_size(id, kind, count) {
            return false;
        }
        let u = &mut self.units[id];
        u.ammo = kit.primary.ammo;
        u.kit = Some(kit);
        true
    }
}
pub(crate) fn weapon_id(name: &str, kind: usize, secondary: bool) -> Option<u32> {
    catalog()
        .iter()
        .find(|r| {
            r.id == name
                && if secondary {
                    r.secondary.contains(&kind)
                } else {
                    r.primary.contains(&kind)
                }
        })
        .map(|r| r.key)
}
pub(crate) fn takes_bayonet(key: u32) -> bool {
    catalog().iter().any(|r| {
        r.key == key
            && matches!(
                r.family.as_str(),
                "Musket" | "Rifle" | "Breechloader" | "Repeater"
            )
    })
}
pub(crate) fn resolve(specs: &[Spec], kind: usize, [key, secondary]: [u32; 2]) -> Option<Box<Kit>> {
    if key == 0 {
        return None;
    }
    let Some(&base) = specs.get(kind) else {
        return None;
    };
    let regular = specs[base.base_kind];
    let rows = catalog();
    let lookup = |key| {
        rows.binary_search_by_key(&key, |r| r.key)
            .ok()
            .map(|i| &rows[i])
    };
    let Some(r) = lookup(key) else { return None };
    if !r.primary.contains(&kind) {
        return None;
    }
    let primary = r.stats.apply(base, regular);
    let mut melee_impact = if r.stats.mode == Mode::Ranged {
        Impact::default_for(base.sidearm.unwrap_or(Weapon::Dagger))
    } else {
        r.stats.impact
    };
    let mut bayonet = false;
    let contact = if secondary == 0 {
        sidearm(primary)
    } else {
        let Some(other) = lookup(secondary) else {
            return None;
        };
        if !other.secondary.contains(&kind) {
            return None;
        }
        melee_impact = other.stats.impact;
        let mut s = other.stats.apply(sidearm(base), sidearm(regular));
        if other.family == "Bayonet" && base.base_kind == 3 {
            if !takes_bayonet(key) {
                return None;
            }
            bayonet = true;
            s.weapon = Weapon::Spear;
            s.range = 0.;
        }
        s
    };
    Some(Box::new(Kit {
        bayonet,
        impacts: [r.stats.impact, melee_impact],
        keys: [key, secondary],
        primary,
        contact,
        dispersion: r.stats.dispersion,
        mode: r.stats.mode,
    }))
}

#[cfg(test)]
mod tests {
    use super::*;
    fn key(name: &str) -> u32 {
        catalog().iter().find(|r| r.id == name).unwrap().key
    }
    fn duel(name: &str, kind: usize, other: u32, distance: f32, seed: u32) -> World {
        let mut w = World::new();
        for s in &mut w.soldiers {
            s.hp = 0.;
        }
        for u in &mut w.units {
            u.alive = 0;
            u.withdrawn = true;
        }
        for (id, z, angle) in [
            (0, distance / 2., 0.),
            (PER_SIDE, -distance / 2., std::f32::consts::PI),
        ] {
            let u = &mut w.units[id];
            u.withdrawn = false;
            u.position = Point { x: -120., z };
            u.angle = angle;
            u.facing = angle;
            if id == 0 {
                assert!(w.configure_kit(id, kind, 1, key(name), other))
            } else {
                assert!(w.configure_size(id, 7, if kind == 3 { 10 } else { 1 }))
            }
            w.units[id].reload = 0.;
            w.soldiers[id * PER_UNIT].p = Point { x: -120., z };
        }
        w.grid.rebuild(&w.soldiers);
        w.set_seed(seed);
        w.begin(false);
        w.units[0].target = Some(PER_SIDE);
        w.units[PER_SIDE].enemy_visible = true;
        w
    }
    #[test]
    fn all_ratings_feed_combat_specs() {
        let mut w = World::new();
        for r in catalog() {
            let kind = r.primary[0];
            assert!(w.configure_kit(0, kind, 1, r.key, 0), "{}", r.id);
            let s = w.active_spec(0);
            let t = &r.stats;
            if t.mode == Mode::Ranged {
                assert!(s.range > s.min_range && s.reload > 0.);
                assert_eq!(
                    (
                        s.range,
                        s.shot_damage,
                        s.penetration,
                        s.flight_speed,
                        s.ammo,
                        s.blast,
                        s.shock
                    ),
                    (
                        t.range,
                        t.damage,
                        t.penetration,
                        t.speed,
                        t.ammo,
                        t.blast,
                        t.shock
                    )
                );
                assert_eq!(w.units[0].dispersion(), t.dispersion);
                assert!((s.reload - t.cycle).abs() < 0.001);
            } else {
                assert_eq!(
                    (s.reach, s.melee_penetration, s.shield_break),
                    (t.reach, t.penetration, t.shield_break)
                );
                assert!((s.damage - t.damage).abs() < 0.001);
                assert!((s.melee_seconds - t.cycle).abs() < 0.001);
                assert_eq!(s.attack, w.specs[kind].attack + t.handling);
                assert_eq!(s.stamina, w.specs[kind].stamina / t.effort);
            }
        }
    }
    #[test]
    fn one_gunner_fires_one_projectile() {
        let mut w = duel("matchlock-gun", 3, 0, 37., 7);
        w.shoot();
        assert_eq!(w.projectiles.len(), 1);
    }
    #[test]
    fn reach_contact_and_sidearms() {
        for (name, kind, other, can_hit) in [
            ("gladius", 7, 0, false),
            ("rapier", 7, 0, true),
            ("bow", 2, key("gladius"), false),
            ("bow", 2, key("rapier"), true),
        ] {
            let mut w = duel(name, kind, other, 1.94, 15);
            w.melee();
            assert_eq!(w.soldiers[0].cooldown > 0., can_hit, "{name} {other}");
            if other != 0 {
                w.set_melee_mode(0, true);
                assert_eq!(w.active_spec(0).range, 0.);
                assert_eq!(w.active_spec(0).reach > 1.94, can_hit);
            }
        }
    }
    #[test]
    fn same_archer_different_range_and_volley() {
        for (name, in_range) in [("short-bow", false), ("english-longbow", true)] {
            let mut w = duel(name, 2, 0, 131., 15);
            w.shoot();
            assert_eq!(w.units[0].shots > 0, in_range);
            if in_range {
                let p = &w.projectiles[0];
                assert_eq!(p.damage, 74.);
                assert_eq!(p.penetration, 0.71);
                assert_eq!(w.units[0].ammo, 27);
                assert!((w.units[0].reload - 3.75).abs() < 0.001);
            }
        }
    }
    #[test]
    fn mine_triggers_once_and_obstacle_repeats() {
        for (name, repeat) in [("land-mine", false), ("caltrop", true)] {
            let mut w = duel(name, 0, 0, 1.6, 15);
            w.melee();
            assert!(w.damage[PER_SIDE * PER_UNIT] > 0.);
            w.soldiers[0].cooldown = (w.soldiers[0].cooldown - 20.).max(0.);
            w.melee();
            assert_eq!(w.damage[PER_SIDE * PER_UNIT] > 0., repeat);
        }
    }
    #[test]
    #[ignore = "run in release mode for paired trials"]
    fn paired_trials() {
        for (a, b, kind, dist) in [
            ("short-bow", "english-longbow", 2, 131.),
            ("gladius", "rapier", 7, 1.94),
            ("matchlock-gun", "mauser-c96", 3, 37.),
        ] {
            let mut results = [(0, 0., 0.); 2];
            for seed in 1..=24 {
                for (idx, name) in [a, b].iter().enumerate() {
                    let mut w = duel(name, kind, 0, dist, seed * 10931);
                    w.hold(PER_SIDE);
                    w.hold(0);
                    w.units[0].target = Some(PER_SIDE);
                    for _ in 0..360 {
                        w.step();
                        if w.units[PER_SIDE].alive == 0 {
                            break;
                        }
                    }
                    results[idx].0 += w.units[0].shots;
                    results[idx].1 += w.units[0].control.damage;
                    results[idx].2 += w.units[0].fatigue;
                }
            }
            println!("{a} vs {b} (volleys, damage, fatigue): {results:?}");
            assert_ne!(results[0].1, results[1].1);
            if kind == 2 || kind == 3 {
                assert!(results[1].0 > results[0].0)
            }
        }
    }
}

pub(crate) fn study(key: u32, distance: f32) -> Option<(Impact, f32, f32)> {
    let entries = catalog();
    let r = &entries[entries.binary_search_by_key(&key, |r| r.key).ok()?].stats;
    if !distance.is_finite() || distance < 0. || distance > r.range.max(r.reach) {
        return None;
    }
    let p = if r.mode == Mode::Ranged {
        r.impact.at_distance(r.penetration, distance, r.range)
    } else {
        r.penetration
    };
    Some((
        r.impact,
        p,
        if r.mode == Mode::Obstacle {
            1.
        } else {
            r.shield_break
        },
    ))
}
