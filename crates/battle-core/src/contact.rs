// Posture is evaluated per formation. Reach and facing are checked per soldier.
use crate::*;

pub(crate) fn braced(u: &Formation, s: Spec) -> bool {
    (if u.square() {
        u.has_bayonet() && u.alive >= 12
    } else {
        matches!(s.weapon, Weapon::Spear | Weapon::Pike) && u.hold && !u.has_bayonet()
    }) && !u.routed
        && !u.withdrawn
        && u.alive > 0
        && u.route.is_empty()
        && u.cohesion >= 0.7
        && u.disruption < 0.25
        && u.morale >= 38.
        && u.fatigue < 85.
        && u.crossing.is_none()
}

// A set point slows movement into its front. It cannot stop withdrawal,
// sideways movement, or a soldier who has already stepped inside its reach.
pub(crate) fn advance_factor(defender: &Formation, weapon: Spec, offset: Point, reach: f32) -> f32 {
    let d = offset.length();
    if d >= weapon.reach
        || d <= reach.max(weapon.min_reach)
        || (!defender.square() && front(defender.angle).dot(offset.norm()) < 0.65)
    {
        return 1.;
    }
    let base = match (weapon.weapon, defender.density) {
        (Weapon::Pike, 2) => 0.035,
        (Weapon::Pike, _) => 0.058,
        (_, 2) => 0.18,
        _ => 0.30,
    };
    base + (1. - base) * (defender.fatigue / 450. + defender.disruption).min(1.)
}

impl Soldier {
    pub(crate) fn recover_guard(&mut self, fatigue: f32) {
        self.strain = (self.strain - DT * 0.16 * (1. - fatigue * 0.006)).max(0.);
    }
    pub(crate) fn guard(&self, u: &Formation) -> f32 {
        if u.routed {
            return 0.;
        }
        let resolve = if u.morale < 38. { 0.8 } else { 1. };
        resolve * (1. - 0.55 * self.strain) * (1. - u.fatigue * 0.003) * (1. - u.disruption * 0.3)
    }
}

impl World {
    /// Bit 0 means braced, bit 1 means charging. The upper byte counts
    /// active soldiers whose guard strain has reached half capacity.
    pub fn contact_status(&self, id: usize) -> u32 {
        let Some(u) = self.units.get(id) else {
            return 0;
        };
        if u.routed || u.withdrawn || u.alive == 0 {
            return 0;
        }
        let pressured = self.soldiers[id * PER_UNIT..(id + 1) * PER_UNIT]
            .iter()
            .filter(|s| s.active() && s.strain >= 0.5)
            .count();
        braced(u, self.specs[u.kind]) as u32
            | (((u.charge > 0.) as u32) << 1)
            | ((u.prepared() as u32) << 2)
            | ((pressured as u32) << 8)
    }
}

impl Formation {
    pub(crate) fn square(&self) -> bool {
        self.kind % 11 == 3 && self.density == 2 && !self.routed && self.crossing.is_none()
    }
    // A soldier keeps the assigned file even when a neighbour falls.
    pub(crate) fn perimeter(&self, soldier: usize) -> bool {
        self.square_file(soldier % PER_UNIT) < 4 * (self.initial_size.div_ceil(8) + 1)
    }
    pub(crate) fn face(&self, soldier: usize) -> usize {
        self.square_file(soldier % PER_UNIT) % 4
    }
    pub(crate) fn sector(&self, offset: Point) -> usize {
        let f = front(self.angle);
        let forward = f.dot(offset);
        let right = -f.z * offset.x + f.x * offset.z;
        if forward.abs() >= right.abs() {
            if forward >= 0. {
                0
            } else {
                2
            }
        } else if right > 0. {
            1
        } else {
            3
        }
    }
    pub(crate) fn has_bayonet(&self) -> bool {
        self.kit.as_ref().is_some_and(|k| k.bayonet)
    }
}

// Distribute each set of four files over the four faces. Leave the center
// clear. Fill the second perimeter after the first is complete.
pub(crate) fn square_slot(i: usize, count: usize) -> Point {
    let outer = count.div_ceil(8) + 1;
    let inner = i >= outer * 4;
    let span = if inner { outer - 2 } else { outer };
    let file = i / 4 - if inner { outer } else { 0 };
    let half = span as f32 * 0.5;
    let t = file as f32 - half;
    match i % 4 {
        0 => Point { x: t, z: -half },
        1 => Point { x: half, z: t },
        2 => Point { x: -t, z: half },
        _ => Point { x: -half, z: -t },
    }
}

impl Formation {
    pub(crate) fn square_file(&self, i: usize) -> usize {
        self.square_files
            .as_ref()
            .map_or(i, |files| files[i] as usize)
    }

    // On the order only, exchange destinations to reduce crossing paths.
    // Keep the assignment stable after casualties. Never swap soldier IDs.
    pub(crate) fn assign_square(&self, spec: Spec, men: &[Soldier]) -> Box<[u8; PER_UNIT]> {
        let n = self.initial_size.min(PER_UNIT);
        let mut files = Box::new(std::array::from_fn(|i| i as u8));
        let slots: Vec<_> = (0..n).map(|i| slot(self, spec, i)).collect();
        for _ in 0..3 {
            let mut changed = false;
            for i in 0..n {
                for j in i + 1..n {
                    let delta = slots[files[i] as usize].sub(slots[files[j] as usize]);
                    if delta.dot(men[i].p.sub(men[j].p)) < -0.001 {
                        files.swap(i, j);
                        changed = true;
                    }
                }
            }
            if !changed {
                break;
            }
        }
        files
    }
}
