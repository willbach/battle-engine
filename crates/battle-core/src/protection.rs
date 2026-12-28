use crate::*;
use std::sync::LazyLock;

// Order matches content/defenses/materials.json columns.
#[derive(Clone, Copy, Debug, Deserialize, PartialEq)]
#[serde(rename_all = "lowercase")]
pub(crate) enum Impact {
    Cut,
    Chop,
    Thrust,
    Impact,
    Arrow,
    Bolt,
    Bullet,
    Heavy,
    Blast,
}
impl Impact {
    pub(crate) fn default_for(w: Weapon) -> Self {
        match w {
            Weapon::Sword => Self::Cut,
            Weapon::Axe => Self::Chop,
            Weapon::Spear | Weapon::Pike | Weapon::Dagger => Self::Thrust,
            Weapon::Bow => Self::Arrow,
            Weapon::Crossbow => Self::Bolt,
            Weapon::Matchlock => Self::Bullet,
            Weapon::Cannon | Weapon::Catapult => Self::Heavy,
        }
    }
    pub(crate) fn at_distance(self, p: f32, d: f32, range: f32) -> f32 {
        let fraction = (d / range.max(1.)).clamp(0., 1.);
        match self {
            Self::Bullet => p * (1. - 0.48 * fraction * fraction),
            Self::Arrow | Self::Bolt => {
                let close = 40f32.min(range * 0.4);
                let floor = if self == Self::Arrow { 0.05 } else { 0.1 };
                p + (p.min(floor) - p) * ((d - close) / (range - close).max(1.)).clamp(0., 1.)
            }
            _ => p,
        }
    }
    // Fraction stopped on the protected part of the target. Flexible armor
    // absorbs cuts but transmits impact. Rigid armor resists low-energy hits.
    fn stopped(self, resistance: f32, penetration: f32) -> f32 {
        let p = penetration.clamp(0., 1.);
        let bypass = match self {
            Self::Bullet => ((p - resistance + 0.12) / 0.42).clamp(0., 0.96),
            Self::Arrow | Self::Bolt => p * (1. - resistance) * 0.95,
            Self::Heavy | Self::Blast => p * 0.68,
            Self::Impact => p * 0.36,
            Self::Cut => p * (1. - resistance) * 0.65,
            Self::Thrust | Self::Chop => p * (1.12 - resistance) * 0.9,
        };
        resistance * (1. - bypass)
    }
}
#[derive(Debug, Deserialize)]
struct Item {
    id: String,
    key: u32,
    slot: String,
    coverage: f32,
    burden: f32,
    size: usize,
    resistance: [f32; 9],
}
#[derive(Deserialize)]
struct Catalog {
    items: Vec<Item>,
}
static ITEMS: LazyLock<Vec<Item>> = LazyLock::new(|| {
    let mut c: Catalog =
        serde_json::from_str(include_str!("../../../content/defenses/catalog.json"))
            .expect("defensive equipment");
    c.items.sort_by_key(|r| r.key);
    c.items
});
const SLOTS: [&str; 5] = ["body", "head", "limbs", "shield", "mount"];
#[derive(Clone, Copy, Debug, Default)]
pub(crate) struct Protection([Option<&'static Item>; 5]);
impl Protection {
    pub(crate) fn named(names: &[Option<String>; 5]) -> Option<Self> {
        let mut out = Self::default();
        for (i, name) in names.iter().enumerate() {
            if let Some(n) = name {
                out.0[i] = Some(ITEMS.iter().find(|r| r.id == *n && r.slot == SLOTS[i])?)
            }
        }
        Some(out)
    }
    fn from_keys(keys: [u32; 5]) -> Option<Self> {
        let mut out = Self::default();
        for (i, k) in keys.into_iter().enumerate() {
            if k == 0 {
                continue;
            }
            let r = &ITEMS[ITEMS.binary_search_by_key(&k, |r| r.key).ok()?];
            if r.slot != SLOTS[i] {
                return None;
            }
            out.0[i] = Some(r);
        }
        Some(out)
    }
    pub(crate) fn size(self) -> Option<usize> {
        self.0[3].map(|r| r.size)
    }
    pub(crate) fn clear_shield(&mut self) {
        self.0[3] = None
    }
    pub(crate) fn custom(self) -> bool {
        self.0.iter().any(Option::is_some)
    }
    pub(crate) fn shield(self) -> bool {
        self.0[3].is_some()
    }
    pub(crate) fn armor_factor(self, impact: Impact, p: f32, legacy: f32) -> f32 {
        let mount = self.0[4].map_or(1., |r| {
            1. - 0.34 * r.coverage * 0.01 * impact.stopped(r.resistance[impact as usize] * 0.01, p)
        });
        if self.0[..3].iter().all(Option::is_none) {
            return legacy * mount;
        }
        // Expected exposure across the formation. A body selection replaces
        // the roster armor. A helmet alone keeps the roster's torso protection.
        let mut stopped = 0.;
        for (i, weight) in [0.62, 0.16, 0.22].into_iter().enumerate() {
            if let Some(item) = self.0[i] {
                stopped += weight
                    * item.coverage
                    * 0.01
                    * impact.stopped(item.resistance[impact as usize] * 0.01, p);
            } else if self.0[0].is_none() {
                stopped += weight * (1. - legacy)
            }
        }
        (1. - stopped).clamp(0., 1.) * mount
    }
    pub(crate) fn burden(self) -> f32 {
        self.0.iter().flatten().map(|r| r.burden).sum()
    }
}
impl Formation {
    pub(crate) fn dressed(&self, mut s: Spec) -> Spec {
        let gear = self.protection;
        if !gear.custom() {
            return equipped(s, self.control.shield_size);
        }
        if let Some(shield) = gear.0[3] {
            s.shield = shield.coverage * 0.01
        } else {
            let q = SHIELDS[self.control.shield_size];
            s.speed *= q.speed;
            s.shield = q.block;
        }
        let load = gear.burden();
        s.speed *= 1. - 0.012 * load;
        s.stamina /= 1. + 0.023 * load;
        if gear.0[0].is_some() {
            s.load = if load >= 9. {
                Load::Heavy
            } else if load >= 5. {
                Load::Medium
            } else {
                Load::Light
            }
        }
        s
    }
}
impl World {
    pub fn set_protection(&mut self, id: usize, keys: [u32; 5]) -> bool {
        if self.phase != 0 || id >= FORMATIONS || self.units[id].alive == 0 {
            return false;
        }
        let Some(gear) = Protection::from_keys(keys) else {
            return false;
        };
        if gear.0[4].is_some() && self.specs[self.units[id].kind].category != Category::Cavalry {
            return false;
        }
        let u = &mut self.units[id];
        if let Some(size) = gear.size() {
            u.control.shield_size = size
        } else if u.protection.shield() {
            u.control.shield_size = 0
        }
        u.protection = gear;
        u.cohesion = 0.;
        true
    }
    pub fn defense_key(&self, id: usize, slot: usize) -> u32 {
        self.units
            .get(id)
            .and_then(|u| u.protection.0.get(slot))
            .and_then(|r| *r)
            .map_or(0, |r| r.key)
    }
    pub(crate) fn shield_stop(
        &self,
        j: usize,
        incoming: Point,
        impact: Impact,
        p: f32,
        breakage: f32,
    ) -> f32 {
        let soldier = self.soldiers[j];
        let u = &self.units[soldier.unit];
        let Some(item) = u.protection.0[3] else {
            return 0.;
        };
        let facing = front(u.angle).dot(incoming.norm());
        if u.routed || facing <= 0.35 || impact == Impact::Blast {
            return 0.;
        }
        let mut angle = ((facing - 0.35) / 0.5).clamp(0., 1.);
        let mut coverage = item.coverage * 0.01;
        if item.size >= 2 && self.formation_ready(soldier.unit) {
            let mut neighbors = 0;
            self.grid.near(soldier.p, 2.7, |k| {
                let other = self.soldiers[k];
                if k != j
                    && other.active()
                    && other.unit == soldier.unit
                    && other.p.dist(soldier.p) < 2.6
                {
                    neighbors += 1
                }
            });
            if neighbors >= 2 {
                // Overlap covers part of the oblique arc, but never the rear.
                angle += (1. - angle) * 0.65 * u.cohesion;
                coverage += (1. - coverage) * 0.65 * u.cohesion
            }
        }
        angle
            * coverage
            * impact.stopped(item.resistance[impact as usize] * 0.01, p)
            * (1. - breakage.clamp(0., 1.))
    }
}

// The Atlas shows one item on an otherwise unprotected target, before
// charge, guard strain, formation support and hit probability.
pub fn item_reduction(key: u32, weapon: u32, distance: f32, rear: bool) -> f32 {
    let Ok(i) = ITEMS.binary_search_by_key(&key, |r| r.key) else {
        return -1.;
    };
    let item = &ITEMS[i];
    let Some((style, p, breaker)) = arsenal::study(weapon, distance) else {
        return -1.;
    };
    let weight = match item.slot.as_str() {
        "body" => 0.62,
        "head" => 0.16,
        "limbs" => 0.22,
        "mount" => 0.34,
        "shield" if !rear && style != Impact::Blast => 1. - breaker.clamp(0., 1.),
        _ => 0.,
    };
    weight * item.coverage * 0.01 * style.stopped(item.resistance[style as usize] * 0.01, p)
}

#[cfg(test)]
mod tests {
    use super::*;
    fn key(name: &str) -> u32 {
        ITEMS.iter().find(|r| r.id == name).unwrap().key
    }
    fn hit(weapon: &str, kind: usize, armor: &str, shield: u32, back: bool, travel: f32) -> f32 {
        let mut w = World::new();
        for s in &mut w.soldiers {
            s.hp = 0.
        }
        let k = arsenal::weapon_id(weapon, kind, false).unwrap();
        assert!(w.configure_kit(PER_SIDE, kind, 1, k, 0));
        w.soldiers[PER_SIDE * PER_UNIT].hp = 0.;
        w.set_shield(0, 0);
        assert!(w.set_protection(0, [key(armor), 0, 0, shield, 0]));
        let at = Point { x: -110., z: 4. };
        w.units[0].angle = if back { std::f32::consts::PI } else { 0. };
        w.soldiers[0].p = at;
        w.soldiers[0].hp = 100.;
        w.grid.rebuild(&w.soldiers);
        let s = w.active_spec(PER_SIDE);
        w.projectiles.push(Projectile {
            distance: travel,
            p: Point { x: -110., z: 0. },
            y: terrain_height(at) + 1.,
            velocity: Point { x: 0., z: 240. },
            vy: 0.,
            gravity: 0.,
            age: 0.,
            life: 1.,
            kind,
            source: PER_SIDE,
            damage: 100.,
            penetration: s.penetration,
            blast: s.blast,
            shock: 0.,
        });
        w.fly();
        assert!(w.damage[0] > 0.);
        w.damage[0]
    }
    #[test]
    fn actual_shots_use_facing_and_range() {
        let arrow = |shield, back| hit("english-longbow", 2, "gambeson", shield, back, 15.);
        let bare = arrow(0, false);
        assert_eq!(arrow(key("pavise"), true), bare);
        assert!(arrow(key("pavise"), false) < arrow(key("buckler"), false));
        assert!(arrow(key("buckler"), false) < bare);
        let bullet = |d| hit("matchlock-gun", 3, "steel-cuirass", 0, false, d);
        assert!(bullet(80.) < bullet(10.));
        println!("100-point hit: arrows unshielded {bare:.1}, front pavise {:.1}, rear pavise {:.1}. Matchlock vs steel close {:.1}, far {:.1}",arrow(key("pavise"),false),arrow(key("pavise"),true),bullet(10.),bullet(80.));
    }
    #[test]
    fn armor_and_shield_load_changes_speed_stamina_and_footing() {
        let mut w = World::new();
        w.configure(0, 2);
        w.set_protection(0, [key("unarmored"), 0, 0, 0, 0]);
        let bare = w.active_spec(0);
        w.set_protection(
            0,
            [
                key("steel-cuirass"),
                key("armet"),
                key("gauntlets"),
                key("pavise"),
                0,
            ],
        );
        let s = w.active_spec(0);
        assert!(s.speed < bare.speed && s.stamina < bare.stamina);
        assert_eq!(s.load, Load::Heavy);
        assert_eq!(bare.load, Load::Light);
    }
    #[test]
    fn supported_named_shields_require_facing_and_close_order() {
        let mut w = World::new();
        w.configure(0, 7);
        assert!(w.set_protection(0, [0, 0, 0, key("scutum"), 0]));
        let protection =
            |w: &World| w.shield_stop(5, front(w.units[0].angle), Impact::Arrow, 0.6, 0.);
        let isolated = protection(&w);
        w.set_density(0, 2);
        w.units[0].cohesion = 1.;
        for i in 0..100 {
            w.soldiers[i].p = slot(&w.units[0], w.specs[7], i);
        }
        w.grid.rebuild(&w.soldiers);
        assert!(protection(&w) > isolated);
        w.units[0].routed = true;
        assert_eq!(protection(&w), 0.);
    }
    #[test]
    fn controlled_melee_across_seeds() {
        for (name, kind) in [("sword", 7), ("mace", 8), ("spear", 0)] {
            let mut damage = [0.; 4];
            for (i, armor) in ["unarmored", "gambeson", "riveted-mail", "steel-cuirass"]
                .iter()
                .enumerate()
            {
                let mut w = World::new();
                assert!(w.configure_kit(
                    0,
                    kind,
                    1,
                    arsenal::weapon_id(name, kind, false).unwrap(),
                    0
                ));
                w.configure_size(PER_SIDE, 7, 1);
                w.set_shield(PER_SIDE, 0);
                w.set_protection(PER_SIDE, [key(armor), 0, 0, 0, 0]);
                let target = PER_SIDE * PER_UNIT;
                for (j, s) in w.soldiers.iter_mut().enumerate() {
                    if j != 0 && j != target {
                        s.hp = 0.
                    }
                }
                w.soldiers[0].p = Point { x: -110., z: 1.55 };
                w.soldiers[target].p = Point { x: -110., z: 0. };
                w.grid.rebuild(&w.soldiers);
                for seed in 1..=64 {
                    w.set_seed(10931 * seed);
                    w.soldiers[0].cooldown = 0.;
                    w.units[0].fatigue = 0.;
                    w.soldiers[target].strain = 0.;
                    w.soldiers[target].cooldown = 5.;
                    w.melee();
                    damage[i] += w.damage[target];
                }
            }
            println!("{name} damage across 64 strikes (none, padded, mail, plate): {damage:?}");
            assert!(damage[0] > damage[1] && damage[0] > damage[2] && damage[0] > damage[3]);
            if name == "mace" {
                assert!(damage[1] < damage[2])
            } else {
                assert!(damage[1] > damage[2])
            }
        }
    }
}
