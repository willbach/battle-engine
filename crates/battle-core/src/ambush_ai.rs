use crate::*;

const APPROACH: u32 = 6;
const WAIT: u32 = 7;
const STRIKE: u32 = 8;

#[derive(Clone, Copy, Debug)]
pub(super) struct Trap {
    target: usize,
    station: Point,
    expiry: u32,
    resume: Option<(Point, f32, bool)>,
    stalled: u32,
    settle_by: u32,
}

#[derive(Clone, Copy)]
struct Track {
    id: usize,
    heading: Point,
    speed: f32,
}

impl World {
    // Sample visible positions twice a second. Never inspect a hostile order,
    // route or destination. Break the track when the enemy disappears.
    pub(super) fn update_ambush_ai(&mut self) {
        let mut tracks = Vec::new();
        for (id, u) in self.units.iter_mut().enumerate() {
            if !u.enemy_visible || u.routed || u.withdrawn || u.alive == 0 {
                u.observed = None;
                continue;
            }
            let delta = u
                .observed
                .replace(u.position)
                .map(|p| u.position.sub(p))
                .unwrap_or_default();
            let speed = delta.length() * 2.;
            tracks.push(Track {
                id,
                speed,
                heading: delta.norm(),
            });
        }
        for side in 0..2 {
            let enabled = if side == 0 { self.player_ai } else { self.ai };
            let army = side * PER_SIDE..(side + 1) * PER_SIDE;
            let enemies: Vec<_> = tracks
                .iter()
                .copied()
                .filter(|t| t.id / PER_SIDE != side)
                .collect();
            for id in army.clone() {
                if let Some(plan) = self.units[id].trap {
                    self.manage_trap(id, plan, &enemies, enabled);
                }
            }
            if !enabled || self.ticks % 30 != 1 || enemies.is_empty() {
                continue;
            }
            let live = army
                .clone()
                .filter(|&i| {
                    let u = &self.units[i];
                    u.alive > 0 && !u.routed && !u.withdrawn
                })
                .count();
            // Keep the command group and the bulk of the line on their orders.
            let limit = live.div_ceil(5).min(6);
            let mut reserved: Vec<_> = army.clone().filter_map(|i| self.units[i].trap).collect();
            if reserved.len() >= limit {
                continue;
            }
            let mut choices = Vec::new();
            for id in army {
                let u = &self.units[id];
                if u.trap.is_some()
                    || u.square()
                    || u.control.manual
                    || u.control.mode != 0
                    || u.searching
                    || u.ambush
                    || u.withdrawn
                    || u.routed
                    || u.alive == 0
                    || u.morale < 48.
                    || u.fatigue > 65.
                    || u.revealed > 0.
                    || u.ambush_cooldown > 0.
                    || u.trap_retry > self.ticks
                    || id == self.leaders[side]
                    || scenario::awaiting_advance(id, self.ticks)
                    || u.state == 2
                    || !u.waypoints.is_empty()
                    || u.control.recovering
                {
                    continue;
                }
                let s = self.active_spec(id);
                if s.category != Category::Infantry
                    || s.hiding == Hiding::None
                    || (s.range > 0. && u.ammo == 0)
                {
                    continue;
                }
                if let Some((cost, target, station, angle)) = self.find_station(id, s, &enemies) {
                    choices.push((cost, id, target, station, angle));
                }
            }
            choices.sort_by(|a, b| a.0.total_cmp(&b.0));
            for (_, id, target, station, angle) in choices {
                if reserved.len() >= limit {
                    break;
                }
                if reserved
                    .iter()
                    .any(|t| t.target == target || t.station.dist(station) < 18.)
                {
                    continue;
                }
                let u = &self.units[id];
                let resume = (!u.route.is_empty()).then_some((u.goal, u.facing, u.running));
                let plan = Trap {
                    target,
                    station,
                    expiry: self.ticks + 1200,
                    resume,
                    stalled: 0,
                    settle_by: self.ticks + 180,
                };
                let stay = u.position.dist(station) < 1.;
                if stay {
                    self.ambush(id);
                    self.units[id].facing = angle;
                } else {
                    self.command(id, station.x, station.z, angle, u.columns);
                    self.set_running(id, true);
                    let u = &mut self.units[id];
                    u.prior_fire = u.fire;
                    u.fire = false;
                    u.ambush = true;
                }
                let u = &mut self.units[id];
                u.role = if stay { WAIT } else { APPROACH };
                u.trap = Some(plan);
                reserved.push(plan);
            }
        }
    }

