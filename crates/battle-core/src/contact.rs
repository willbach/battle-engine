// Posture is evaluated per formation. Reach and facing are checked per soldier.
use crate::*;

pub(crate) fn braced(u: &Formation, s: Spec) -> bool {
    matches!(s.weapon, Weapon::Spear | Weapon::Pike)
        && u.hold
        && !u.routed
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
        || front(defender.angle).dot(offset.norm()) < 0.65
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
