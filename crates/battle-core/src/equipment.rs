use crate::*;
#[derive(Clone, Copy, Deserialize, Debug, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum Category {
    Infantry,
    Cavalry,
    Siege,
}
#[derive(Clone, Copy, Deserialize, Debug, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum Weapon {
    Dagger,
    Spear,
    Pike,
    Sword,
    Axe,
    Bow,
    Crossbow,
    Matchlock,
    Cannon,
    Catapult,
}
#[derive(Clone, Copy, Deserialize, Debug, Default)]
pub struct Bonus {
    pub attack: f32,
    pub damage: f32,
}
#[derive(Clone, Copy, Deserialize, Debug, Default)]
#[serde(default)]
pub struct Matchups {
    pub infantry: Bonus,
    pub cavalry: Bonus,
    pub siege: Bonus,
    pub shielded: Bonus,
    pub pike: Bonus,
}
pub fn matchup(a: Spec, b: Spec) -> Bonus {
    let base = match b.category {
        Category::Infantry => a.matchup_bonuses.infantry,
        Category::Cavalry => a.matchup_bonuses.cavalry,
        Category::Siege => a.matchup_bonuses.siege,
    };
    let shield = if b.shield > 0. {
        a.matchup_bonuses.shielded
    } else {
        Bonus::default()
    };
    let pike = if b.weapon == Weapon::Pike {
        a.matchup_bonuses.pike
    } else {
        Bonus::default()
    };
    Bonus {
        attack: (base.attack + shield.attack + pike.attack).clamp(-30., 30.),
        damage: (base.damage + shield.damage + pike.damage).clamp(-20., 20.),
    }
}
// Archers also defend themselves with this weapon if caught while firing.
pub(crate) fn sidearm(mut s: Spec) -> Spec {
    let Some(weapon) = s.sidearm else { return s };
    s.weapon = weapon;
    s.range = 0.;
    s.min_reach = 0.;
    s.reach = match weapon {
        Weapon::Dagger => 1.45,
        Weapon::Axe => 1.9,
        _ => 1.8,
    };
    if weapon == Weapon::Dagger {
        s.damage *= 0.78;
        s.melee_seconds *= 0.8;
    }
    if weapon == Weapon::Axe {
        s.damage *= 1.17;
        s.melee_seconds *= 1.15;
        s.shield_break = 0.15;
    }
    s
}
pub fn spacing(u: &Formation, s: Spec) -> f32 {
    (s.spacing * [1.5, 1., 0.76][u.density]).max(s.radius * 2. + 0.04)
}
impl World {
    pub fn set_melee_mode(&mut self, id: usize, enabled: bool) {
        let Some(u) = self.units.get_mut(id) else {
            return;
        };
        if self.phase == 2
            || u.routed
            || u.withdrawn
            || u.alive == 0
            || u.melee_mode == enabled
            || (self.specs[u.kind].sidearm.is_none() && !u.has_bayonet())
        {
            return;
        }
        u.melee_mode = enabled;
        // Switching roles cannot create a fresh load or resume a stale volley.
        u.gun_fire.clear();
        u.runup = 0.;
        u.charge = 0.;
        u.blocked_fire = false;
        if !u.has_bayonet() && u.target.take().is_some() {
            u.route.clear();
            u.goal = u.position;
        }
        if !enabled && u.density == 2 && !u.has_bayonet() {
            self.set_density(id, 1);
        }
    }
    pub(crate) fn active_spec(&self, id: usize) -> Spec {
        let u = &self.units[id];
        let base = self.specs[u.kind];
        u.dressed(if u.melee_mode {
            u.contact(base)
        } else {
            u.primary(base)
        })
    }
    pub fn set_density(&mut self, id: usize, density: usize) {
        if id >= FORMATIONS || density > 2 || self.phase == 2 {
            return;
        }
        let u = &mut self.units[id];
        if u.routed || u.withdrawn || u.alive == 0 || u.density == density {
            return;
        }
        if u.kind % 11 == 3 && density == 2 {
            if u.alive < 12 || u.crossing.is_some() {
                return;
            }
            u.facing = u.angle;
            u.gun_fire.clear();
            u.hold = true;
        }
        if density == 2 {
            if self.specs[u.kind].sidearm.is_some() && !u.melee_mode {
                return;
            }
            u.running = false;
        }
        if u.square() {
            u.gun_fire.clear();
        }
        u.density = density;
        u.square_until = 0;
        u.square_files = None;
        if u.square() {
            let start = id * PER_UNIT;
            u.square_files =
                Some(u.assign_square(self.specs[u.kind], &self.soldiers[start..start + PER_UNIT]));
        }
        u.cohesion = 0.;
        u.runup = 0.;
        u.charge = 0.;
    }
    pub(crate) fn formation_ready(&self, id: usize) -> bool {
        let u = &self.units[id];
        let turn = (u.facing - u.angle + std::f32::consts::PI).rem_euclid(std::f32::consts::TAU)
            - std::f32::consts::PI;
        u.density == 2
            && u.cohesion >= 0.7
            && u.disruption < 0.25
            && u.route.is_empty()
            && !u.routed
            && !u.withdrawn
            && u.alive > 0
            && turn.abs() < 0.15
    }
    pub(crate) fn update_cohesion(&mut self) {
        let mut ranks = [0; FORMATIONS];
        let mut settled = [0.; FORMATIONS];
        let rotations: [_; FORMATIONS] = std::array::from_fn(|i| self.units[i].angle.sin_cos());
        for (i, s) in self.soldiers.iter().enumerate() {
            if !s.active() {
                continue;
            }
            let u = &self.units[s.unit];
            let spec = equipped(self.specs[u.kind], u.control.shield_size);
            let error = if self.assault.posted(s.unit) {
                0.
            } else {
                s.p.dist(slot_with_rotation(
                    u,
                    spec,
                    if u.square() {
                        u.square_file(i % PER_UNIT)
                    } else {
                        ranks[s.unit]
                    },
                    rotations[s.unit],
                ))
            };
            settled[s.unit] += (1. - error / (spacing(u, spec) * 0.8)).clamp(0., 1.);
            ranks[s.unit] += 1;
        }
        for (id, u) in self.units.iter_mut().enumerate() {
            u.disruption = (u.disruption - DT * 0.08).max(0.);
            let turning =
                (u.facing - u.angle).sin().abs() > 0.15 || (u.facing - u.angle).cos() < 0.;
            let target = if u.routed || turning || (u.running && !u.route.is_empty()) {
                0.
            } else {
                settled[id] / ranks[id].max(1) as f32
                    * (1. - u.disruption)
                    * if u.motion && terrain::at_on(self.map, u.position) == Some(0) {
                        0.55
                    } else {
                        1.
                    }
            };
            let recovery = if u.morale < 38. {
                0.08
            } else if u.morale < 55. {
                0.14
            } else {
                0.2
            };
            u.cohesion += (target - u.cohesion).clamp(-DT * 0.8, DT * recovery);
        }
    }
    // Local support prevents an isolated soldier from receiving a wall bonus.
    pub(crate) fn shield_block(&self, j: usize, incoming: Point, penetration: f32) -> f32 {
        let soldier = self.soldiers[j];
        let u = &self.units[soldier.unit];
        let spec = equipped(self.specs[u.kind], u.control.shield_size);
        if u.routed || spec.shield == 0. || front(u.angle).dot(incoming.norm()) < 0.55 {
            return 0.;
        }
        let mut neighbors = 0;
        self.grid.near(soldier.p, 2.6, |k| {
            if k != j
                && self.soldiers[k].active()
                && self.soldiers[k].unit == soldier.unit
                && self.soldiers[k].p.dist(soldier.p) < spacing(u, spec) * 1.35
            {
                neighbors += 1;
            }
        });
        let wall =
            if u.control.shield_size >= 2 && self.formation_ready(soldier.unit) && neighbors >= 2 {
                0.3 * u.cohesion
            } else {
                0.
            };
        ((spec.shield + wall).min(0.7) * (1. - penetration.clamp(0., 1.))).clamp(0., 0.7)
    }
    pub(crate) fn pike_attack(&self, i: usize, target: Point) -> bool {
        let s = self.soldiers[i];
        let u = &self.units[s.unit];
        let spec = equipped(self.specs[u.kind], u.control.shield_size);
        if spec.weapon != Weapon::Pike {
            return true;
        }
        if s.p.dist(target) < spec.min_reach {
            return true;
        }
        let rank = self.soldiers[u_index(s.unit)..i]
            .iter()
            .filter(|s| s.active())
            .count()
            / u.columns;
        let allowed = if self.formation_ready(s.unit) {
            3
        } else if (u.density == 1 && contact::braced(u, spec))
            || (u.density == 2
                && u.hold
                && u.cohesion >= 0.45
                && u.disruption < 0.35
                && u.morale >= 38.
                && u.fatigue < 85.
                && u.route.is_empty()
                && !u.routed
                && u.crossing.is_none())
        {
            2
        } else {
            1
        };
        rank < allowed && front(u.angle).dot(target.sub(s.p).norm()) > 0.65
    }
}
fn u_index(id: usize) -> usize {
    id * PER_UNIT
}

