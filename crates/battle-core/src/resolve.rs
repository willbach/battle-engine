use crate::*;

pub(crate) const SHATTERED: f32 = 5.;
const EXHAUSTED: f32 = 85.;
const SAFETY: f32 = 25.;

impl Formation {
    pub(crate) fn break_ranks(&mut self, tick: u32) {
        self.crossing = None;
        self.routed = true;
        self.state = 6;
        self.control.routed_at = tick;
        self.control.mode = 0;
        self.control.assault_range = 0.;
        self.control.speed_cap = 100.;
        self.control.recovering = false;
        self.role = 0;
        self.waypoints.clear();
        self.route.clear();
        self.target = None;
        self.goal = self.position;
        self.searching = false;
        self.cancel_ambush();
        self.ambush_ready = 0;
        self.repositioning = false;
        self.hold = false;
        self.runup = 0.;
        self.charge = 0.;
        self.density = 1;
        self.running = self.fatigue < 100.;
    }
}
impl World {
    // Stable codes for the browser. Rout is distinct from the unit's current action.
    pub fn resolve(&self, id: usize) -> u8 {
        let u = &self.units[id];
        if u.withdrawn || u.alive == 0 {
            return 0;
        }
        if u.morale <= SHATTERED || (u.alive as f32) < u.initial_size as f32 * 0.18 {
            return 5;
        }
        if u.routed {
            return 4;
        }
        if u.morale < 38. {
            3
        } else if u.morale < 55. {
            2
        } else {
            1
        }
    }
    pub fn rally_seconds(&self, side: usize) -> f32 {
        self.rally_ready[side].saturating_sub(self.ticks) as f32 / 30.
    }
    // Per-formation eligibility, separate from the army cooldown.
    pub fn rally_condition(&self, id: usize) -> u8 {
        if !matches!(self.resolve(id), 2..=4) {
            return 0;
        }
        let unit = &self.units[id];
        let base = equipped(self.specs[unit.kind], unit.control.shield_size).morale;
        if base <= unit.morale || base < 23. {
            return 0;
        }
        if unit.fatigue >= EXHAUSTED {
            return 2;
        }
        let side = id / PER_SIDE;
        let leader = self.leaders[side];
        if !matches!(self.resolve(leader), 1..=3) || self.units[leader].fatigue >= EXHAUSTED {
            return 5;
        }
        if unit.position.dist(self.units[leader].position)
            > scenario::rally_rules().map_or(48., |r| r.radius)
        {
            return 3;
        }
        if self.units.iter().enumerate().any(|(j, v)| {
            j / PER_SIDE != side
                && v.alive > 0
                && !v.routed
                && !v.withdrawn
                && v.position.dist(unit.position) < SAFETY
        }) {
            return 4;
        }
        1
    }
    pub fn rally(&mut self, side: usize) -> bool {
        if side > 1 || self.phase != 1 || self.ticks < self.rally_ready[side] {
            return false;
        }
        #[cfg(feature = "audit")]
        {
            self.attempts[side] += 1;
        }
        let mut changed = false;
        for id in side * PER_SIDE..(side + 1) * PER_SIDE {
            if self.rally_condition(id) != 1 {
                continue;
            }
            let u = &mut self.units[id];
            let base = equipped(self.specs[u.kind], u.control.shield_size).morale;
            let raised = (u.morale + 30.).min(base);
            if raised <= u.morale || raised < 23. {
                continue;
            }
            u.shock = (u.shock - 25.).max(0.);
            u.morale = raised;
            if u.routed {
                u.routed = false;
                u.route.clear();
                u.goal = u.position;
                u.hold = true;
                u.target = None;
                u.state = if raised < 38. { 5 } else { 0 };
                u.facing = u.angle;
            }
            changed = true;
        }
        if changed {
            self.rally_ready[side] =
                self.ticks + 30 * scenario::rally_rules().map_or(45, |r| r.cooldown_seconds);
        }
        changed
    }
}
