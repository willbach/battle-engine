// Scenario AI. Evaluate against immutable positions and visibility, then commit.
// A doctrine changes orders only. No statistics or combat rolls are modified.
use crate::*;

#[derive(Clone, Copy, Deserialize)]
pub(crate) enum Doctrine {
    #[serde(rename = "Shield line")]
    Shield,
    #[serde(rename = "Deep ranks")]
    Deep,
    #[serde(rename = "Successive lines")]
    Reserve,
    #[serde(rename = "Missile screen")]
    Screen,
    #[serde(rename = "Mounted wings")]
    Wings,
    #[serde(rename = "Shock charge")]
    Shock,
    #[serde(rename = "Pike blocks")]
    Pike,
    #[serde(rename = "Volley line")]
    Volley,
    #[serde(rename = "Column assault")]
    Column,
    #[serde(rename = "Dispersed advance")]
    Loose,
    #[serde(rename = "Assault waves")]
    Waves,
}

#[derive(Clone, Copy)]
struct Policy {
    // Withdrawal morale, maximum counterattack reach, flank offset, support radius.
    nerve: f32,
    reach: f32,
    width: f32,
    support: f32,
}
impl Doctrine {
    fn policy(self) -> Policy {
        use Doctrine::*;
        let (nerve, reach, width, support) = match self {
            Shield => (32., 28., 0., 42.),
            Deep => (27., 42., 0., 32.),
            Reserve => (40., 40., 0., 65.),
            Screen => (46., 32., 12., 44.),
            Wings => (37., 78., 30., 36.),
            Shock => (24., 72., 16., 30.),
            Pike => (29., 34., 0., 38.),
            Volley => (39., 35., 0., 50.),
            Column => (26., 62., 0., 35.),
            Loose => (42., 52., 20., 45.),
            Waves => (30., 56., 0., 48.),
        };
        Policy {
            nerve,
            reach,
            width,
            support,
        }
    }
}

#[derive(Clone, Copy, Default, Debug)]
pub(crate) struct Reaction {
    until: u32,
    retry: u32,
    last: Point,
    origin: Point,
    kind: usize,
    count: u32,
}
const RELIEVE: usize = 1;
const SUPPORT: usize = 2;
const FLANK: usize = 3;
const ADVANCE: usize = 4;
const RELOCATE: usize = 5;
const SQUARE_MOVE: i32 = 95;