#[derive(Clone, Copy, Deserialize)]
pub struct Shield {
    pub armor: f32,
    pub arrow: f32,
    pub speed: f32,
    pub block: f32,
}
pub static SHIELDS: std::sync::LazyLock<Vec<Shield>> = std::sync::LazyLock::new(|| {
    serde_json::from_str(include_str!("../../../content/shields.json")).unwrap()
});
pub fn default_shield(spec: Spec) -> usize {
    if spec.shield >= 0.35 {
        3
    } else if spec.shield > 0. {
        2
    } else {
        0
    }
}
pub fn equipped(mut spec: Spec, size: usize) -> Spec {
    let shield = SHIELDS[size];
    spec.armor += shield.armor;
    spec.speed *= shield.speed;
    spec.shield = shield.block;
    spec
}
impl World {
    pub fn set_shield(&mut self, id: usize, size: usize) -> bool {
        if self.phase != 0 || id >= FORMATIONS || size > 3 || self.units[id].alive == 0 {
            return false;
        }
        self.units[id].protection.clear_shield();
        self.units[id].control.shield_size = size;
        self.units[id].cohesion = 0.;
        true
    }
    pub fn shield_size(&self, id: usize) -> usize {
        self.units.get(id).map_or(0, |u| u.control.shield_size)
    }
    pub(crate) fn arrow_protection(&self, j: usize, incoming: Point) -> f32 {
        let u = &self.units[self.soldiers[j].unit];
        let size = u.control.shield_size;
        if u.routed || size == 0 || front(u.angle).dot(incoming.norm()) < 0.55 {
            return 0.;
        }
        let wall = (self.shield_block(j, incoming, 0.) - SHIELDS[size].block).max(0.);
        (SHIELDS[size].arrow * if wall > 0. { 1.5 } else { 1. }).min(1.)
    }
}