    fn find_station(
        &self,
        id: usize,
        s: Spec,
        enemies: &[Track],
    ) -> Option<(f32, usize, Point, f32)> {
        let u = &self.units[id];
        let p = u.position;
        let ranged = s.range > 0.;
        let reach = if ranged {
            (s.range * 0.75).min(75.)
        } else {
            31.
        };
        let mut lanes = Vec::new();
        for t in enemies {
            let enemy = &self.units[t.id];
            let delta = p.sub(enemy.position);
            let d = delta.length();
            if d < 19. {
                return None;
            }
            // Before the first movement sample, predict a march from the
            // visible facing. Drop this estimate as soon as positions arrive.
            let mut lane = *t;
            if t.speed < 0.6 {
                if self.ticks != 1 {
                    continue;
                }
                lane.heading = front(enemy.angle);
                lane.speed = 4.;
            }
            if d > 145. || delta.dot(lane.heading) < -0.01 {
                continue;
            }
            lanes.push((d, lane));
        }
        if lanes.is_empty() {
            return None;
        }
        lanes.sort_by(|a, b| a.0.total_cmp(&b.0));
        let mut best = None;
        let mut score = f32::INFINITY;
        let mut probe = |q: Point| {
            let travel = p.dist(q);
            if travel > 32. || q.x.abs() > 140. || q.z.abs() > 140. {
                return;
            }
            let Some(k) = terrain::cover_on(self.map, q) else {
                return;
            };
            if !matches!(k, 0..=3) || !terrain::can_hide(s.hiding, s.load, k, false, false) {
                return;
            }
            let detect =
                terrain::MAP.types[k].detection * terrain::detection_scale(s.hiding, s.load);
            let pace = (s.speed * 0.7 * self.weather.speed(self.weather_rules, s, p)).max(0.5);
            for &(_, t) in lanes.iter().take(6) {
                let e = self.units[t.id].position;
                let ahead = q.sub(e).dot(t.heading);
                let eta = ahead / t.speed;
                if eta < travel / pace + if travel > 0. { 5. } else { 3. } || eta > 26. {
                    continue;
                }
                let pass = e.add(t.heading.mul(ahead));
                let gap = q.dist(pass);
                if gap < (detect + 7.).max(s.min_range + 2.) || gap > reach || gap > self.sight() {
                    continue;
                }
                if pass.x.abs() > 155. || pass.z.abs() > 155. {
                    continue;
                }
                let cost = travel + 0.35 * gap + 0.4 * eta + if ranged { 0. } else { 5. };
                if cost >= score || !self.can_stage(id, s, q, pass) {
                    continue;
                }
                if ranged && !self.clear_shot(id, q, pass, s) {
                    continue;
                }
                if !ranged && !navigation::clear_segment_on(self.map, q, pass, s) {
                    continue;
                }
                score = cost;
                best = Some((cost, t.id, q, facing_to(q, pass)));
            }
        };
        probe(p);
        for dx in -4..=4 {
            for dz in -4..=4 {
                if dx != 0 || dz != 0 {
                    probe(p.add(Point {
                        x: dx as f32 * 8.,
                        z: dz as f32 * 8.,
                    }));
                }
            }
        }
        best
    }

    fn can_stage(&self, id: usize, s: Spec, q: Point, pass: Point) -> bool {
        let u = &self.units[id];
        if !navigation::clear_segment_on(self.map, u.position, q, s) {
            return false;
        }
        if self.units.iter().enumerate().any(|(i, a)| {
            i != id
                && i / PER_SIDE == id / PER_SIDE
                && a.alive > 0
                && !a.withdrawn
                && a.position.dist(q) < 8.
        }) {
            return false;
        }
        // Test actual rank spacing rather than treating a forest edge as
        // cover for the whole formation. Recheck live soldiers on arrival.
        let mut at = u.clone();
        at.position = q;
        at.angle = facing_to(q, pass);
        // Leave room for soldiers to settle before the engine applies its
        // live 90% cover threshold.
        for i in 0..u.alive {
            let pos = slot(&at, s, i);
            if !terrain::cover_on(self.map, pos)
                .is_some_and(|k| terrain::can_hide(s.hiding, s.load, k, false, false))
            {
                return false;
            }
        }
        true
    }

