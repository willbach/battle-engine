use crate::*;

const PREPARE_TICKS: u8 = 90;
impl Formation {
    pub(crate) fn cancel_ambush(&mut self) {
        if self.ambush {
            self.fire = self.prior_fire;
        }
        if self.trap.take().is_some() {
            self.role = 0;
        }
        self.ambush = false;
        self.rush = None;
    }
    pub(crate) fn prepared(&self) -> bool {
        self.ambush_ready >= PREPARE_TICKS
            && self.ambush_cooldown <= 0.
            && self.concealed
            && !self.enemy_visible
            && !self.routed
    }
}

#[derive(Deserialize)]
pub struct Battlefield {
    pub scale: f32,
    pub hills: Vec<[f32; 4]>,
    pub objective: [f32; 2],
}
pub static FIELDS: std::sync::LazyLock<Vec<Battlefield>> = std::sync::LazyLock::new(|| {
    serde_json::from_str(include_str!("../../../content/battlefields.json")).unwrap()
});
pub fn height_on(map: usize, p: Point) -> f32 {
    if flat_control(map) {
        return 0.;
    }
    if scenario::ACTIVE {
        return scenario::height(p);
    }
    terrain_height(p) * FIELDS[map].scale
        + FIELDS[map]
            .hills
            .iter()
            .map(|h| h[2] * (-((p.x - h[0]).powi(2) + (p.z - h[1]).powi(2)) / h[3].powi(2)).exp())
            .sum::<f32>()
}
#[cfg(test)]
pub fn ground_speed(p: Point) -> f32 {
    ground_speed_on(0, p)
}
pub(crate) fn travel_speed(map: usize, p: Point, mounted: bool) -> f32 {
    if scenario::ACTIVE {
        return scenario::speed(p, mounted);
    }
    terrain::at_on(map, p).map_or(1., |k| match (mounted, k) {
        (true, 0) => 0.35,
        (true, 1) => 0.55,
        _ => [0.72, 0.86, 0.9, 0.94, 1., 0.65, 0.45][k],
    })
}
pub fn ground_speed_on(map: usize, p: Point) -> f32 {
    travel_speed(map, p, false)
}
#[derive(Clone, Copy, Debug)]
pub struct Waypoint {
    pub p: Point,
    pub facing: f32,
    pub columns: usize,
}
impl World {
    pub fn setup(&mut self, map: usize, difficulty: usize, objective: usize) {
        if self.phase == 0 && map < FIELDS.len() && difficulty < 3 && objective < 7 {
            self.map = map;
            self.difficulty = difficulty;
            self.objective = objective;
            self.control = [0.; 2];
            for id in 0..FORMATIONS {
                if self.specs[self.units[id].kind].category == Category::Cavalry {
                    self.units[id].position =
                        terrain::constrain_on(map, self.units[id].position, 18.);
                    self.units[id].goal = self.units[id].position;
                    for (rank, s) in self.soldiers[id * PER_UNIT..(id + 1) * PER_UNIT]
                        .iter_mut()
                        .enumerate()
                    {
                        s.p = slot(&self.units[id], self.specs[self.units[id].kind], rank);
                    }
                }
            }
            self.update_concealment();
        }
    }
    pub fn queue_order(&mut self, id: usize, x: f32, z: f32, facing: f32, columns: usize) {
        if id >= FORMATIONS
            || self.phase == 2
            || ![x, z, facing].iter().all(|v| v.is_finite())
            || self.units[id].routed
            || self.units[id].withdrawn
            || self.units[id].alive == 0
        {
            return;
        }
        if self.units[id].route.is_empty() && self.units[id].waypoints.is_empty() {
            self.command(id, x, z, facing, columns);
            return;
        }
        if self.units[id].waypoints.len() < 16 {
            self.units[id].waypoints.push_back(Waypoint {
                p: Point {
                    x: x.clamp(-140., 140.),
                    z: z.clamp(-140., 140.),
                },
                facing,
                columns: columns.clamp(5, 20),
            });
        }
    }
    pub fn search(&mut self, id: usize) {
        if id >= FORMATIONS
            || self.phase == 2
            || self.units[id].routed
            || self.units[id].withdrawn
            || self.units[id].alive == 0
        {
            return;
        }
        self.hold(id);
        self.units[id].searching = true;
        self.units[id].running = false;
        self.units[id].role = 1;
    }
    pub fn ambush(&mut self, id: usize) {
        if id >= FORMATIONS
            || self.phase == 2
            || self.units[id].routed
            || self.units[id].withdrawn
            || self.units[id].alive == 0
        {
            return;
        }
        self.hold(id);
        self.units[id].prior_fire = self.units[id].fire;
        self.units[id].ambush = true;
        self.units[id].fire = false;
        self.units[id].running = false;
    }
    pub(crate) fn elevation(&self, p: Point) -> f32 {
        height_on(self.map, p)
    }
    pub(crate) fn line_of_sight(&self, from: Point, to: Point) -> bool {
        if scenario::forts().is_some_and(|f| f.blind(from, to)) {
            return false;
        }
        let distance = from.dist(to);
        let steps = (distance / 4.).ceil().max(1.) as usize;
        let a = self.firing_level(from) + 2.;
        let b = self.firing_level(to) + 2.;
        (1..steps).all(|i| {
            let t = i as f32 / steps as f32;
            self.elevation(from.add(to.sub(from).mul(t))) < a + (b - a) * t
        })
    }
    pub(crate) fn trigger_ambush(&mut self, id: usize, target: usize, melee: bool) {
        let a = &self.units[id];
        let rush = melee
            && a.target == Some(target)
            && a.rush
                .is_some_and(|(victim, end)| victim == target && self.ticks < end);
        if (!a.prepared() && !rush)
            || a.routed
            || a.withdrawn
            || a.alive == 0
            || a.revealed > 0.
            || a.ambush_cooldown > 0.
            || id / PER_SIDE == target / PER_SIDE
        {
            return;
        }
        let origin = a.position;
        let victim = &mut self.units[target];
        if victim.withdrawn || victim.routed || victim.alive == 0 {
            return;
        }
        let direction = origin.sub(victim.position);
        let dot = front(victim.angle).dot(direction.norm());
        // Same arcs as normal melee. Only the strongest surprise within six
        // seconds counts, independent of formation iteration order.
        let loss: f32 = if direction.length() < 0.001 {
            18.
        } else if dot < -0.3 {
            42.
        } else if dot < 0.45 {
            30.
        } else {
            18.
        };
        if victim.ambushed <= 0. {
            victim.ambushed = 6.;
            victim.ambush_loss = 0.;
        }
        let extra = (loss - victim.ambush_loss).max(0.);
        victim.morale = (victim.morale - extra).max(0.);
        victim.ambush_loss += extra;
        let a = &mut self.units[id];
        a.cancel_ambush();
        a.ambush_ready = 0;
        a.ambush_cooldown = 30.;
    }
    pub(crate) fn update_tactics(&mut self) {
        for id in 0..FORMATIONS {
            let u = &mut self.units[id];
            u.ambush_cooldown = (u.ambush_cooldown - DT).max(0.);
            u.ambushed = (u.ambushed - DT).max(0.);
            if u.ambushed <= 0. {
                u.ambush_loss = 0.;
            }
            if self.phase == 1
                && u.concealed
                && !u.enemy_visible
                && !u.routed
                && u.alive > 0
                && !u.withdrawn
                && u.ambush_cooldown <= 0.
            {
                u.ambush_ready = (u.ambush_ready + 1).min(PREPARE_TICKS);
            } else {
                u.ambush_ready = 0;
            }
            if u.rush
                .is_some_and(|(target, end)| u.target != Some(target) || self.ticks >= end)
            {
                u.rush = None;
            }
            if u.enemy_visible && !u.withdrawn && u.alive > 0 {
                u.last_known = u.position;
                u.last_seen = self.ticks as i32;
            }
            if u.routed || u.withdrawn || u.alive == 0 {
                u.waypoints.clear();
                u.searching = false;
                continue;
            }
            if u.route.is_empty() && !u.waypoints.is_empty() {
                let next = u.waypoints.pop_front().unwrap();
                let rest = std::mem::take(&mut u.waypoints);
                self.command(id, next.p.x, next.p.z, next.facing, next.columns);
                self.units[id].waypoints = rest;
            }
        }
        if self.phase != 1 {
            return;
        }
        let cadence = [90, 30, 15][self.difficulty];
        for side in 0..2 {
            if (if side == 0 { self.player_ai } else { self.ai })
                && self.difficulty > 0
                && self.ticks % cadence == 1
            {
                let mut army = side * PER_SIDE..(side + 1) * PER_SIDE;
                let should_rally = if let Some(rules) = scenario::rally_rules() {
                    // A unit in trouble must be reachable before spending the cooldown.
                    self.rally_seconds(side) == 0.
                        && army.any(|i| {
                            let u = &self.units[i];
                            (u.routed || u.morale < rules.ai_trigger)
                                && self.rally_condition(i) == 1
                        })
                } else {
                    let leader = self.leaders[side];
                    army.any(|i| {
                        let u = &self.units[i];
                        u.alive > 0
                            && !u.withdrawn
                            && (u.morale < 45. || u.routed)
                            && u.position.dist(self.units[leader].position) <= 48.
                    })
                };
                if should_rally {
                    self.rally(side);
                }
            }
        }
        if scenario::ACTIVE {
            self.advance_attackers();
            if self.ticks == 1 || self.ticks % 45 == 0 {
                self.adapt_scenario();
            }
        }
        if self.difficulty > 0 && (self.ai || self.player_ai) && self.ticks % 15 == 1 {
            self.update_ambush_ai();
        }
        if scenario::ACTIVE || self.ticks % cadence != 1 {
            return;
        }
        let plan = self.army_plan();
        for id in Self::ordered(FORMATIONS, self.grid.first ^ (self.ticks as usize & 1)) {
            if self.units[id].alive == 0 || self.units[id].routed || self.units[id].withdrawn {
                continue;
            }
            if self.units[id].trap.is_some() {
                continue;
            }
            let automated = self.automated(id) && self.units[id].control.mode == 0;
            if !self.units[id].searching && !automated {
                continue;
            }

            let side = id / PER_SIDE;
            let p = self.units[id].position;
            let spec = self.active_spec(id);
            let visible: Vec<usize> = (0..FORMATIONS)
                .filter(|&j| {
                    j / PER_SIDE != side
                        && self.units[j].alive > 0
                        && !self.units[j].routed
                        && !self.units[j].withdrawn
                        && self.visible_to(j, side)
                })
                .collect();
            if self.units[id].searching && !automated {
                if self.units[id].route.is_empty() {
                    self.search_next(id);
                }
                continue;
            }
            if visible.is_empty() {
                self.units[id].running = false;
                self.units[id].target = None;
                let mut scouts: Vec<usize> = (side * PER_SIDE..side * PER_SIDE + PER_SIDE)
                    .filter(|&j| {
                        self.units[j].alive > 0
                            && !self.units[j].routed
                            && !self.units[j].withdrawn
                            && (self.specs[self.units[j].kind].hiding == Hiding::LightInfantry
                                || self.specs[self.units[j].kind].category == Category::Cavalry)
                    })
                    .collect();
                if scouts.is_empty() {
                    if let Some(j) = (side * PER_SIDE..side * PER_SIDE + PER_SIDE)
                        .find(|&j| self.units[j].alive > 0 && !self.units[j].routed)
                    {
                        scouts.push(j);
                    }
                }
                if scouts.contains(&id) {
                    if self.units[id].route.is_empty() {
                        self.search_next(id);
                    }
                } else if !scouts.is_empty() {
                    let center = scouts
                        .iter()
                        .fold(Point::default(), |sum, &j| sum.add(self.units[j].position))
                        .mul(1. / scouts.len() as f32);
                    self.ai_move(
                        id,
                        center.add(Point {
                            x: ((id % PER_SIDE % 5) as f32 - 2.) * 18.,
                            z: if side == self.grid.first { 40. } else { -40. },
                        }),
                    );
                    self.units[id].role = 5;
                }
                continue;
            }
            self.units[id].searching = false;
            if self.difficulty > 0
                && self.units[id].fatigue > 85.
                && visible.iter().all(|&j| {
                    p.dist(self.units[j].position)
                        > self
                            .ranged_reach(self.active_spec(j), self.units[j].position, p)
                            .max(65.)
                })
            {
                self.hold(id);
                self.units[id].role = 5;
                self.units[id].running = false;
                continue;
            }
            // Use hysteresis so tired units do not change pace every decision.
            if self.units[id].fatigue > 80. {
                self.units[id].running = false;
            }
            let nearest = *visible
                .iter()
                .min_by(|&&a, &&b| {
                    p.dist(self.units[a].position)
                        .total_cmp(&p.dist(self.units[b].position))
                })
                .unwrap();
            // Withdraw weak troops behind a healthy ally. Resume after recovery.
            let weak = self.units[id].morale < 32.
                || (self.units[id].control.recovering && self.units[id].morale < 52.);
            if self.difficulty > 0 && weak && p.dist(self.units[nearest].position) > 12. {
                let support = (side * PER_SIDE..side * PER_SIDE + PER_SIDE)
                    .filter(|&j| {
                        j != id
                            && self.units[j].alive > 0
                            && !self.units[j].routed
                            && !self.units[j].withdrawn
                            && self.units[j].morale > 55.
                            && self.specs[self.units[j].kind].range == 0.
                    })
                    .min_by(|&a, &b| {
                        p.dist(self.units[a].position)
                            .total_cmp(&p.dist(self.units[b].position))
                    });
                if let Some(j) = support {
                    let ally = self.units[j].position;
                    let safe = ally.add(ally.sub(self.units[nearest].position).norm().mul(22.));
                    if safe.dist(self.units[nearest].position)
                        > p.dist(self.units[nearest].position) + 5.
                        && navigation::clear_segment_on(self.map, p, safe, spec)
                    {
                        self.ai_move(id, safe);
                        self.units[id].control.recovering = true;
                        self.units[id].running = false;
                        self.units[id].role = 5;
                        continue;
                    }
                }
            }
            if self.units[id].morale >= 52. {
                self.units[id].control.recovering = false;
            }
            // Defensive assignments also need the normal close-order posture.
            if spec.range == 0.
                && spec.category == Category::Infantry
                && (spec.weapon == Weapon::Pike || self.units[id].control.shield_size >= 2)
                && plan[side * PER_SIDE..(side + 1) * PER_SIDE]
                    .iter()
                    .any(Option::is_some)
            {
                self.set_density(id, 2);
            }
            // Keep the command formation behind a working firing line
            // until it is needed to counter an approaching enemy.
            if self.objective == 0
                && id == self.leaders[side]
                && spec.range == 0.
                && spec.category == Category::Infantry
                && self.ticks <= 1800
                && p.dist(self.units[nearest].position) > 42.
                && plan[side * PER_SIDE..(side + 1) * PER_SIDE]
                    .iter()
                    .flatten()
                    .count()
                    >= 2
            {
                if let Some(q) = self.plan_guard(id, &plan) {
                    if p.dist(q) > 10. {
                        self.ai_move(id, q);
                    } else {
                        self.hold(id);
                    }
                } else {
                    self.hold(id);
                }
                self.units[id].running = false;
                self.units[id].role = 5;
                continue;
            }
            // Keep a screen in dead ground until the enemy approaches.
            // Release it for close threats, objectives and the general advance.
            if self.objective == 0
                && self.ticks <= 1200
                && spec.range == 0.
                && spec.category == Category::Infantry
                && p.dist(self.units[nearest].position) > 45.
                && self.covering_line(id, &plan, &visible)
            {
                self.hold(id);
                self.units[id].role = 5;
                self.units[id].running = false;
                continue;
            }
            // Do not make opposing firing lines chase each other over a ridge.
            // Keep the larger safety margin against troops closing for melee.
            if self.difficulty > 0 && spec.range > 0. && self.units[id].ammo > 0 {
                let threat = visible
                    .iter()
                    .copied()
                    .filter(|&j| {
                        let shooter = self.active_spec(j).range > 0. && self.units[j].ammo > 0;
                        p.dist(self.units[j].position)
                            < spec.min_range.max(if shooter { 16. } else { 32. })
                    })
                    .min_by(|&a, &b| {
                        p.dist(self.units[a].position)
                            .total_cmp(&p.dist(self.units[b].position))
                    });
                if let Some(threat_id) = threat {
                    let threat = self.units[threat_id].position;
                    let away = p.sub(threat).norm();
                    let mut choices = Vec::new();
                    for direction in [
                        away,
                        Point {
                            x: -away.z,
                            z: away.x,
                        },
                        Point {
                            x: away.z,
                            z: -away.x,
                        },
                    ] {
                        let candidate = p.add(direction.mul(28.));
                        if candidate.x.abs() <= 138.
                            && candidate.z.abs() <= 138.
                            && !navigation::blocked_on(self.map, candidate)
                        {
                            let safety = visible
                                .iter()
                                .map(|&j| candidate.dist(self.units[j].position))
                                .fold(f32::INFINITY, f32::min);
                            choices.push((candidate, safety));
                        }
                    }
                    if let Some((retreat, safety)) =
                        choices.into_iter().max_by(|a, b| a.1.total_cmp(&b.1))
                    {
                        if safety > p.dist(threat) + 4. {
                            self.units[id].running = self.units[id].fatigue < 90.;
                            self.ai_move(id, retreat);
                            self.units[id].role = 3;
                            continue;
                        }
                    }
                }
            }
            // Re-evaluate safety first. Routine target scoring should not
            // discard the remaining shots in an already paid volley.
            if let Some(&(_, _, t)) = self.units[id].gun_fire.front() {
                let d = p.dist(self.units[t].position);
                if self.units[id].target == Some(t)
                    && visible.contains(&t)
                    && d >= spec.min_range
                    && self.in_range(spec, p, self.units[t].position, d)
                    && !self.units[id].blocked_fire
                    && self.units[id].route.is_empty()
                {
                    continue;
                }
            }
            // Safety and ongoing volleys take precedence over the shared plan.
            if let Some(lane) = plan[id] {
                let moving = p.dist(lane.station) > 0.5;
                let u = &mut self.units[id];
                u.target = Some(lane.target);
                u.role = 3;
                u.hold = false;
                u.running = false;
                u.repositioning = moving;
                if moving && (u.route.is_empty() || u.goal.dist(lane.station) > 0.5) {
                    u.goal = lane.station;
                    u.route = VecDeque::from([lane.station]);
                }
                continue;
            }
            // Shared visibility does not guarantee a clear path for a projectile.
            // Check each candidate once per decision, outside the scoring loop.
            let mut lanes = Vec::new();
            if spec.range > 0. && self.units[id].ammo > 0 {
                for &j in &visible {
                    let enemy = self.units[j].position;
                    let d = p.dist(enemy);
                    if d >= spec.min_range
                        && self.in_range(spec, p, enemy, d)
                        && self.clear_shot(id, p, enemy, spec)
                    {
                        lanes.push(j);
                    }
                }
            }
            let candidates = if lanes.is_empty() { &visible } else { &lanes };
            let target = *candidates
                .iter()
                .min_by(|&&a, &&b| {
                    let score = |j: usize| {
                        let enemy = &self.units[j];
                        let e = self.active_spec(j);
                        let mut score = p.dist(enemy.position);
                        if self.difficulty > 0 {
                            // Avoid feeding weak units into a locally stronger group.
                            let nearby_strength: f32 = visible
                                .iter()
                                .filter(|&&k| self.units[k].position.dist(enemy.position) < 30.)
                                .map(|&k| self.units[k].alive as f32)
                                .sum();
                            let support: f32 = (side * PER_SIDE..(side + 1) * PER_SIDE)
                                .filter(|&k| {
                                    !self.units[k].routed
                                        && !self.units[k].withdrawn
                                        && self.units[k].position.dist(enemy.position) < 50.
                                })
                                .map(|k| self.units[k].alive as f32)
                                .sum();
                            score += ((nearby_strength - support - self.units[id].alive as f32)
                                * 0.08)
                                .max(0.)
                                .min(35.);
                            if spec.range > 0.
                                && enemy.control.shield_size >= 2
                                && front(enemy.angle).dot(p.sub(enemy.position).norm()) > 0.4
                            {
                                score += 12.;
                            }
                        }
                        // Keep a useful target and spread attacks across the enemy line.
                        if self.difficulty > 0 {
                            if self.units[id].target == Some(j) {
                                score -= 18.;
                            }
                            let assigned = (side * PER_SIDE..side * PER_SIDE + PER_SIDE)
                                .filter(|&ally| {
                                    ally != id
                                        && self.units[ally].alive > 0
                                        && !self.units[ally].routed
                                        && self.units[ally].target == Some(j)
                                })
                                .count();
                            score += assigned.saturating_sub(1) as f32 * 8.;
                            // Pair unobstructed shooters. Do not reward piling
                            // more fire onto a small remnant or a hidden target.
                            if !lanes.is_empty()
                                && self.terrain_fire_ai(id)
                                && assigned == 1
                                && enemy.alive >= 12
                                && (side * PER_SIDE..(side + 1) * PER_SIDE).any(|k| {
                                    let ally = &self.units[k];
                                    k != id
                                        && ally.target == Some(j)
                                        && ally.alive > 0
                                        && !ally.routed
                                        && !ally.withdrawn
                                        && !ally.blocked_fire
                                        && ally.route.is_empty()
                                        && ally.ammo > 0
                                        && self.active_spec(k).range > 0.
                                })
                            {
                                score -= 10.;
                            }
                        }
                        if self.difficulty > 0 && spec.category == Category::Cavalry {
                            if e.range > 0. {
                                score -= 55.;
                            }
                            if matches!(e.weapon, Weapon::Spear | Weapon::Pike) {
                                score += 65.;
                            }
                        }
                        if self.difficulty > 0 {
                            // Protect missile troops and the command banner from close attackers.
                            if spec.range == 0.
                                && (side * PER_SIDE..side * PER_SIDE + PER_SIDE).any(|ally| {
                                    let u = &self.units[ally];
                                    u.alive > 0
                                        && !u.routed
                                        && !u.withdrawn
                                        && (ally == self.leaders[side]
                                            || equipped(self.specs[u.kind], u.control.shield_size)
                                                .range
                                                > 0.)
                                        && enemy.position.dist(u.position) < 28.
                                        && p.dist(enemy.position) < 70.
                                })
                            {
                                score -= 30.;
                            }
                            // Missile support prefers a target that friendly infantry has engaged.
                            if spec.range > 0.
                                && (side * PER_SIDE..side * PER_SIDE + PER_SIDE).any(|ally| {
                                    let u = &self.units[ally];
                                    u.alive > 0
                                        && !u.routed
                                        && u.target == Some(j)
                                        && equipped(self.specs[u.kind], u.control.shield_size).range
                                            == 0.
                                        && u.position.dist(enemy.position) < 35.
                                })
                            {
                                score -= 16.;
                            }
                        }
                        if self.difficulty == 2 {
                            score -= matchup(spec, e).attack * 1.5;
                            score -= ((100. - enemy.morale) * 0.2).min(15.);
                        }
                        score
                    };
                    score(a).total_cmp(&score(b))
                })
                .unwrap();
            let enemy = self.units[target].position;
            if self.units[id].fatigue < 45. {
                self.units[id].running = (spec.category == Category::Cavalry
                    && (self.weather.drain(self.weather_rules) < 1.5 || p.dist(enemy) < 45.))
                    || (spec.range == 0. && p.dist(enemy) < 60.);
            }
            if spec.range > 0. {
                self.units[id].running = false;
            }
            if self.difficulty > 0 && spec.range == 0. && spec.category == Category::Infantry {
                if spec.weapon == Weapon::Pike || self.units[id].control.shield_size >= 2 {
                    self.set_density(id, 2);
                    if p.dist(enemy) < 65. || spec.weapon == Weapon::Pike {
                        self.units[id].running = false;
                    }
                }
            }
            if self.objective == 1 && spec.category == Category::Infantry && spec.range == 0. {
                let point = Point {
                    x: FIELDS[self.map].objective[0],
                    z: FIELDS[self.map].objective[1],
                };
                let mut capturers: Vec<usize> = (side * PER_SIDE..side * PER_SIDE + PER_SIDE)
                    .filter(|&j| {
                        let u = &self.units[j];
                        let s = equipped(self.specs[u.kind], u.control.shield_size);
                        u.alive > 0
                            && !u.routed
                            && !u.withdrawn
                            && s.category == Category::Infantry
                            && s.range == 0.
                    })
                    .collect();
                capturers.sort_by(|&a, &b| {
                    self.units[a]
                        .position
                        .dist(point)
                        .total_cmp(&self.units[b].position.dist(point))
                        .then(a.cmp(&b))
                });
                let rank = capturers.iter().position(|&j| j == id).unwrap_or(10);
                // Keep the main line fighting. Only two units capture the point.
                if rank < 2 && enemy.dist(point) > 45. && p.dist(enemy) > 55. {
                    let station = point.add(Point {
                        x: if rank == 0 { -10. } else { 10. },
                        z: 0.,
                    });
                    if p.dist(station) > 8. {
                        self.ai_move(id, station);
                    } else {
                        self.hold(id);
                    }
                    self.units[id].role = 2;
                    continue;
                }
            }

            if self.difficulty > 0
                && spec.category == Category::Cavalry
                && p.dist(enemy) > 40.
                && front(self.units[target].angle).dot(p.sub(enemy).norm()) > 0.4
            {
                let forward = front(self.units[target].angle);
                let right = Point {
                    x: -forward.z,
                    z: forward.x,
                };
                let mut choices = Vec::new();
                for sign in [-1., 1.] {
                    let flank = enemy.add(right.mul(sign * 42.)).sub(forward.mul(20.));
                    if flank.x.abs() > 138. || flank.z.abs() > 138. {
                        continue;
                    }
                    let route = navigation::route_on(self.map, p, flank, spec);
                    if route.is_empty() {
                        continue;
                    }
                    let mut length = 0.;
                    let mut previous = p;
                    for step in &route {
                        length += previous.dist(*step);
                        previous = *step;
                    }
                    let danger = visible
                        .iter()
                        .filter(|&&j| {
                            matches!(
                                self.specs[self.units[j].kind].weapon,
                                Weapon::Spear | Weapon::Pike
                            ) && route
                                .iter()
                                .any(|point| point.dist(self.units[j].position) < 32.)
                        })
                        .count() as f32;
                    choices.push((flank, length + danger * 100.));
                }
                if let Some((flank, _)) = choices.into_iter().min_by(|a, b| a.1.total_cmp(&b.1)) {
                    self.ai_move(id, flank);
                    self.units[id].role = 4;
                    continue;
                }
            }
            // Keep a reserve until contact, losses, or one minute of battle time.
            if self.difficulty > 0
                && id % PER_SIDE % 10 == 3
                && spec.range == 0.
                && spec.category == Category::Infantry
                && self.ticks < 1800
                && p.dist(enemy) > 65.
                && self.units[id].morale > 65.
            {
                // Do not march a reserve across the army to guard the
                // first gun in the roster. Stay within local support range.
                if let Some(station) = self
                    .plan_guard(id, &plan)
                    .or_else(|| self.reserve_station(id))
                {
                    self.ai_move(id, station);
                    self.units[id].role = 5;
                    continue;
                }
            }
            // Keep a useful flanking route until a firing lane opens.
            let u = &self.units[id];
            if lanes.is_empty()
                && spec.range > 0.
                && u.ammo > 0
                && u.repositioning
                && u.target == Some(target)
                && !u.route.is_empty()
                && self.in_range(spec, u.goal, enemy, u.goal.dist(enemy))
            {
                continue;
            }
            self.units[id].role = if spec.range > 0. { 3 } else { 2 };
            self.units[id].repositioning = false;
            self.units[id].target = Some(target);
            self.units[id].hold = false;
        }
    }
    pub(crate) fn terrain_fire_ai(&self, id: usize) -> bool {
        #[cfg(test)]
        if self.legacy_fire_ai[id / PER_SIDE] {
            return false;
        }
        self.automated(id) && self.difficulty > 0 && self.units[id].control.mode == 0
    }