#[cfg(test)]
mod shield_tests {
    use super::*;
    #[test]
    fn shield_sizes_trade_speed_for_armor_and_arrow_protection() {
        let mut w = World::new();
        let spec = w.specs[0];
        let mut last_armor = -1.;
        let mut last_speed = 100.;
        let mut last_arrow = -1.;
        for size in 0..=3 {
            assert!(w.set_shield(0, size));
            let s = equipped(spec, size);
            assert!(s.armor > last_armor);
            assert!(s.speed < last_speed);
            last_armor = s.armor;
            last_speed = s.speed;
            let arrow = w.arrow_protection(0, front(w.units[0].angle));
            assert!(arrow > last_arrow);
            last_arrow = arrow;
            assert_eq!(w.arrow_protection(0, front(w.units[0].angle).mul(-1.)), 0.);
        }
        w.begin(false);
        assert!(!w.set_shield(0, 0));
        assert!(!w.set_shield(20, 2));
        assert!(!w.set_shield(0, 4));
    }
    #[test]
    fn only_medium_and_large_shields_form_supported_walls() {
        let mut w = World::new();
        w.configure(0, 7);
        w.set_density(0, 2);
        for size in 0..=3 {
            w.set_shield(0, size);
            w.units[0].cohesion = 1.;
            for i in 0..100 {
                w.soldiers[i].p = slot(&w.units[0], w.specs[7], i);
            }
            w.grid.rebuild(&w.soldiers);
            let block = w.shield_block(5, front(w.units[0].angle), 0.);
            if size < 2 {
                assert_eq!(block, SHIELDS[size].block);
            } else {
                assert!(block > SHIELDS[size].block);
            }
        }
    }
    #[test]
    fn shield_choices_are_per_formation_and_reset_with_type() {
        let mut w = World::new();
        w.set_shield(0, 0);
        assert_eq!(w.shield_size(0), 0);
        assert_eq!(w.shield_size(1), 2);
        w.configure(0, 7);
        assert_eq!(w.shield_size(0), 3);
    }
    #[test]
    fn equipped_shield_weight_changes_actual_movement() {
        let mut light = World::new();
        let mut heavy = World::new();
        light.set_shield(0, 0);
        heavy.set_shield(0, 3);
        let start = light.units[0].position;
        for w in [&mut light, &mut heavy] {
            w.command(0, start.x, start.z - 40., 0., 10);
            for _ in 0..60 {
                w.step();
            }
        }
        assert!(heavy.units[0].position.dist(start) < light.units[0].position.dist(start) * 0.9);
    }
    #[test]
    fn shield_wall_multiplies_frontal_arrow_reduction_by_one_and_a_half() {
        let mut w = World::new();
        w.configure(0, 7);
        w.set_density(0, 2);
        for size in 0..=3 {
            w.set_shield(0, size);
            for i in 0..100 {
                w.soldiers[i].hp = 100.;
                w.soldiers[i].p = slot(&w.units[0], w.specs[7], i);
            }
            w.grid.rebuild(&w.soldiers);
            let forward = front(w.units[0].angle);
            for cohesion in [0.7, 1.] {
                w.units[0].cohesion = cohesion;
                let expected = SHIELDS[size].arrow * if size >= 2 { 1.5 } else { 1. };
                assert!((w.arrow_protection(5, forward) - expected).abs() < 0.00001);
                assert_eq!(w.arrow_protection(5, forward.mul(-1.)), 0.);
            }
            w.units[0].cohesion = 0.69;
            assert_eq!(w.arrow_protection(5, forward), SHIELDS[size].arrow);
            w.units[0].cohesion = 1.;
            for i in 0..100 {
                if i != 5 {
                    w.soldiers[i].hp = 0.;
                }
            }
            w.grid.rebuild(&w.soldiers);
            assert_eq!(w.arrow_protection(5, forward), SHIELDS[size].arrow);
        }
    }
}