struct Move {
    id: usize,
    kind: usize,
    destination: Point,
    facing: f32,
    priority: i32,
    run: bool,
}
impl World {
    pub fn reaction_count(&self, id: usize) -> u32 {
        self.units.get(id).map_or(0, |u| u.reaction.count)
    }
    pub fn reaction_kind(&self, id: usize) -> usize {
        self.units.get(id).map_or(0, |u| u.reaction.kind)
    }
    pub(crate) fn reacting(&self, id: usize) -> bool {
        let u = &self.units[id];
        scenario::ACTIVE
            && self.ticks < u.reaction.until
            && !u.route.is_empty()
            && !u.control.manual
            && u.control.mode == 0
            && (!u.hold || u.square())
            && if id < PER_SIDE {
                self.player_ai
            } else {
                self.ai
            }
    }
    pub(crate) fn adapt_scenario(&mut self) {
        let (rules, objective, limit) = scenario::adaptive_rules();
        let mut pending = Vec::new();
        let mut squares = Vec::new();
        for (side, rule) in rules.into_iter().enumerate() {
            let Some(rule) = rule else { continue };
            if !(if side == 0 { self.player_ai } else { self.ai }) {
                continue;
            }
            let policy = rule.policy();
            let base = side * PER_SIDE;
            let active = |i: usize| {
                let u = &self.units[i];
                u.alive > 0 && !u.routed && !u.withdrawn
            };
            let allies: Vec<_> = (base..base + PER_SIDE).filter(|&i| active(i)).collect();
            // Keep one formation on the actual scoring area, even for aggressive styles.
            let anchor = allies
                .iter()
                .copied()
                .filter(|&i| scenario::inside_objective(self.units[i].position))
                .min_by(|&a, &b| {
                    self.units[a]
                        .position
                        .dist(objective)
                        .total_cmp(&self.units[b].position.dist(objective))
                });
            let enemy = (1 - side) * PER_SIDE;
            let seen: Vec<_> = (enemy..enemy + PER_SIDE)
                .filter(|&i| active(i) && self.visible_to(i, side))
                .collect();
            let mut moves = Vec::new();
            let late = self.combat_ticks >= limit - limit / 4;
            for &id in &allies {
                let u = &self.units[id];
                if u.control.manual
                    || u.control.mode != 0
                    || u.ambush
                    || u.trap.is_some()
                    || u.searching
                    || u.crossing.is_some()
                    || u.detour.is_some()
                    || !u.waypoints.is_empty()
                    || !u.gun_fire.is_empty()
                    || self.assault.locked(id)
                    || scenario::awaiting_advance(id, self.ticks.saturating_sub(1))
                    || scenario::ford(u.position)
                    || scenario::surface(u.position) == b'b'
                {
                    continue;
                }
                if self.ticks == 1 && !u.has_bayonet() {
                    continue;
                }
                let spec = self.active_spec(id);
                if spec.category == Category::Siege {
                    continue;
                }
                let pos = u.position;
                let mounted = spec.category == Category::Cavalry;
                let ranged = spec.range > 0. && u.ammo > 0;
                // A manual square persists. AI squares disperse after the
                // mounted threat has been out of sight for six seconds.
                if u.has_bayonet() {
                    let advancing = side == 1 && !scenario::inside_objective(pos);
                    let threat = u.alive >= 12
                        && seen.iter().any(|&j| {
                            let v = &self.units[j];
                            let d = pos.dist(v.position);
                            if self.specs[v.kind].category != Category::Cavalry
                                || d > self.sight()
                                || d > 100.
                            {
                                return false;
                            }
                            // A defending horse on the ridge must not pin the entire
                            // assault. Only stop for close riders or an intercept.
                            if advancing {
                                return d < 23.
                                    || v.route.front().is_some_and(|p| {
                                        let delta = pos.sub(v.position);
                                        let axis = p.sub(v.position).norm();
                                        let along = axis.dot(delta);
                                        along > 0. && delta.sub(axis.mul(along)).length() < 14.
                                    });
                            }
                            d < 42. || (!v.route.is_empty() && v.goal.dist(pos) < d)
                        });
                    // A square outside the capture area cannot contest it. Close
                    // a short, clear gap first unless a rider can intercept us.
                    if threat
                        && !u.square()
                        && !scenario::inside_objective(pos)
                        && u.morale >= 38.
                        && u.fatigue < 60.
                    {
                        let entry = scenario::defensive_entry(pos, objective);
                        let gap = pos.dist(entry);
                        if gap <= 10.
                            && entry.x.abs() <= 140.
                            && entry.z.abs() <= 140.
                            && !seen.iter().any(|&j| {
                                let v = &self.units[j];
                                let mounted = self.specs[v.kind].category == Category::Cavalry;
                                v.position.dist(pos) < if mounted { 18. } else { 10. }
                                    || v.position.dist(entry) < if mounted { 13. } else { 6. }
                            })
                            && navigation::clear_segment_on(self.map, pos, entry, spec)
                        {
                            if !self.reacting(id) {
                                moves.push(Move {
                                    id,
                                    kind: ADVANCE,
                                    destination: entry,
                                    run: false,
                                    facing: u.angle,
                                    priority: SQUARE_MOVE,
                                });
                            }
                            continue;
                        }
                    }
                    if threat
                        && u.morale >= 38.
                        && u.fatigue < 85.
                        && (!u.square() || u.square_until > 0)
                    {
                        squares.push((id, true));
                        continue;
                    }
                    if u.square() {
                        if u.square_until > 0 && self.ticks >= u.square_until {
                            squares.push((id, false));
                        }
                        continue;
                    }
                }
                if self.ticks == 1 || u.reaction.retry > self.ticks {
                    continue;
                }
                let nearest = seen
                    .iter()
                    .map(|&j| (j, pos.dist(self.units[j].position)))
                    .filter(|&(_, d)| d <= self.sight())
                    .min_by(|a, b| a.1.total_cmp(&b.1));
                let (target, d) = nearest.map_or((objective, f32::INFINITY), |(j, d)| {
                    (self.units[j].position, d)
                });
                // Do not turn units in melee, break a prepared defense or abandon a wall.
                if d < 10. || scenario::forts().is_some_and(|f| f.defending(pos, target)) {
                    continue;
                }
                let toward = target.sub(pos).norm();
                let right = Point {
                    x: toward.z,
                    z: -toward.x,
                };
                // Prefer the outside shoulder, including on approaches from the east or west.
                let sign = if pos.sub(objective).dot(right) < 0. {
                    -1.
                } else {
                    1.
                };
                let stressed = u.morale < policy.nerve
                    || u.fatigue > 82.
                    || (u.alive * 2 < u.initial_size && u.morale < 55.);
                let danger = nearest.is_some() && d < 42. && toward.dot(front(u.angle)) < 0.25;
                let threatened = allies
                    .iter()
                    .filter_map(|&j| {
                        if j == id {
                            return None;
                        }
                        let a = &self.units[j];
                        let gap = a.position.dist(pos);
                        if gap > policy.support || gap < 12. || a.position.dist(target) > 32. {
                            return None;
                        }
                        let flank = target.sub(a.position).norm().dot(front(a.angle)) < 0.3;
                        (flank || a.morale < 42. || a.alive * 3 < a.initial_size * 2)
                            .then_some((a.position, gap))
                    })
                    .min_by(|a, b| a.1.total_cmp(&b.1));
                let idle = u.route.is_empty();
                let guarding = side == 0
                    && pos.dist(objective) < 28.
                    && !matches!(
                        rule,
                        Doctrine::Shock | Doctrine::Column | Doctrine::Wings | Doctrine::Deep
                    );
                // Do not run uphill into an enemy that already holds the crest.
                // Make them descend to contest a defended objective.
                let holding_slope = side == 0
                    && scenario::inside_objective(pos)
                    && nearest.is_some()
                    && scenario::height(target) > scenario::height(pos) + 1.5
                    && !scenario::inside_objective(target);
                let (kind, aim, priority) = if stressed
                    && d < 38.
                    && !guarding
                    && u.reaction.kind != RELIEVE
                {
                    (RELIEVE, pos.sub(toward.mul(14.)), 100)
                } else if stressed && !late {
                    continue;
                } else if side == 0 && self.control[1] > 0. && !scenario::inside_objective(pos) {
                    (SUPPORT, scenario::objective_entry(pos, objective), 85)
                } else if holding_slope && !ranged && !danger {
                    continue;
                } else if danger && !ranged {
                    (SUPPORT, pos.add(toward.mul((d - 7.).min(12.))), 90)
                } else if let Some((a, _)) =
                    threatened.filter(|_| nearest.is_some() && d > 20. && !guarding && !ranged)
                {
                    (SUPPORT, a.add(target.sub(a).norm().mul(7.)), 80)
                } else if side == 1 && late && !scenario::inside_objective(pos) && idle {
                    (ADVANCE, scenario::objective_entry(pos, objective), 72)
                } else if ranged
                    && (u.blocked_fire
                        || (matches!(rule, Doctrine::Screen | Doctrine::Loose) && d < 21.))
                    && idle
                    && nearest.is_some()
                {
                    (
                        RELOCATE,
                        pos.add(right.mul(sign * 12.)).sub(toward.mul(8.)),
                        65,
                    )
                } else if ranged && d <= self.ranged_reach(spec, pos, target) && u.ammo > 0 {
                    continue;
                } else if mounted
                    && policy.width > 0.
                    && d > 26.
                    && d < policy.reach
                    && u.reaction.kind != FLANK
                    && !guarding
                {
                    (FLANK, target.add(right.mul(sign * policy.width)), 55)
                } else if idle
                    && ranged
                    && d > self.ranged_reach(spec, pos, target)
                    && d.is_finite()
                    && matches!(rule, Doctrine::Screen | Doctrine::Loose | Doctrine::Volley)
                    && !guarding
                {
                    (
                        ADVANCE,
                        pos.add(toward.mul(d - self.ranged_reach(spec, pos, target) * 0.85)),
                        50,
                    )
                } else if idle && !ranged && d >= 10. && d < policy.reach && (!guarding || d < 25.)
                {
                    (ADVANCE, pos.add(toward.mul(d - 5.)), 45)
                } else if idle && side == 1 && !scenario::inside_objective(pos) && self.ticks > 180
                {
                    (ADVANCE, scenario::objective_entry(pos, objective), 30)
                } else {
                    continue;
                };
                let aim = pos.add(aim.sub(pos).norm().mul(aim.dist(pos).min(32.)));
                let mut best = None;
                for offset in [0., 8., -8.] {
                    let mut p = aim.add(right.mul(offset));
                    // A screen covering the objective can slide along the line
                    // instead of backing out of the capture zone.
                    if kind == RELOCATE && anchor == Some(id) && !scenario::inside_objective(p) {
                        p = pos.add(right.mul(-sign * 12. + offset));
                    }
                    if (anchor == Some(id) && kind != RELIEVE && !scenario::inside_objective(p))
                        || p.x.abs() > 140.
                        || p.z.abs() > 140.
                        || p.dist(pos) < 5.
                        || (u.reaction.count > 0
                            && self.ticks < u.reaction.retry + 180
                            && p.dist(u.reaction.origin) < 8.)
                        || (u.reaction.kind == kind
                            && self.ticks < u.reaction.retry + 180
                            && p.dist(u.reaction.last) < 6.)
                        || !navigation::clear_segment_on(self.map, pos, p, spec)
                    {
                        continue;
                    }
                    let score = scenario::speed(p, mounted) * 6.
                        + (scenario::height(p) - scenario::height(pos)).clamp(-5., 5.)
                        - offset.abs() * 0.32
                        - allies
                            .iter()
                            .filter(|&&j| j != id && self.units[j].position.dist(p) < 9.)
                            .count() as f32
                            * 6.;
                    if best.is_none_or(|(v, _)| score > v) {
                        best = Some((score, p));
                    }
                }
                if let Some((_, destination)) = best {
                    let run = u.fatigue < 60.
                        && (kind == FLANK
                            || kind == SUPPORT
                            || (kind == ADVANCE
                                && !ranged
                                && (mounted
                                    || matches!(rule, Doctrine::Shock | Doctrine::Column))));
                    moves.push(Move {
                        run,
                        id,
                        kind,
                        destination,
                        facing: facing_to(
                            if destination.dist(target) < 1. {
                                pos
                            } else {
                                destination
                            },
                            target,
                        ),
                        priority,
                    });
                }
            }
            // Rotate equal-priority orders; budget pathfinding separately per side.
            // Rotate the eligible list, never the unused capacity slots.
            if !moves.is_empty() {
                let turn = (self.ticks as usize / 180) % moves.len();
                moves.rotate_left(turn);
                moves.sort_by_key(|m| -m.priority);
            }
            let mut chosen: Vec<Point> = Vec::new();
            for m in moves {
                if chosen.iter().any(|p| p.dist(m.destination) < 9.) {
                    continue;
                }
                chosen.push(m.destination);
                pending.push(m);
                if chosen.len() >= 4 {
                    break;
                }
            }
        }
        for (id, form) in squares {
            if form {
                if !self.units[id].square() {
                    self.hold(id);
                    self.set_density(id, 2);
                }
                self.units[id].square_until = self.ticks + 180;
            } else {
                self.set_density(id, 1);
                self.units[id].hold = false;
                self.units[id].square_until = 0;
            }
        }
        for m in pending {
            let marching_square = m.priority == SQUARE_MOVE;
            if marching_square {
                self.hold(m.id);
                self.set_density(m.id, 2);
                self.units[m.id].square_until = self.ticks + 180;
            }
            self.set_running(m.id, m.run);
            let u = &mut self.units[m.id];
            // The entire short segment was checked for slope, barriers and terrain.
            u.hold = marching_square;
            u.repositioning = false;
            u.control.progress = f32::INFINITY;
            u.control.retries = 0;
            u.control.reason = 0;
            u.goal = m.destination;
            u.route.clear();
            u.route.push_back(m.destination);
            u.target = None;
            u.facing = m.facing;
            u.runup = 0.;
            u.reaction = Reaction {
                until: self.ticks + if marching_square { 180 } else { 75 },
                retry: self.ticks + 180,
                last: m.destination,
                origin: u.position,
                kind: m.kind,
                count: u.reaction.count + 1,
            };
        }
    }
}