    // Costs are in equivalent yards. A safe, clear lane is worth a short
    // climb, but not a long detour while the enemy advances.
    pub(crate) fn firing_position_cost(&self, id: usize, p: Point, distance: f32) -> f32 {
        let origin = self.units[id].position;
        let gain = (self.elevation(p) - self.elevation(origin)).clamp(-6., 6.);
        let mid = origin.add(p).mul(0.5);
        let speed = ground_speed_on(self.map, mid).min(ground_speed_on(self.map, p));
        let mut danger = 0_f32;
        let mut support = false;
        for (j, u) in self.units.iter().enumerate() {
            if j == id || u.alive == 0 || u.routed || u.withdrawn {
                continue;
            }
            if j / PER_SIDE == id / PER_SIDE {
                if u.position.dist(p) < 42. && self.active_spec(j).range == 0. {
                    support = true;
                }
            } else if self.visible_to(j, id / PER_SIDE) {
                let d = u.position.dist(p);
                if d < 40. && (self.active_spec(j).range == 0. || u.ammo == 0) {
                    danger = danger.max((40. - d) * 2.);
                }
            }
        }
        distance / speed - gain * 1.5 + danger + if support { 0. } else { 5. }
    }
    fn reserve_station(&self, id: usize) -> Option<Point> {
        let side = id / PER_SIDE;
        let p = self.units[id].position;
        let rear = if side == self.grid.first { 18. } else { -18. };
        (side * PER_SIDE..(side + 1) * PER_SIDE)
            .filter(|&j| {
                let u = &self.units[j];
                u.alive > 0
                    && !u.routed
                    && !u.withdrawn
                    && u.ammo > 0
                    && p.dist(u.position) <= 48.
                    && self.active_spec(j).range > 0.
            })
            .map(|j| self.units[j].position.add(Point { x: 0., z: rear }))
            .filter(|&q| {
                q.x.abs() <= 140. && q.z.abs() <= 140. && !navigation::blocked_on(self.map, q)
            })
            .min_by(|&a, &b| p.dist(a).total_cmp(&p.dist(b)))
    }
    fn ai_move(&mut self, id: usize, p: Point) {
        if self.units[id].goal.dist(p) > 10. || self.units[id].route.is_empty() {
            let angle = facing_to(self.units[id].position, p);
            self.command(id, p.x, p.z, angle, self.units[id].columns);
            self.units[id].repositioning = true;
        }
    }
    fn search_next(&mut self, id: usize) {
        let p = self.units[id].position;
        let side = id / PER_SIDE;
        // Measure arrival at the same bounds used by command().
        let search_point = |q: Point| Point {
            x: q.x.clamp(-140., 140.),
            z: q.z.clamp(-140., 140.),
        };
        let memory = (0..FORMATIONS)
            .filter(|&j| {
                j / PER_SIDE != side
                    && self.units[j].last_seen >= 0
                    && !self.units[j].withdrawn
                    && !self.units[j].routed
                    && self.ticks.saturating_sub(self.units[j].last_seen as u32) < 1800
                    && p.dist(search_point(self.units[j].last_known)) > 12.
            })
            .min_by(|&a, &b| {
                p.dist(self.units[a].last_known)
                    .total_cmp(&p.dist(self.units[b].last_known))
            })
            .map(|j| self.units[j].last_known);
        let mut goal = memory;
        if goal.is_none() && self.objective == 1 {
            goal = Some(Point {
                x: FIELDS[self.map].objective[0],
                z: FIELDS[self.map].objective[1],
            });
        }
        if goal.is_none() {
            let count = terrain::patches(self.map).count();
            for _ in 0..count {
                let n = (self.units[id].search_cursor + id % PER_SIDE) % count;
                self.units[id].search_cursor += 1;
                let t = terrain::patches(self.map).nth(n).unwrap();
                if self.specs[self.units[id].kind].category != Category::Cavalry
                    || !terrain::MAP.types[t.kind].blocked_cavalry
                {
                    goal = Some(Point { x: t.x, z: t.z });
                    break;
                }
            }
        }
        if let Some(g) = goal {
            self.ai_move(id, g);
            self.units[id].searching = true;
            self.units[id].role = 1;
            self.units[id].running = false;
        }
    }
    pub(crate) fn update_objective(&mut self) {
        if self.phase != 1 {
            return;
        }
        self.combat_ticks += 1;
        if scenario::ACTIVE {
            self.score_line();
            return;
        }
        if self.objective == 1 {
            let p = Point {
                x: FIELDS[self.map].objective[0],
                z: FIELDS[self.map].objective[1],
            };
            let mut present = [false; 2];
            for (id, u) in self.units.iter().enumerate() {
                if u.alive > 0 && !u.routed && !u.withdrawn && u.position.dist(p) < 25. {
                    present[id / PER_SIDE] = true;
                }
            }
            if present[0] != present[1] {
                self.control[if present[0] { 0 } else { 1 }] += DT;
            }
            for side in 0..2 {
                if self.control[side] >= 90. {
                    self.phase = 2;
                    self.winner = side as i32;
                    self.end_reason = 1;
                    self.projectiles.clear();
                }
            }
        }
        if self.objective >= 2 && self.phase == 1 {
            let count = |side: usize, z: f32| {
                self.units[side * PER_SIDE..side * PER_SIDE + PER_SIDE]
                    .iter()
                    .filter(|u| {
                        u.alive > 0
                            && !u.routed
                            && !u.withdrawn
                            && if z < 0. {
                                u.position.z < z
                            } else {
                                u.position.z > z
                            }
                    })
                    .count()
            };
            let win = match self.objective {
                2 => {
                    self.control[0] = count(0, -120.) as f32;
                    if self.control[0] >= 3. {
                        Some(0)
                    } else {
                        None
                    }
                }
                3 => {
                    if self.units[0].routed || self.units[0].alive == 0 {
                        Some(1)
                    } else if self.units[0].position.z < -120. {
                        Some(0)
                    } else {
                        None
                    }
                }
                4 => {
                    self.control[0] = count(0, 125.) as f32;
                    if self.control[0] >= 3. {
                        Some(0)
                    } else {
                        None
                    }
                }
                5 => {
                    if self.combat_ticks >= 5400 {
                        Some(0)
                    } else {
                        None
                    }
                }
                _ => None,
            };
            if let Some(side) = win {
                self.phase = 2;
                self.winner = side;
                self.end_reason = 3;
                self.projectiles.clear();
            }
        }
        if self.combat_ticks >= 30 * 60 * 15 && self.phase == 1 {
            self.phase = 2;
            self.winner = 2;
            self.end_reason = 2;
            self.projectiles.clear();
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn reserve_uses_local_live_shooters_with_ammunition() {
        let mut w = World::new();
        w.begin(true);
        // The first ranged unit is on the other wing.
        assert_eq!(w.reserve_station(13).unwrap().x, w.units[18].position.x);
        w.units[18].ammo = 0;
        assert!(w.reserve_station(13).is_none());
        w.units[15].position = w.units[18].position;
        assert!(w.reserve_station(13).is_some());
        w.units[15].routed = true;
        assert!(w.reserve_station(13).is_none());
        w.units[15].routed = false;
        w.units[15].withdrawn = true;
        assert!(w.reserve_station(13).is_none());
    }
    #[test]
    fn ranged_ai_recovers_from_an_unreachable_approach() {
        let mut w = World::new();
        w.begin(true);
        w.ticks = 1;
        w.units[15].position = Point {
            x: -51.96,
            z: -32.51,
        };
        w.units[0].position = Point { x: -86., z: 90. };
        w.units[0].enemy_visible = true;
        w.units[15].goal = Point { x: -53., z: -23. };
        w.units[15].route.clear();
        w.units[15].hold = false;
        w.units[15].target = Some(0);
        w.orders();
        assert!(!w.units[15].route.is_empty());
        assert!(w.units[15].goal.dist(w.units[0].position) <= w.specs[2].range);
        assert!(w.units[15].repositioning);
    }
    #[test]
    fn ai_archers_fire_from_the_first_clear_position() {
        let mut w = World::new();
        w.begin(true);
        w.ticks = 1;
        w.units[15].position = Point { x: -115., z: -40. };
        w.units[0].position = Point { x: -115., z: 50. };
        w.units[0].enemy_visible = true;
        assert!(w.clear_shot(15, w.units[15].position, w.units[0].position, w.specs[2]));
        w.attack(15, 0);
        w.orders();
        assert!(w.units[15].route.is_empty());
        assert_eq!(w.units[15].target, Some(0));
    }
    #[test]
    fn support_units_do_not_run_blind_in_bad_weather() {
        let mut w = World::new();
        w.set_weather(3, 3, 3, 3, 0);
        w.begin(true);
        for u in &mut w.units[..10] {
            u.enemy_visible = false;
            u.last_seen = -1;
        }
        w.ticks = 1;
        w.update_tactics();
        assert!(!w.units[18].running);
        assert!(!w.units[19].running);
        assert!(!w.units[10].running);
    }
    #[test]
    fn objective_does_not_pull_the_whole_line_out_of_battle() {
        let mut w = World::new();
        w.setup(0, 2, 1);
        for id in 10..20 {
            w.configure(id, 0);
        }
        for u in &mut w.units[..10] {
            u.position.z = 130.;
            u.enemy_visible = true;
        }
        w.begin(true);
        w.ticks = 1;
        w.update_tactics();
        let point = Point { x: 0., z: -10. };
        let capturers = w.units[10..]
            .iter()
            .filter(|u| u.goal.dist(point) < 25.)
            .count();
        assert_eq!(capturers, 2);
        assert!(w.units[10..].iter().any(|u| u.target.is_some()));
    }
    #[test]
    fn pikes_use_dense_ranks_and_ranged_units_save_stamina() {
        let mut w = World::new();
        w.configure(10, 6);
        w.begin(true);
        w.ticks = 1;
        w.update_tactics();
        assert_eq!(w.units[10].density, 2);
        assert_eq!(w.units[10].role, 5);
        assert!(!w.units[10].running);
        assert!(!w.units[15].running);
    }
    #[test]
    fn ai_keeps_rally_ready_while_army_is_healthy() {
        let mut w = World::new();
        w.begin(true);
        w.ticks = 1;
        w.update_tactics();
        assert_eq!(w.rally_ready[1], 0);
    }
    #[test]
    fn automatic_attack_does_not_cancel_tactical_retreat() {
        let mut w = World::new();
        w.begin(true);
        w.ticks = 1;
        w.units[15].position = Point { x: 0., z: -100. };
        w.units[0].position = Point { x: 0., z: -80. };
        w.units[0].enemy_visible = true;
        w.ai_move(15, Point { x: 0., z: -128. });
        let goal = w.units[15].goal;
        w.orders();
        assert_eq!(w.units[15].goal.z, goal.z);
        assert!(!w.units[15].route.is_empty());
        assert_eq!(w.units[15].target, None);
    }
    #[test]
    fn scouts_resume_running_on_contact_but_tired_units_walk() {
        let mut w = World::new();
        w.begin(true);
        w.ticks = 1;
        w.units[12].running = false;
        w.units[12].searching = true;
        w.units[10].fatigue = 90.;
        w.update_tactics();
        assert!(w.units[12].running);
        assert!(!w.units[12].searching);
        assert!(!w.units[10].running);
    }
    #[test]
    fn withdrawn_units_receive_no_ai_orders() {
        let mut w = World::new();
        w.begin(true);
        w.hold(12);
        w.units[12].withdrawn = true;
        w.ticks = 1;
        w.update_tactics();
        w.orders();
        assert!(w.units[12].route.is_empty());
        assert_eq!(w.units[12].target, None);
    }
    #[test]
    fn seed_is_nonzero_and_locks_at_battle_start() {
        let mut w = World::new();
        w.set_seed(0);
        assert_eq!(w.rng, 1);
        w.set_seed(997);
        w.begin(true);
        w.set_seed(17);
        assert_eq!(w.rng, 997);
    }
    #[test]
    fn hills_block_sight_and_direct_shots() {
        let mut w = World::new();
        w.setup(2, 1, 0);
        let a = Point { x: -70., z: 0. };
        let b = Point { x: 70., z: 0. };
        assert!(!w.line_of_sight(a, b));
        assert!(!w.clear_shot(0, a, b, w.specs[3]));
        assert!(w.line_of_sight(Point { x: 0., z: 0. }, Point { x: 20., z: 0. }));
        assert!(height_on(2, Point::default()) > height_on(0, Point::default()) + 15.);
    }
    #[test]
    fn terrain_costs_and_forest_disruption() {
        assert!(ground_speed(Point { x: 15., z: -35. }) < ground_speed(Point { x: -60., z: -65. }));
        let mut w = World::new();
        let u = &mut w.units[0];
        u.position = Point { x: -85., z: -20. };
        u.running = false;
        u.motion = true;
        u.cohesion = 1.;
        let formation = u.clone();
        let spec = w.specs[0];
        for (i, s) in w.soldiers[..100].iter_mut().enumerate() {
            s.p = slot(&formation, spec, i);
        }
        for _ in 0..60 {
            w.update_cohesion();
        }
        assert!(w.units[0].cohesion < 0.7);
    }
    #[test]
    fn queue_runs_in_order_and_hold_cancels_search_and_queue() {
        let mut w = World::new();
        w.command(0, -105., 70., 0., 10);
        w.queue_order(0, -120., 70., 0., 10);
        assert_eq!(w.units[0].waypoints.len(), 1);
        w.units[0].route.clear();
        w.update_tactics();
        assert_eq!(w.units[0].goal.x, -120.);
        assert!(w.units[0].waypoints.is_empty());
        w.search(0);
        assert!(w.units[0].searching);
        w.hold(0);
        assert!(!w.units[0].searching);
        for _ in 0..30 {
            w.queue_order(0, -110., 50., 0., 10);
        }
        assert!(w.units[0].waypoints.len() <= 16);
        w.hold(0);
        assert!(w.units[0].waypoints.is_empty());
    }
    #[test]
    fn ambush_needs_cover_and_has_a_cooldown() {
        let mut w = World::new();
        w.begin(false);
        w.ambush(0);
        assert!(!w.units[0].fire);
        w.units[0].enemy_visible = false;
        w.units[0].concealed = true;
        for _ in 0..89 {
            w.update_tactics();
        }
        assert!(!w.units[0].prepared());
        w.units[0].enemy_visible = true;
        w.update_tactics();
        assert_eq!(w.units[0].ambush_ready, 0);
        w.units[0].enemy_visible = false;
        for _ in 0..90 {
            w.update_tactics();
        }
        assert!(w.units[0].prepared());
        w.trigger_ambush(0, 10, false);
        assert_eq!(w.units[10].ambushed, 6.);
        assert_eq!(w.units[0].ambush_cooldown, 30.);
        for _ in 0..200 {
            w.update_tactics();
        }
        w.trigger_ambush(0, 10, false);
        assert_eq!(w.units[10].ambushed, 0.);
    }
    #[test]
    fn memory_tracks_only_visible_positions_and_ai_searches() {
        let mut w = World::new();
        w.units[0].enemy_visible = true;
        w.update_tactics();
        let remembered = w.units[0].last_known;
        w.units[0].enemy_visible = false;
        w.units[0].position.x += 40.;
        w.update_tactics();
        assert_eq!(w.units[0].last_known.x, remembered.x);
        for u in &mut w.units[..10] {
            u.enemy_visible = false;
            u.last_seen = -1;
        }
        w.begin(true);
        w.ticks = 1;
        w.update_tactics();
        assert!(w.units[15].searching);
        assert!(!w.units[15].route.is_empty());
        assert_eq!(w.units[15].target, None);
    }
    #[test]
    fn control_requires_uncontested_presence_and_freezes_at_victory() {
        let mut w = World::new();
        w.setup(0, 2, 1);
        w.begin(false);
        let p = Point { x: 0., z: -10. };
        w.units[0].position = p;
        w.units[10].position = p;
        for _ in 0..30 {
            w.update_objective();
        }
        assert_eq!(w.control, [0., 0.]);
        w.units[10].position.z = -100.;
        w.control[0] = 89.99;
        w.update_objective();
        assert_eq!(w.phase, 2);
        assert_eq!(w.winner, 0);
        assert_eq!(w.end_reason, 1);
        let tick = w.ticks;
        w.step();
        assert_eq!(w.ticks, tick);
    }
    #[test]
    fn difficulty_keeps_unit_stats_equal_and_setup_locks() {
        let mut a = World::new();
        let mut b = World::new();
        a.setup(1, 0, 0);
        b.setup(1, 2, 1);
        assert_eq!(a.specs[0].attack, b.specs[0].attack);
        assert_eq!(a.specs[0].health, b.specs[0].health);
        b.begin(true);
        b.setup(0, 0, 0);
        assert_eq!(b.map, 1);
        assert_eq!(b.difficulty, 2);
    }
    #[test]
    fn normal_ai_assigns_flank_reserve_and_line_roles() {
        let mut w = World::new();
        // Keep unit 10 on the line by putting command in the reserve.
        w.leaders[1] = 13;
        w.begin(true);
        w.ticks = 1;
        w.update_tactics();
        assert_eq!(w.units[12].role, 4);
        assert_eq!(w.units[13].role, 5);
        assert_eq!(w.units[10].role, 2);
        for u in &mut w.units[..10] {
            u.enemy_visible = false;
            u.last_seen = -1;
        }
        for u in &mut w.units[10..] {
            u.route.clear();
        }
        w.ticks = 31;
        w.update_tactics();
        assert!(w.units[15].searching);
        assert!(!w.units[18].searching);
    }
    #[test]
    fn deployment_intelligence_does_not_keep_future_timestamps() {
        let mut w = World::new();
        w.ticks = 6000;
        w.update_tactics();
        assert_eq!(w.units[0].last_seen, 6000);
        let known = w.units[0].last_known;
        w.begin(false);
        assert_eq!(w.units[0].last_seen, 0);
        assert_eq!(w.units[0].last_known.x, known.x);
        w.units[0].enemy_visible = false;
        w.ticks = 1801;
        w.update_tactics();
        assert!(w.ticks - w.units[0].last_seen as u32 > 1800);
    }
    #[test]
    fn combat_reveal_does_not_bypass_a_hill() {
        let mut w = World::new();
        w.setup(2, 1, 0);
        w.units[0].position = Point { x: -70., z: 0. };
        for u in &mut w.units[10..] {
            u.position = Point { x: 70., z: 0. };
        }
        w.reveal_unit(0);
        assert!(!w.units[0].enemy_visible);
        assert_eq!(w.units[0].revealed, 8.);
    }
}