    fn manage_trap(&mut self, id: usize, mut plan: Trap, enemies: &[Track], enabled: bool) {
        let u = &self.units[id];
        if !enabled
            || u.control.manual
            || u.control.mode != 0
            || u.routed
            || u.withdrawn
            || u.alive == 0
        {
            self.units[id].cancel_ambush();
            return;
        }
        let p = u.position;
        let target = enemies.iter().find(|t| t.id == plan.target);
        if u.role == STRIKE && target.is_some() && self.ticks < plan.expiry {
            return;
        }
        let danger = enemies
            .iter()
            .any(|t| p.dist(self.units[t.id].position) < 15.);
        if self.ticks >= plan.expiry || u.revealed > 0. || u.morale < 38. || danger {
            self.leave_trap(id, plan);
            return;
        }
        // A different column can pass first. Re-evaluate the visible formation
        // fronts rather than chasing the original target through a crowded line.
        if u.role == WAIT && u.prepared() {
            if let Some(victim) = self.ambush_opening(id, plan.target, enemies) {
                let ranged = self.active_spec(id).range > 0.;
                let angle = facing_to(p, self.units[victim].position);
                self.attack(id, victim);
                self.set_running(id, !ranged);
                plan.target = victim;
                plan.expiry = self.ticks + 180;
                let u = &mut self.units[id];
                u.facing = angle;
                u.role = STRIKE;
                u.trap = Some(plan);
                u.trap_retry = self.ticks + 600;
                return;
            }
        }
        let Some(track) = target else {
            self.leave_trap(id, plan);
            return;
        };

        let enemy = &self.units[track.id];
        let offset = p.sub(enemy.position);
        let d = offset.length();
        let dot = front(enemy.angle).dot(offset.norm());
        let stopped = track.speed < 0.6;
        plan.stalled = if stopped { plan.stalled + 15 } else { 0 };
        self.units[id].trap = Some(plan);
        if plan.stalled >= 180
            || d > 160.
            || (dot >= 0.45 && track.heading.dot(offset.norm()) < -0.3)
        {
            self.leave_trap(id, plan);
            return;
        }
        if self.units[id].role == APPROACH {
            if p.dist(plan.station) > 1. {
                if self.units[id].route.is_empty() {
                    self.leave_trap(id, plan);
                }
                return;
            }
            let facing = self.units[id].facing;
            self.ambush(id);
            self.units[id].facing = facing;
            plan.settle_by = self.ticks + 180;
            self.units[id].role = WAIT;
            self.units[id].trap = Some(plan);
        }
        let u = &self.units[id];
        if (u.concealed && u.enemy_visible)
            || dot < -0.55
            || (!u.prepared() && self.ticks >= plan.settle_by)
        {
            self.leave_trap(id, plan);
        }
    }

    fn ambush_opening(&self, id: usize, primary: usize, enemies: &[Track]) -> Option<usize> {
        let u = &self.units[id];
        let spec = self.active_spec(id);
        let ranged = spec.range > 0.;
        if ranged && (u.reload > 0. || u.ammo == 0) {
            return None;
        }
        let mut best = None;
        let mut score = f32::INFINITY;
        for t in enemies {
            let enemy = &self.units[t.id];
            let offset = u.position.sub(enemy.position);
            let d = offset.length();
            let reach = if ranged {
                (self.ranged_reach(spec, u.position, enemy.position) * 0.77).min(self.sight())
            } else {
                34.
            };
            if d > reach || d < spec.min_range || enemy.ambushed > 0. {
                continue;
            }
            let dot = front(enemy.angle).dot(offset.norm());
            // Let an isolated column pass. In a crowd take a clear side shot
            // before a second formation gets close enough to expose the trap.
            let flank = if !ranged {
                0.44
            } else if t.speed < 0.6 || d < 23. {
                0.4
            } else if enemies.len() > 1 && t.id != primary {
                0.18
            } else {
                -0.34
            };
            if dot >= flank {
                continue;
            }
            let cost =
                d + if dot < -0.3 { 0. } else { 45. } + if t.id == primary { 0. } else { 5. };
            if cost >= score || !self.line_of_sight(u.position, enemy.position) {
                continue;
            }
            if ranged {
                if !self.clear_shot(id, u.position, enemy.position, spec) {
                    continue;
                }
            } else if !navigation::clear_segment_on(self.map, u.position, enemy.position, spec) {
                continue;
            }
            score = cost;
            best = Some(t.id);
        }
        best
    }

    fn leave_trap(&mut self, id: usize, plan: Trap) {
        let cols = self.units[id].columns;
        self.hold(id);
        self.units[id].trap_retry = self.ticks + 450;
        if let Some((goal, angle, run)) = plan.resume {
            self.command(id, goal.x, goal.z, angle, cols);
            self.set_running(id, run);
        }
    }
}
