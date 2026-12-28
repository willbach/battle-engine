use crate::*;

#[derive(Clone, Copy)]
pub(crate) struct Lane {
    pub station: Point,
    pub target: usize,
}

impl Lane {
    fn obstructs(self, p: Point, enemy: Point) -> bool {
        let span = enemy.sub(self.station);
        let offset = p.sub(self.station);
        let t = offset.dot(span) / span.dot(span).max(1.);
        (0.0..0.85).contains(&t) && offset.sub(span.mul(t)).length() < 9.
    }
}

impl World {
    // Work from the same pre-order snapshot for both armies. A formation
    // with only one firing lane gets priority over a flexible formation.
    pub(crate) fn army_plan(&self) -> Vec<Option<Lane>> {
        let mut plan = vec![None; FORMATIONS];
        for side in 0..2 {
            #[cfg(test)]
            if self.local_only[side] || self.legacy_fire_ai[side] {
                continue;
            }
            let army = side * PER_SIDE..(side + 1) * PER_SIDE;
            let guns: Vec<_> = army
                .clone()
                .filter(|&i| {
                    let u = &self.units[i];
                    u.trap.is_none()
                        && u.alive > 0
                        && !u.withdrawn
                        && !u.routed
                        && u.ammo > 0
                        && self.terrain_fire_ai(i)
                        && self.active_spec(i).range > 0.
                })
                .collect();
            if guns.len() < 2 {
                continue;
            }
            let enemies: Vec<_> = ((1 - side) * PER_SIDE..(2 - side) * PER_SIDE)
                .filter(|&j| {
                    let e = &self.units[j];
                    e.alive > 0 && !e.withdrawn && !e.routed && self.visible_to(j, side)
                })
                .collect();
            if enemies.is_empty() {
                continue;
            }
            let mut queue = Vec::new();
            for &i in &guns {
                let spec = self.active_spec(i);
                let p = self.units[i].position;
                let mut clear = Vec::new();
                for &j in &enemies {
                    let q = self.units[j].position;
                    let d = p.dist(q);
                    if d >= spec.min_range
                        && self.in_range(spec, p, q, d)
                        && self.clear_shot(i, p, q, spec)
                    {
                        clear.push(j);
                    }
                }
                queue.push((i, clear));
            }
            queue.sort_by_key(|(_, v)| if v.is_empty() { usize::MAX } else { v.len() });
            let mut assigned = [0usize; PER_SIDE];
            let mut searches = 0;
            for (i, clear) in queue {
                let u = &self.units[i];
                let p = u.position;
                let spec = self.active_spec(i);
                let priority = |j: usize| {
                    let e = &self.units[j];
                    let count = assigned[j % PER_SIDE];
                    let mut cost = p.dist(e.position);
                    if j == self.leaders[1 - side] {
                        cost -= 26.;
                    }
                    if self.active_spec(j).range > 0. && e.ammo > 0 {
                        cost -= 32.;
                    }
                    if e.position.dist(self.units[self.leaders[side]].position) < 40. {
                        cost -= 24.;
                    }
                    if u.target == Some(j) {
                        cost -= 10.;
                    }
                    if count == 1 && e.alive >= 12 {
                        cost -= 16.;
                    }
                    if count >= 2 {
                        cost += 28. * (count - 1) as f32;
                    }
                    cost
                };
                let lane = if !clear.is_empty() {
                    let target = clear
                        .iter()
                        .copied()
                        .find(|&j| u.gun_fire.front().is_some_and(|&(_, _, t)| t == j))
                        .unwrap_or_else(|| {
                            *clear
                                .iter()
                                .min_by(|&&a, &&b| priority(a).total_cmp(&priority(b)))
                                .unwrap()
                        });
                    Lane { station: p, target }
                } else {
                    // Reserve an existing move while it still has a useful shot.
                    let kept = u.target.filter(|&j| {
                        u.repositioning
                            && !u.route.is_empty()
                            && enemies.contains(&j)
                            && self.in_range(
                                spec,
                                u.goal,
                                self.units[j].position,
                                u.goal.dist(self.units[j].position),
                            )
                            && self.clear_shot(i, u.goal, self.units[j].position, spec)
                    });
                    if let Some(target) = kept {
                        Lane {
                            station: u.goal,
                            target,
                        }
                    } else {
                        if searches >= 8 || self.ticks % 90 != 1 || !u.route.is_empty() {
                            continue;
                        }
                        searches += 1;
                        let mut targets = enemies.clone();
                        targets.sort_by(|&a, &b| priority(a).total_cmp(&priority(b)));
                        let mut best = None;
                        let mut score = f32::INFINITY;
                        for &j in targets.iter().take(3) {
                            let q = self.units[j].position;
                            let ahead = q.sub(p).norm();
                            let across = Point {
                                x: -ahead.z,
                                z: ahead.x,
                            };
                            for radius in [10., 20., 32.] {
                                for dir in [
                                    across,
                                    across.mul(-1.),
                                    ahead,
                                    ahead.add(across).norm(),
                                    ahead.sub(across).norm(),
                                ] {
                                    let station = p.add(dir.mul(radius));
                                    let candidate = Lane { station, target: j };
                                    if station.x.abs() > 140.
                                        || station.z.abs() > 140.
                                        || !self.in_range(spec, station, q, station.dist(q))
                                        || station.dist(q) < spec.min_range.max(28.)
                                        || !navigation::clear_segment_on(self.map, p, station, spec)
                                        || !self.clear_shot(i, station, q, spec)
                                    {
                                        continue;
                                    }
                                    if army.clone().any(|k| {
                                        let a = &self.units[k];
                                        k != i
                                            && a.alive > 0
                                            && !a.withdrawn
                                            && !a.routed
                                            && (a.position.dist(station) < 14.
                                                || (!a.route.is_empty()
                                                    && a.goal.dist(station) < 14.)
                                                || plan[k].is_some_and(|l: Lane| {
                                                    l.station.dist(station) < 16.
                                                        || l.obstructs(
                                                            station,
                                                            self.units[l.target].position,
                                                        )
                                                        || candidate.obstructs(l.station, q)
                                                }))
                                    }) {
                                        continue;
                                    }
                                    let cost = self.firing_position_cost(i, station, radius)
                                        + priority(j) * 0.35;
                                    if cost < score {
                                        score = cost;
                                        best = Some(candidate);
                                    }
                                }
                            }
                        }
                        let Some(candidate) = best else {
                            continue;
                        };
                        candidate
                    }
                };
                assigned[lane.target % PER_SIDE] += 1;
                plan[i] = Some(lane);
            }
        }
        plan
    }
    pub(crate) fn plan_guard(&self, id: usize, plan: &[Option<Lane>]) -> Option<Point> {
        let p = self.units[id].position;
        let side = id / PER_SIDE;
        let lanes = &plan[side * PER_SIDE..(side + 1) * PER_SIDE];
        lanes
            .iter()
            .flatten()
            .filter_map(|&l| {
                let enemy = self.units[l.target].position;
                let guard = l.station.add(l.station.sub(enemy).norm().mul(18.));
                if p.dist(guard) > 42.
                    || guard.x.abs() > 140.
                    || guard.z.abs() > 140.
                    || !navigation::clear_segment_on(self.map, p, guard, self.active_spec(id))
                    || lanes.iter().flatten().any(|a| {
                        a.station.dist(guard) < 14.
                            || a.obstructs(guard, self.units[a.target].position)
                    })
                {
                    return None;
                }
                Some(guard)
            })
            .min_by(|a, b| p.dist(*a).total_cmp(&p.dist(*b)))
    }
}

impl World {
    pub(crate) fn covering_line(
        &self,
        id: usize,
        plan: &[Option<Lane>],
        visible: &[usize],
    ) -> bool {
        let side = id / PER_SIDE;
        let p = self.units[id].position;
        let lanes = &plan[side * PER_SIDE..(side + 1) * PER_SIDE];
        if !lanes.iter().flatten().any(|l| p.dist(l.station) < 52.) {
            return false;
        }
        if lanes.iter().flatten().any(|l| {
            l.obstructs(p, self.units[l.target].position)
                || visible
                    .iter()
                    .any(|&j| self.units[j].position.dist(l.station) < 42.)
        }) {
            return false;
        }
        !visible.iter().any(|&j| {
            let e = &self.units[j];
            let spec = self.active_spec(j);
            e.ammo > 0
                && spec.range > 0.
                && self.in_range(spec, e.position, p, e.position.dist(p))
                && self.line_of_sight(e.position, p)
        })
    }
}
