use crate::*;

// Use the grade between the two combatants. A longer weapon must not
// receive a larger bonus on the same slope. Ignore slopes up to 2 degrees.
fn melee_footing(drop: f32, distance: f32) -> f32 {
    if distance <= 0.001 {
        return 1.;
    }
    const LEVEL: f32 = 0.03492077; // tan(2 degrees)
    const FULL: f32 = 0.36397022; // tan(20 degrees)
    let weight = ((drop.abs() / distance - LEVEL) / (FULL - LEVEL)).clamp(0., 1.);
    1. + weight * if drop > 0. { 0.03 } else { -0.02 }
}

// Distance uses horizontal yards traveled, including wind drift.
fn ranged_penetration(spec: Spec, base: f32, distance: f32) -> f32 {
    let floor: f32 = match spec.weapon {
        Weapon::Bow => 0.05,
        Weapon::Crossbow => 0.10,
        _ => return base,
    };
    let falloff = ((distance - 40.) / (spec.range - 40.).max(1.)).clamp(0., 1.);
    base + (floor.min(base) - base) * falloff
}
// Reduce only the extra protection above 42%. Even a tired defender in
// better armor must never take more damage because of a threshold.
fn clinch_factor(normal: f32, distance: f32, facing: f32, strain: f32) -> f32 {
    let opening = if facing < -0.3 {
        0.58
    } else if facing < 0.45 {
        0.49
    } else {
        0.38
    };
    let close = ((2.45 - distance) / 0.55).clamp(0., 1.);
    normal + (0.58 - normal).max(0.) * opening * close * (1. + strain * 0.5)
}
impl World {
    pub(crate) fn firing_level(&self, p: Point) -> f32 {
        self.elevation(p)
            + if self.assault.active() {
                scenario::forts().map_or(0., |f| f.deck(p))
            } else {
                0.
            }
    }
    // At nominal range R, time is R/v. Keep that launch arc and solve
    // g*t*(t - R/v)/2 = drop for its later intersection with lower ground.
    // The usual muzzle and aim offsets are already in the level-ground range.
    pub(crate) fn ranged_reach(&self, s: Spec, from: Point, to: Point) -> f32 {
        if s.gravity <= 0. || s.range <= 0. || s.flight_speed <= 0. {
            return s.range;
        }
        let drop = self.firing_level(from) - self.firing_level(to);
        if drop <= 0. {
            return s.range;
        }
        let disc = s.range * s.range + 8. * s.flight_speed * s.flight_speed * drop / s.gravity;
        ((s.range + disc.sqrt()) * 0.5).min(s.range * 1.2)
    }
    pub(crate) fn in_range(&self, s: Spec, from: Point, to: Point, d: f32) -> bool {
        d <= self.sight()
            && (d <= s.range || (d <= s.range * 1.2 && d <= self.ranged_reach(s, from, to)))
    }
    pub(crate) fn orders(&mut self) {
        if self.ticks % 15 != 1 {
            return;
        }
        for id in Self::ordered(FORMATIONS, self.grid.first ^ (self.ticks as usize & 1)) {
            if self.units[id].alive == 0 || self.units[id].routed || self.units[id].withdrawn {
                continue;
            }
            // Staging and waiting formations must not acquire an automatic target.
            if self.units[id].ambush && self.units[id].target.is_none() {
                continue;
            }
            if self.reacting(id) {
                continue;
            }
            // Tactical movement has priority over automatic attack movement.
            if (self.automated(id) || self.units[id].control.mode == 3)
                && self.units[id].repositioning
                && !self.units[id].route.is_empty()
            {
                continue;
            }
            let nearest = (0..FORMATIONS)
                .filter(|&j| {
                    j / PER_SIDE != id / PER_SIDE
                        && self.units[j].alive > 0
                        && !self.units[j].routed
                        && self.visible_to(j, id / PER_SIDE)
                        && self.units[j].position.dist(self.units[id].position) <= self.sight()
                })
                .min_by(|&a, &b| {
                    self.units[a]
                        .position
                        .dist(self.units[id].position)
                        .total_cmp(&self.units[b].position.dist(self.units[id].position))
                });
            let spec = self.active_spec(id);
            // Use the existing visibility search. Keep reserves walking until the final approach.
            let u = &self.units[id];
            if u.control.assault_range > 0. && !u.control.manual && !u.hold && !u.route.is_empty() {
                let close = nearest.is_some_and(|j| {
                    u.position.dist(self.units[j].position) <= u.control.assault_range
                });
                self.set_running(id, close && u.fatigue < 65.);
            }
            let invalid = self.units[id].target.is_some_and(|t| {
                self.units[t].alive == 0
                    || self.units[t].routed
                    || !self.visible_to(t, id / PER_SIDE)
            });
            if invalid {
                self.units[id].target = None;
                self.units[id].route.clear();
            }
            if self.units[id].target.is_none() {
                if let Some(t) = nearest {
                    let d = self.units[id].position.dist(self.units[t].position);
                    if (self.automated(id) && self.units[id].role == 0)
                        || (self.units[id].fire
                            && spec.range > 0.
                            && d < self.ranged_reach(
                                spec,
                                self.units[id].position,
                                self.units[t].position,
                            ) + 8.)
                        || (d < 25. && !self.units[id].ambush)
                    {
                        self.units[id].target = Some(t);
                        // Acquiring a target must not release a stationary square.
                        if self.automated(id) && !self.units[id].square() {
                            self.units[id].hold = spec.range > 0.
                                && self.units[id].route.is_empty()
                                && scenario::forts().is_some_and(|f| {
                                    f.defending(self.units[id].position, self.units[t].position)
                                });
                        }
                    }
                }
            }
            let Some(t) = self.units[id].target else {
                continue;
            };
            let target = self.units[t].position;
            let position = self.units[id].position;
            let d = position.dist(target);
            let own_depth = (self.units[id].alive.div_ceil(self.units[id].columns) - 1) as f32
                * spacing(&self.units[id], spec)
                * 0.5;
            let enemy = &self.units[t];
            let enemy_depth = (enemy.alive.div_ceil(enemy.columns) - 1) as f32
                * spacing(
                    enemy,
                    equipped(self.specs[enemy.kind], enemy.control.shield_size),
                )
                * 0.5;
            // Do not order a melee advance while the last volley is still firing.
            let has_fire = self.units[id].ammo > 0 || !self.units[id].gun_fire.is_empty();
            let range = self.ranged_reach(spec, position, target).min(self.sight());
            let blocked_lane = self.automated(id)
                && spec.range > 0.
                && has_fire
                && d <= range
                && d >= spec.min_range
                && !self.clear_shot(id, position, target, spec);
            let desired = if spec.range > 0. && has_fire && d >= spec.min_range {
                if self.automated(id) {
                    // Fire from a usable position instead of crossing enemy fire to close range.
                    if d <= range && !blocked_lane {
                        d
                    } else {
                        range * 0.95
                    }
                } else if range > spec.range && d <= range {
                    // Preserve a downhill firing position on manual orders.
                    d
                } else {
                    range * 0.78
                }
            } else if self.units[id].density == 2 {
                own_depth
                    + enemy_depth
                    + spec.reach.min(enemy.contact(self.specs[enemy.kind]).reach) * 0.65
            } else {
                (own_depth + enemy_depth + 1.2).clamp(1.5, 13.)
            };
            let tolerance = if self.units[id].density == 2 { 0.2 } else { 2. };
            if self.units[id].repositioning && !self.units[id].route.is_empty() {
                continue;
            }
            self.units[id].repositioning = false;
            if spec.range > 0.
                && self.units[id].ammo > 0
                && (blocked_lane
                    || (self.units[id].blocked_fire && !self.automated(id))
                    || (self.automated(id)
                        && self.units[id].route.is_empty()
                        && d > range
                        && self.units[id].goal.dist(position) > 4.))
                && !self.units[id].hold
            {
                let mut goal = None;
                // Probe lateral firing lanes relative to the enemy. Start
                // on the less crowded flank, instead of always moving east.
                let forward = target.sub(position).norm();
                let mut right = Point {
                    x: -forward.z,
                    z: forward.x,
                };
                let side = id / PER_SIDE;
                let crowd: f32 = self.units[side * PER_SIDE..(side + 1) * PER_SIDE]
                    .iter()
                    .filter(|a| a.alive > 0 && !a.withdrawn && !a.routed)
                    .map(|a| a.position.sub(position))
                    .filter(|v| v.length() < 48.)
                    .map(|v| v.dot(right))
                    .sum();
                if crowd > 0. {
                    right = right.mul(-1.);
                }
                let directions = [
                    right,
                    right.mul(-1.),
                    forward.add(right).norm(),
                    forward.sub(right).norm(),
                    forward,
                    right.sub(forward).norm(),
                    forward.add(right).norm().mul(-1.),
                    forward.mul(-1.),
                ];
                let assess = self.terrain_fire_ai(id);
                let radii: &[f32] = if assess {
                    &[10., 18., 24., 48., 72., 96.]
                } else {
                    &[24., 48., 72., 96.]
                };
                let mut best = f32::INFINITY;
                'search: for &radius in radii {
                    // Only compare nearby alternatives once a good route exists.
                    if best + 14. < radius {
                        break;
                    }
                    for direction in directions {
                        let p = position.add(direction.mul(radius));
                        if p.x.abs() > 140.
                            || p.z.abs() > 140.
                            || navigation::blocked_on(self.map, p)
                            || !self.in_range(spec, p, target, p.dist(target))
                            || p.dist(target) < spec.min_range + 5.
                        {
                            continue;
                        }
                        // Avoid sending several allied batteries to the same gap.
                        if self.automated(id)
                            && self.units.iter().enumerate().any(|(j, ally)| {
                                id != j
                                    && id / PER_SIDE == j / PER_SIDE
                                    && ally.alive > 0
                                    && !ally.withdrawn
                                    && !ally.routed
                                    && (ally.position.dist(p) < 14.
                                        || (!ally.route.is_empty() && ally.goal.dist(p) < 14.))
                            })
                        {
                            continue;
                        }
                        if self.clear_shot(id, p, target, spec) {
                            let cost = if assess {
                                self.firing_position_cost(id, p, radius)
                            } else {
                                radius
                            };
                            if cost >= best {
                                continue;
                            }
                            let route = navigation::route_on(self.map, position, p, spec);
                            if route.is_empty() {
                                continue;
                            }
                            let mut prev = position;
                            let mut total = cost - radius;
                            for &next in &route {
                                total += prev.dist(next);
                                prev = next;
                            }
                            if total < best {
                                best = total;
                                goal = Some((p, route));
                                if !assess {
                                    break 'search;
                                }
                            }
                        }
                    }
                }
                if let Some((p, route)) = goal {
                    let u = &mut self.units[id];
                    u.goal = p;
                    u.route = route;
                    u.repositioning = true;
                    continue;
                }
            }
            let angle = facing_to(position, target);
            let u = &mut self.units[id];
            // Hold preserves the ordered front. Shooters still track their targets.
            if !u.square() && (!u.hold || spec.range > 0.) {
                u.facing = angle;
            }
            if u.running
                && (spec.category == Category::Cavalry || !scenario::ford(u.position))
                && !u.hold
                && u.crossing.is_none()
                && spec.range == 0.
                && spec.charge > 0.
                && u.runup > 8.
                && (spec.category != Category::Cavalry || terrain::trees(self.map, position) < 1.)
                && d - own_depth - enemy_depth < spec.speed * 2. + spec.reach
                && front(u.angle).dot(target.sub(position).norm()) > 0.65
                && u.charge <= 0.
            {
                u.charge = 2.5;
                u.charge_epoch += 1;
                u.runup = 0.;
            }
            if d > desired + tolerance && !u.hold {
                let goal = target.sub(target.sub(position).norm().mul(desired));
                if u.route.is_empty() || u.goal.dist(goal) > 6. {
                    u.goal = goal;
                    u.route = navigation::route_on(self.map, position, goal, spec);
                }
            } else if d <= desired + tolerance {
                u.route.clear();
            }
        }
    }
    pub(crate) fn melee(&mut self) {
        self.damage.fill(0.);
        self.damage_source.fill(None);
        self.corrections.fill(Point::default());
        let mut checks: Vec<(usize, f32)> = Vec::new();
        let mut disruption = [0f32; FORMATIONS];
        for i in Self::ordered(SOLDIERS, self.grid.first ^ (self.ticks as usize & 1)) {
            let attacker = self.soldiers[i];
            if !attacker.active() || self.units[attacker.unit].routed {
                continue;
            }
            let mut nearest = None;
            let unit = &self.units[attacker.unit];
            let attack_spec = unit.contact(self.specs[unit.kind]);
            // Mounted positions are at the rider. The horse reaches a set
            // bayonet before its rider reaches the infantry.
            let points = unit.square() && contact::braced(unit, attack_spec);
            let mut best = attack_spec.reach + if points { 1.15 } else { 0. };
            let mut cover = (false, 1.);
            let mut fallback_cover = cover;
            let forts = scenario::forts();
            // Do not discard a valid frontal thrust just because an enemy
            // beside the file is inside the minimum reach.
            let mut fallback = None;
            let mut inside = attack_spec.min_reach;
            self.grid
                .near_enemy(attacker.p, best, attacker.unit / PER_SIDE, |j| {
                    let b = self.soldiers[j];
                    if b.active() && b.unit / PER_SIDE != attacker.unit / PER_SIDE {
                        if self.assault.active()
                            && ((self.assault.lift(i) - self.assault.lift(j)).abs() > 1.1
                                || self.assault.climbing(i))
                        {
                            return;
                        }
                        let d = attacker.p.dist(b.p);
                        if points
                            && d >= attack_spec.reach
                            && self.specs[self.units[b.unit].kind].category != Category::Cavalry
                        {
                            return;
                        }
                        let barrier = if self.assault.lift(i) > 0. && self.assault.lift(j) > 0. {
                            (true, 1.)
                        } else if let Some(f) = forts {
                            let long = matches!(attack_spec.weapon, Weapon::Spear | Weapon::Pike)
                                && attack_spec.category == Category::Infantry
                                && d >= attack_spec.min_reach;
                            let Some(effect) = f.thrust(attacker.p, b.p, long) else {
                                return;
                            };
                            effect
                        } else {
                            (false, 1.)
                        };
                        if attack_spec.weapon == Weapon::Pike && d < attack_spec.min_reach {
                            if d < inside {
                                inside = d;
                                fallback_cover = barrier;
                                fallback = Some(j)
                            }
                        } else if d < best && self.pike_attack(i, b.p) {
                            best = d;
                            cover = barrier;
                            nearest = Some(j)
                        }
                    }
                });
            if nearest.is_none() {
                nearest = fallback;
                cover = fallback_cover;
                best = inside
            }
            let Some(j) = nearest else { continue };
            let defender = self.soldiers[j];
            self.units[attacker.unit].state = 2;
            self.units[defender.unit].state = if self.units[defender.unit].routed {
                6
            } else {
                2
            };
            if attacker.cooldown > 0.
                || (attacker.checked > 0.
                    && self.specs[self.units[attacker.unit].kind].category == Category::Cavalry)
            {
                continue;
            }
            let a = &self.units[attacker.unit];
            let b = &self.units[defender.unit];
            let sa = a.dressed(a.contact(self.specs[a.kind]));
            let sb = b.dressed(b.contact(self.specs[b.kind]));
            let style = a.impact(sa.weapon, true);
            let legacy =
                (1. - sb.armor * 0.018 * (1. - sa.melee_penetration.clamp(0., 0.8))).clamp(0.4, 1.);
            let damage_factor = b
                .protection
                .armor_factor(style, sa.melee_penetration, legacy);
            // Emplacements trigger on contact. One mine per deployed slot.
            if a.fixed() {
                self.soldiers[i].cooldown = if a.mine() {
                    f32::INFINITY
                } else {
                    sa.melee_seconds
                };
                self.damage[j] += sa.damage * damage_factor;
                self.damage_source[j] = Some(attacker.unit);
                checks.push((j, 0.65));
                continue;
            }
            let direction = attacker.p.sub(defender.p).norm();
            let facing = if b.square() && contact::braced(b, sb) {
                1.
            } else {
                front(b.angle).dot(direction)
            };
            let rear = facing < -0.3;
            let flank = facing < 0.45;
            let b_square = b.square();
            let braced = contact::braced(b, sb) && facing > 0.55;
            let guard = defender.guard(b);
            let set_point = contact::braced(a, sa)
                && best >= sa.min_reach
                && (a.square() || front(a.angle).dot(direction.mul(-1.)) > 0.65);
            let square_stop = set_point && a.square() && sb.category == Category::Cavalry;
            let counter =
                square_stop || (set_point && sb.category == Category::Cavalry && b.charge > 0.);
            let sidearm = sa.weapon == Weapon::Pike && best < sa.min_reach;
            // In a clinch, fighters can aim at joints and openings. They
            // cannot use this technique at the full reach of a polearm.
            let damage_factor = if b.protection.custom() {
                clinch_factor(damage_factor, best, facing, defender.strain)
            } else {
                damage_factor
            };
            // Use each rider's position. A formation can straddle the tree line.
            let trees = if sa.category == Category::Cavalry {
                terrain::trees(self.map, attacker.p)
            } else {
                0.
            };
            let defender_trees = if sb.category == Category::Cavalry {
                terrain::trees(self.map, defender.p)
            } else {
                0.
            };
            let charge = if !cover.0 && a.charge > 0. && attacker.charge_epoch != a.charge_epoch {
                sa.charge.min(60.)
                    * (1. - trees)
                    * self.weather.charge(self.weather_rules)
                    * (if sa.category == Category::Cavalry && braced {
                        0.08
                    } else {
                        1.
                    })
            } else {
                0.
            };
            let bonus = if sidearm {
                Bonus::default()
            } else {
                matchup(sa, sb)
            };
            let defense = sb.defense
                * (1. - 0.3 * defender_trees)
                * guard
                * (if rear {
                    0.25
                } else if flank {
                    0.6
                } else {
                    1.
                });
            let forest_penalty = 0.18 * trees;
            // Apply the relative adjustment once, before the existing hit limits and cover.
            let footing = melee_footing(
                self.elevation(attacker.p) - self.elevation(defender.p),
                best,
            );
            let chance = ((0.45 + if counter { 0.15 } else { 0. } - forest_penalty
                + (sa.attack * (if sidearm { 0.55 } else { 1. }) + bonus.attack + charge
                    - defense)
                    * 0.01
                - a.fatigue * 0.002
                - self.weather_rules.rain_melee[self.weather.rain]
                - self.weather_rules.snow_melee[self.weather.snow])
                * footing)
                .clamp(0.12, 0.9)
                * cover.1;
            let damage = (sa.damage * (if sidearm { 0.45 } else { 1. })
                + charge * 0.7
                + bonus.damage
                + if counter { 14. + 0.25 * sb.charge } else { 0. })
                * (1. - 0.25 * trees)
                * (if rear { 1.35 } else { 1. })
                * damage_factor;
            let block = if b.protection.shield() {
                self.shield_stop(j, direction, style, sa.melee_penetration, sa.shield_break)
            } else {
                self.shield_block(j, direction, sa.shield_break)
            } * guard;
            let check =
                square_stop || (set_point && sa.weapon == Weapon::Pike && best > sb.reach.min(2.1));
            let impact = if check {
                0.72
            } else if charge > 0. && !braced {
                (sa.mass / sb.mass * 0.22).min(0.8)
            } else {
                0.
            };
            let fatigue = a.fatigue;
            let charge_epoch = a.charge_epoch;
            // Resolve contact before either side reveals the other.
            self.trigger_ambush(attacker.unit, defender.unit, true);
            self.trigger_ambush(defender.unit, attacker.unit, true);
            self.reveal_unit(attacker.unit);
            self.reveal_unit(defender.unit);
            self.soldiers[i].cooldown = sa.melee_seconds * (1. + fatigue * 0.005);
            self.soldiers[i].action = 0.4;
            self.soldiers[i].charge_epoch = charge_epoch;
            let u = &mut self.units[attacker.unit];
            u.fatigue = (u.fatigue
                + 0.8
                    * self.weather.drain(self.weather_rules)
                    * Footing::at(self.map, attacker.p, self.weather.rain).wet_cost(sa.load)
                    * 100.
                    / (sa.stamina * u.alive.max(1) as f32))
                .min(100.);
            u.state = 2;
            self.units[defender.unit].state = if self.units[defender.unit].routed {
                6
            } else {
                2
            };
            let hit = self.random() < chance;
            let blocked = hit && self.random() < block;
            // Simultaneous blows see the same guard. Pressure affects the next exchange.
            if hit {
                let pressure = if blocked { 0.33 } else { 0.22 };
                self.soldiers[j].pending_strain +=
                    pressure + charge * 0.004 + sa.shield_break * 0.32;
            }
            if blocked {
                self.soldiers[j].action = -0.3;
            }
            if hit && !blocked {
                if check {
                    checks.push((
                        j,
                        if sb.category == Category::Cavalry {
                            1.15
                        } else {
                            0.75
                        },
                    ));
                }
                if impact > 0. {
                    self.corrections[j] = self.corrections[j].add(direction.mul(-impact));
                    disruption[defender.unit] += impact * 0.04;
                }
                self.damage[j] += damage;
                self.damage_source[j] = Some(attacker.unit);
                // Riders checked by a wall of points take the shock of the
                // repulse. A stopped charge cannot also shock the square.
                if square_stop
                    || (charge > 0. && !(sa.category == Category::Cavalry && braced && b_square))
                {
                    self.units[defender.unit].shock = (self.units[defender.unit].shock
                        + if square_stop { 0.6 } else { 1.5 })
                    .min(55.);
                }
            }
        }
        // A simultaneous strike cannot cancel an opponent's attack this tick.
        for (j, duration) in checks {
            self.soldiers[j].checked = self.soldiers[j].checked.max(duration);
        }
        for (u, delta) in self.units.iter_mut().zip(disruption) {
            u.disruption = (u.disruption + delta).min(1.);
        }
        let mut pushed = false;
        for i in 0..SOLDIERS {
            let s = &mut self.soldiers[i];
            if s.pending_strain > 0. {
                s.strain = (s.strain + s.pending_strain).min(1.);
                s.pending_strain = 0.;
            }
            let push = self.corrections[i];
            if push.length() > 0. && !self.assault.locked(self.soldiers[i].unit) {
                pushed = true;
                let soldier = &mut self.soldiers[i];
                let original = soldier.p;
                soldier.p = soldier.p.add(push.norm().mul(push.length().min(0.8)));
                soldier.p.x = soldier.p.x.clamp(-158., 158.);
                soldier.p.z = soldier.p.z.clamp(-158., 158.);
                if self.specs[self.units[soldier.unit].kind].category == Category::Cavalry {
                    soldier.p = terrain::constrain_on(self.map, soldier.p, soldier.radius);
                }
                for &(x, z, r) in obstacles(self.map) {
                    let center = Point { x, z };
                    let delta = soldier.p.sub(center);
                    if delta.length() < r + soldier.radius {
                        soldier.p = center.add(delta.norm().mul(r + soldier.radius));
                    }
                }
                let mounted =
                    self.specs[self.units[soldier.unit].kind].category == Category::Cavalry;
                let u = &self.units[soldier.unit];
                if !Travel::from(u.dressed(self.specs[u.kind]))
                    .allows(self.map, original, soldier.p)
                    || scenario::forts().is_some_and(|f| {
                        f.occupied(soldier.p, mounted) || f.stops(original, soldier.p, mounted)
                    })
                {
                    soldier.p = original
                }
            }
        }
        if pushed || !scenario::ACTIVE {
            self.grid.rebuild(&self.soldiers);
        }
    }
    /// Check the sampled launch trajectory against terrain, rocks, and friendly formations.
    pub(crate) fn clear_shot(&self, source: usize, from: Point, to: Point, spec: Spec) -> bool {
        let start = self.firing_level(from) + 1.8;
        let end = self.firing_level(to) + 0.9;
        let time = (from.dist(to) / spec.flight_speed).max(0.12);
        let vy = (end - start) / time + 0.5 * spec.gravity * time;
        if scenario::forts()
            .is_some_and(|f| f.fire_blocked(from, to, 0.5 * spec.gravity * time * time, false))
        {
            return false;
        }
        for i in 1..24 {
            let t = i as f32 / 24.;
            let p = from.add(to.sub(from).mul(t));
            let y = start + vy * (time * t) - 0.5 * spec.gravity * (time * t).powi(2);
            if y < self.elevation(p) + 0.1 {
                return false;
            }
            for &(x, z, r) in obstacles(self.map) {
                if p.dist(Point { x, z }) < r && y < self.elevation(Point { x, z }) + r * 0.68 {
                    return false;
                }
            }
            if matches!(
                spec.weapon,
                Weapon::Matchlock | Weapon::Cannon | Weapon::Crossbow
            ) {
                let mut blocked = false;
                self.grid.near_impact(p, 2., |j| {
                    let s = self.soldiers[j];
                    if s.unit != source
                        && s.unit / PER_SIDE == source / PER_SIDE
                        && s.active()
                        && s.p.dist(p) < 1.7
                        && y >= self.elevation(s.p) + self.assault.lift(j)
                        && y < self.elevation(s.p) + self.assault.lift(j) + 2.2
                    {
                        blocked = true;
                    }
                });
                if blocked {
                    return false;
                }
            }
        }
        true
    }
    // Select at most one visible enemy per outward face. A direct order
    // has priority. Only fire-at-will can add secondary targets.
    fn square_targets(&self, id: usize, spec: Spec) -> [Option<usize>; 4] {
        let u = &self.units[id];
        let mut faces = [None; 4];
        let mut best = [f32::INFINITY; 4];
        let enemy = (1 - id / PER_SIDE) * PER_SIDE;
        for j in enemy..enemy + PER_SIDE {
            let v = &self.units[j];
            let ordered = u.target == Some(j);
            if (!ordered && !u.fire)
                || v.alive == 0
                || v.routed
                || v.withdrawn
                || !self.visible_to(j, id / PER_SIDE)
            {
                continue;
            }
            let delta = v.position.sub(u.position);
            let d = delta.length();
            let face = u.sector(delta);
            if (!ordered && d >= best[face])
                || d < spec.min_range
                || !self.in_range(spec, u.position, v.position, d)
            {
                continue;
            }
            best[face] = if ordered { 0. } else { d };
            faces[face] = Some(j);
        }
        faces
    }

    fn free_to_fire(&self, source: usize, target: Point, spec: Spec) -> bool {
        let soldier = self.soldiers[source];
        let u = &self.units[soldier.unit];
        let p = soldier.p;
        let delta = target.sub(p);
        if soldier.cooldown > 0.
            || delta.length() < spec.min_range
            || u.sector(delta) != u.face(source)
            || p.sub(u.position).dot(delta) <= 0.
        {
            return false;
        }
        let mut engaged = false;
        // The outer rank must keep its points set as horses enter reach.
        let reach = if u.perimeter(source) {
            (u.contact(spec).reach + 1.15).max(3.)
        } else {
            3.
        };
        self.grid
            .near_enemy(p, reach, soldier.unit / PER_SIDE, |j| {
                let other = self.soldiers[j];
                if other.active()
                    && other.p.dist(p) < reach
                    && (self.assault.lift(j) - self.assault.lift(source)).abs() < 1.2
                    && !scenario::forts().is_some_and(|f| f.blocked(p, other.p))
                {
                    engaged = true;
                }
            });
        !engaged
    }

    pub(crate) fn shoot(&mut self) {
        let mut ports = std::collections::BTreeSet::new();
        for id in Self::ordered(FORMATIONS, self.grid.first ^ (self.ticks as usize & 1)) {
            let u = &mut self.units[id];
            if u.reload == 0. && u.shots > 0 {
                u.ready_ticks = u.ready_ticks.saturating_add(1);
            }
            u.reload = (u.reload - DT).max(0.);
            // Remove rounding residue at exact tick boundaries.
            if u.reload < 0.0001 {
                u.reload = 0.;
            }
            let continuing = !u.gun_fire.is_empty();
            let dual = u.square() && u.has_bayonet();
            let mut section = Vec::new();
            if continuing {
                while let Some(&(tick, source, target)) = u.gun_fire.front() {
                    if tick > self.ticks {
                        break;
                    }
                    u.gun_fire.pop_front();
                    if (u.target == Some(target) || (dual && u.fire))
                        && self.soldiers[source].active()
                    {
                        section.push((source, target));
                    }
                }
                if section.is_empty() {
                    continue;
                }
            }
            self.units[id].blocked_fire = false;
            let u = &self.units[id];
            let spec = self.active_spec(id);
            if u.alive == 0
                || u.routed
                || spec.range == 0.
                || (continuing && spec.base_kind != 3)
                || (!continuing && (u.ammo == 0 || u.reload > 0.))
                || (!u.fire && u.target.is_none())
            {
                continue;
            }
            let Some(primary) = u.target else { continue };
            let origin = u.position;
            if self.assault.boarding(id) || !u.route.is_empty() {
                continue;
            }
            let turn = (u.facing - u.angle + std::f32::consts::PI)
                .rem_euclid(std::f32::consts::TAU)
                - std::f32::consts::PI;
            if turn.abs() > 0.3 {
                continue;
            }
            if !dual {
                let dest = self.units[primary].position;
                let distance = origin.dist(dest);
                if self.units[primary].alive == 0
                    || self.units[primary].routed
                    || !self.visible_to(primary, id / PER_SIDE)
                    || distance < spec.min_range
                    || !self.in_range(spec, origin, dest, distance)
                {
                    continue;
                }
                // A line stops firing on contact. A bayonet square checks each file.
                let mut contact = false;
                self.grid.near_enemy(origin, 12., id / PER_SIDE, |j| {
                    let s = self.soldiers[j];
                    if s.unit / PER_SIDE != id / PER_SIDE
                        && s.active()
                        && s.p.dist(origin) < 12.
                        && (self.assault.lift(j) - self.assault.unit_level(id)).abs() < 1.2
                        && !scenario::forts().is_some_and(|f| f.blocked(origin, s.p))
                    {
                        contact = true;
                    }
                });
                if contact {
                    continue;
                }
                if !self.clear_shot(id, origin, dest, spec) {
                    self.units[id].blocked_fire = true;
                    self.units[id].state = 8;
                    continue;
                }
            }
            let cycle = spec.reload * self.weather_reload(spec.id) * (1. + u.fatigue * 0.004);
            let gun = spec.base_kind == 3 && spec.category != Category::Siege;
            let mut pending = VecDeque::new();
            if !continuing {
                let faces = if dual {
                    self.square_targets(id, spec)
                } else {
                    [Some(primary); 4]
                };
                if faces.iter().all(Option::is_none) {
                    continue;
                }
                let mut shooters: Vec<_> = (id * PER_UNIT..(id + 1) * PER_UNIT)
                    .filter(|&i| self.soldiers[i].active())
                    .filter_map(|i| {
                        let target = faces[u.face(i)]?;
                        let dest = self.units[target].position;
                        if dual {
                            if !self.free_to_fire(i, dest, spec) {
                                return None;
                            }
                        } else if u.square()
                            && self.soldiers[i]
                                .p
                                .sub(origin)
                                .norm()
                                .dot(dest.sub(origin).norm())
                                <= 0.67
                        {
                            return None;
                        }
                        Some((i, target))
                    })
                    .collect();
                if shooters.is_empty() {
                    continue;
                }
                let shots = if spec.category == Category::Siege {
                    shooters.len().div_ceil(6)
                } else if dual {
                    // Both ranks can fire. Each soldier has only one face.
                    shooters.len()
                } else if gun {
                    (u.columns * 2).min(shooters.len())
                } else {
                    shooters.len().div_ceil(3)
                };
                let offset = u.shots as usize * shots % shooters.len();
                shooters.rotate_left(offset);
                shooters.truncate(shots);
                // The opening volley is loaded. Later shots span 80–120% of
                // the first cycle, then repeat at the weapon's normal cadence.
                if gun && u.shots > 0 && shots > 1 {
                    let groups = shots.min(10);
                    for (k, (source, target)) in shooters.into_iter().enumerate() {
                        let group = k % groups;
                        let delay =
                            (0.4 * cycle / DT * group as f32 / (groups - 1) as f32).round() as u32;
                        let delay = delay.saturating_sub(u.ready_ticks);
                        if delay == 0 {
                            section.push((source, target));
                        } else {
                            pending.push_back((self.ticks + delay, source, target));
                        }
                    }
                    pending.make_contiguous().sort_unstable();
                } else {
                    section = shooters;
                }
            }
            let mut fired = 0;
            let mut first_target = None;
            let mut targets: [Option<Vec<usize>>; 4] = Default::default();
            for (source, target) in section {
                if self.projectiles.len() >= PROJECTILE_CAP {
                    break;
                }
                let enemy = &self.units[target];
                let dest = enemy.position;
                let distance = origin.dist(dest);
                let face = if dual { self.units[id].face(source) } else { 0 };
                if dual
                    && continuing
                    && (enemy.routed
                        || enemy.withdrawn
                        || enemy.alive == 0
                        || !self.visible_to(target, id / PER_SIDE)
                        || !self.in_range(spec, origin, dest, distance)
                        || self.units[id].sector(dest.sub(origin)) != face
                        || !self.free_to_fire(source, dest, spec))
                {
                    continue;
                }
                let choices = targets[face].get_or_insert_with(|| {
                    (target * PER_UNIT..(target + 1) * PER_UNIT)
                        .filter(|&i| self.soldiers[i].active())
                        .collect()
                });
                if choices.is_empty() {
                    continue;
                }
                let start = self.soldiers[source].p;
                let ti = choices[(self.random() * choices.len() as f32) as usize % choices.len()];
                let spread = if matches!(spec.weapon, Weapon::Bow | Weapon::Crossbow) {
                    0.6 + distance * 0.012
                } else if spec.base_kind == 3 {
                    0.4 + distance * 0.007
                } else if spec.base_kind == 4 {
                    1. + distance * 0.01
                } else {
                    2. + distance * 0.018
                };
                let wind_sensitivity = if matches!(spec.weapon, Weapon::Bow | Weapon::Crossbow) {
                    1.
                } else if spec.base_kind == 3 {
                    0.5
                } else {
                    0.25
                };
                let spread = spread
                    * self.units[id].dispersion()
                    * self.weather_rules.rain_spread[self.weather.rain]
                    * self.weather_rules.snow_spread[self.weather.snow]
                    * (1. + self.weather_rules.wind_spread[self.weather.wind] * wind_sensitivity);
                let target_point = self.soldiers[ti].p.add(Point {
                    x: (self.random() - 0.5) * spread * 2.,
                    z: (self.random() - 0.5) * spread * 2.,
                });
                if !self.clear_shot(id, start, target_point, spec) {
                    continue;
                }
                if dual && start.sub(origin).dot(target_point.sub(start)) <= 0. {
                    continue;
                }
                let time = (start.dist(target_point) / spec.flight_speed).max(0.12);
                if scenario::forts().is_some_and(|f| {
                    f.fire_blocked(start, target_point, 0.5 * spec.gravity * time * time, true)
                        || !f.reserve(start, target_point, &mut ports)
                }) {
                    continue;
                }
                let y = self.firing_level(start) + 1.8;
                // Direct fire also scatters in elevation. Horizontal scatter alone
                // lets shots aimed between files hit the next rank almost for free.
                let elevation_error = if spec.base_kind == 3 {
                    (self.random() * 2. - 1.) * spread * distance / (distance + 30.) * 7.2
                } else {
                    0.
                };
                let end = self.firing_level(target_point) + 0.9 + elevation_error;
                self.projectiles.push(Projectile {
                    distance: 0.,
                    p: start,
                    y,
                    velocity: target_point.sub(start).mul(1. / time),
                    vy: (end - y) / time + 0.5 * spec.gravity * time,
                    gravity: spec.gravity,
                    age: 0.,
                    life: time + 0.25,
                    kind: spec.id,
                    source: id,
                    damage: spec.shot_damage,
                    penetration: spec.penetration,
                    blast: spec.blast,
                    shock: spec.shock,
                });
                first_target.get_or_insert(target);
                self.soldiers[source].action = 0.55;
                fired += 1;
            }
            if let Some(target) = first_target {
                self.trigger_ambush(id, target, false);
                self.reveal_unit(id);
                if !continuing {
                    // A shared drill variation changes the interval, without
                    // changing its mean. A rested line can fire together again.
                    let interval = if gun && self.units[id].alive > 1 {
                        cycle * (0.9 + 0.2 * self.random())
                    } else {
                        cycle
                    };
                    let u = &mut self.units[id];
                    u.ready_ticks = 0;
                    u.gun_fire = pending;
                    u.ammo -= 1;
                    u.reload = if gun && u.gun_fire.is_empty() && u.alive > 1 {
                        interval * 0.8
                    } else {
                        interval
                    };
                    u.shots += 1;
                }
                self.units[id].state = 3;
                #[cfg(test)]
                if gun {
                    self.gun_events
                        .push((self.ticks, id, self.units[id].shots, fired));
                }
                self.fired[spec.id] += fired;
            } else {
                self.units[id].blocked_fire = true;
                self.units[id].state = 8;
            }
        }
    }
    pub(crate) fn fly(&mut self) {
        let mut survivors = Vec::with_capacity(self.projectiles.len());
        for mut p in std::mem::take(&mut self.projectiles) {
            let old = p.p;
            let old_y = p.y;
            p.age += DT;
            let wind = self.wind_acceleration(p.kind);
            p.p = p.p.add(p.velocity.mul(DT)).add(wind.mul(0.5 * DT * DT));
            p.velocity = p.velocity.add(wind.mul(DT));
            p.y += p.vy * DT - 0.5 * p.gravity * DT * DT;
            p.vy -= p.gravity * DT;
            let segment = p.p.sub(old);
            let length = segment.length();
            let samples = (length / 0.6).ceil().max(1.) as usize;
            let mut impact = None;
            let mut hit = None;
            for k in 1..=samples {
                let t = k as f32 / samples as f32;
                let position = old.add(segment.mul(t));
                let y = old_y + (p.y - old_y) * t;
                if let Some(forts) = scenario::forts() {
                    let prev = (k - 1) as f32 / samples as f32;
                    let protection = forts.intercept(
                        old.add(segment.mul(prev)),
                        position,
                        old_y + (p.y - old_y) * prev,
                        y,
                        p.distance + length * prev,
                    );
                    if protection > 0. && self.random() < protection {
                        impact = Some(position);
                        break;
                    }
                }
                let mut closest = None;
                let mut dmin = f32::MAX;
                self.grid.near_impact(position, 2., |j| {
                    let s = self.soldiers[j];
                    if !s.active() || s.unit == p.source {
                        return;
                    }
                    let d = s.p.dist(position);
                    let body_height =
                        if self.specs[self.units[s.unit].kind].category == Category::Cavalry {
                            2.8
                        } else {
                            1.9
                        };
                    if d < s.radius + 0.25
                        && y >= self.elevation(s.p) + self.assault.lift(j) + 0.1
                        && y < self.elevation(s.p) + self.assault.lift(j) + body_height
                        && d < dmin
                    {
                        closest = Some(j);
                        dmin = d;
                    }
                });
                if let Some(j) = closest {
                    if self.assault.screened(j) && p.blast == 0. && self.random() < 0.75 {
                        impact = Some(position);
                        break;
                    }
                    hit = Some(j);
                    impact = Some(position);
                    break;
                }
                let rock = obstacles(self.map).iter().any(|&(x, z, r)| {
                    position.dist(Point { x, z }) < r
                        && y < self.elevation(Point { x, z }) + r * 0.68
                });
                if y <= self.elevation(position) || rock {
                    impact = Some(position);
                    break;
                }
            }
            if impact.is_none() && p.age >= p.life {
                impact = Some(p.p)
            }
            p.distance += old.dist(impact.unwrap_or(p.p));
            if let Some(position) = impact {
                self.impacts += 1;
                if p.blast > 0. {
                    let mut affected = Vec::new();
                    self.grid.near(position, p.blast, |j| {
                        if self.soldiers[j].active()
                            && (self.elevation(self.soldiers[j].p) + self.assault.lift(j) - p.y)
                                .abs()
                                < p.blast
                            && self.soldiers[j].p.dist(position) < p.blast
                        {
                            affected.push(j)
                        }
                    });
                    for j in affected {
                        let fraction = (1. - self.soldiers[j].p.dist(position) / p.blast).max(0.2);
                        if Some(j) == hit
                            && self.units[p.source].impact(self.specs[p.kind].weapon, false)
                                == Impact::Heavy
                        {
                            let stopped = self.shield_stop(
                                j,
                                p.velocity.mul(-1.),
                                Impact::Heavy,
                                p.penetration,
                                0.,
                            );
                            self.impact_damage(
                                j,
                                p.damage * fraction * (1. - stopped),
                                p.penetration,
                                p.shock * 0.2,
                                p.source,
                                Impact::Heavy,
                            );
                            continue;
                        }
                        self.projectile_damage(
                            j,
                            p.damage * fraction,
                            p.penetration,
                            p.shock * 0.2,
                            p.source,
                        );
                    }
                } else if let Some(j) = hit {
                    let spec = self.units[p.source].primary(self.specs[p.kind]);
                    let style = self.units[p.source].impact(spec.weapon, false);
                    let gear = self.units[self.soldiers[j].unit].protection;
                    let penetration = if gear.custom() {
                        style.at_distance(p.penetration, p.distance, spec.range)
                    } else {
                        ranged_penetration(spec, p.penetration, p.distance)
                    };
                    let incoming = p.velocity.mul(-1.);
                    let stopped = if gear.shield() {
                        self.shield_stop(j, incoming, style, penetration, 0.)
                    } else if matches!(spec.weapon, Weapon::Bow | Weapon::Crossbow) {
                        self.arrow_protection(j, incoming)
                    } else {
                        let block = self.shield_block(
                            j,
                            incoming,
                            if spec.base_kind == 3 { 0.95 } else { 0. },
                        );
                        if self.random() < block {
                            1.
                        } else {
                            0.
                        }
                    };
                    if stopped < 1. {
                        self.impact_damage(
                            j,
                            p.damage * (1. - stopped),
                            penetration,
                            p.shock,
                            p.source,
                            style,
                        );
                    }
                } // Gunfire also causes a small near-miss morale shock.
                if self.specs[p.kind].base_kind == 3 {
                    for (id, u) in self.units.iter_mut().enumerate() {
                        if id / PER_SIDE != p.source / PER_SIDE && u.position.dist(position) < 14. {
                            u.shock = (u.shock + 0.35).min(55.);
                        }
                    }
                }
            } else {
                survivors.push(p)
            }
        }
        self.projectiles = survivors;
    }
    fn projectile_damage(
        &mut self,
        j: usize,
        damage: f32,
        penetration: f32,
        shock: f32,
        source: usize,
    ) {
        self.impact_damage(j, damage, penetration, shock, source, Impact::Blast)
    }
    fn impact_damage(
        &mut self,
        j: usize,
        damage: f32,
        penetration: f32,
        shock: f32,
        source: usize,
        style: Impact,
    ) {
        self.damage_source[j] = Some(source);
        let unit = self.soldiers[j].unit;
        let u = &self.units[unit];
        let armor = u.dressed(self.specs[u.kind]).armor;
        let legacy = (1. - armor * 0.025 * (1. - penetration)).clamp(0.25, 1.);
        let effective_damage = damage * u.protection.armor_factor(style, penetration, legacy);
        self.damage[j] += effective_damage;
        self.reveal_unit(unit);
        let fear =
            shock * (effective_damage / self.specs[self.units[unit].kind].health).clamp(0., 1.);
        self.units[unit].shock = (self.units[unit].shock + fear * 0.25).min(55.);
    }
    pub(crate) fn apply_damage(&mut self) {
        for (i, s) in self.soldiers.iter_mut().enumerate() {
            if !s.active() {
                continue;
            }
            let before = s.hp;
            let amount = self.damage[i].min(before).max(0.);
            self.units[s.unit].control.received += amount;
            if let Some(source) = self.damage_source[i] {
                self.units[source].control.damage += amount;
                if source / PER_SIDE == s.unit / PER_SIDE {
                    self.units[source].control.friendly += amount;
                }
            }
            s.hp = (s.hp - self.damage[i]).max(0.);
            if before > 0. && s.hp == 0. {
                self.units[s.unit].losses_recent += 1.;
                if let Some(source) = self.damage_source[i] {
                    if source / PER_SIDE != s.unit / PER_SIDE {
                        self.units[source].kills += 1;
                    }
                }
            }
        }
        self.refresh_counts();
    }
    pub fn morale_factors(&self, id: usize) -> [f32; 8] {
        if id >= FORMATIONS || self.units[id].withdrawn {
            return [0.; 8];
        }
        let p = self.units[id].position;
        let leader = self.leaders[id / PER_SIDE];
        let leader_alive = self.units[leader].alive > 0
            && !self.units[leader].withdrawn
            && !self.units[leader].routed;
        let support = if leader_alive && self.units[leader].position.dist(p) < 48. {
            8.
        } else if !leader_alive {
            -18.
        } else {
            0.
        };
        let mut flank: f32 = 0.;
        let mut nearby_rout: f32 = 0.;
        for (j, u) in self.units.iter().enumerate() {
            if j == id || u.alive == 0 {
                continue;
            }
            let distance = u.position.dist(p);
            if j / PER_SIDE == id / PER_SIDE && u.routed && distance < 35. {
                nearby_rout += 6.;
            }
            if j / PER_SIDE != id / PER_SIDE && !u.routed && u.enemy_visible && distance < 28. {
                if self.units[id].square()
                    && contact::braced(&self.units[id], self.specs[self.units[id].kind])
                {
                    continue;
                }
                let dot = front(self.units[id].angle).dot(u.position.sub(p).norm());
                flank = flank.max(if dot < -0.3 {
                    22.
                } else if dot < 0.45 {
                    12.
                } else {
                    0.
                });
            }
        }
        let u = &self.units[id];
        let spec = self.specs[u.kind];
        [
            spec.morale,
            support,
            -(1. - u.alive as f32 / u.initial_size.max(1) as f32) * 65.,
            -u.fatigue * 0.16,
            -u.shock - u.ambush_loss,
            -flank,
            -nearby_rout.min(18.),
            -u.losses_recent * 1.8,
        ]
    }
    pub(crate) fn morale(&mut self) {
        // A rout affects nearby formations on the next morale pulse.
        let prior: [_; FORMATIONS] = std::array::from_fn(|id| {
            let u = &self.units[id];
            (u.alive > 0 && !u.withdrawn).then(|| self.morale_factors(id))
        });
        for (id, factors) in prior.into_iter().enumerate() {
            let Some(factors) = factors else {
                continue;
            };
            let u = &mut self.units[id];
            u.flank = -factors[5];
            // Only ordinary shock decays each pulse. Surprise lasts six seconds.
            let recovered = u.shock.min(0.9);
            u.shock -= recovered;
            let ratio = u.alive as f32 / u.initial_size.max(1) as f32;
            let target = (factors.iter().sum::<f32>() + recovered).clamp(0., 100.);
            // A fleeing formation cannot regain its nerve without its leader.
            if u.morale <= resolve::SHATTERED || ratio < 0.18 {
                u.morale = 0.;
            } else {
                let delta = (target - u.morale) * 0.25;
                u.morale += if u.routed || u.morale < 23. {
                    delta.min(0.)
                } else {
                    delta
                };
            }
            u.losses_recent *= 0.65;
            if !u.routed && (u.morale < 23. || ratio < 0.18) {
                u.break_ranks(self.ticks);
            } else if !u.routed && u.morale < 38. {
                u.state = 5;
            }
        }
    }
    pub(crate) fn outcome(&mut self) {
        let active = |side: usize| {
            self.units[side * PER_SIDE..side * PER_SIDE + PER_SIDE]
                .iter()
                .any(|u| {
                    u.alive > 0
                        && !u.routed
                        && (!u.withdrawn || self.objective == 6 && self.combat_ticks <= 1800)
                })
        };
        match (active(0), active(1)) {
            (true, true) => {}
            (a, b) => {
                self.phase = 2;
                self.winner = if a {
                    0
                } else if b {
                    1
                } else {
                    2
                };
                self.projectiles.clear();
            }
        }
    }
}

#[cfg(test)]
mod crossbow_armor_tests {
    use super::*;
    #[test]
    fn bolts_ignore_half_of_equipped_armor() {
        let mut w = World::new();
        let j = 0;
        let unit = w.soldiers[j].unit;
        let armor = equipped(
            w.specs[w.units[unit].kind],
            w.units[unit].control.shield_size,
        )
        .armor;
        w.projectile_damage(j, 100., 0., 0., 10);
        let ordinary = w.damage[j];
        w.damage[j] = 0.;
        w.projectile_damage(j, 100., 0.5, 0., 10);
        let bolt = w.damage[j];
        assert!(bolt > ordinary);
        assert!((bolt - 100. * (1. - armor * 0.025 * 0.5)).abs() < 0.001);
    }
}

#[cfg(test)]
mod range_tests {
    use super::*;
    #[test]
    fn arrow_and_bolt_penetration_has_a_close_plateau_and_linear_falloff() {
        let w = World::new();
        for (kind, close, far) in [(2, 0.65, 0.05), (10, 0.85, 0.10)] {
            let s = w.specs[kind];
            for distance in [0., 20., 40.] {
                assert!((ranged_penetration(s, s.penetration, distance) - close).abs() < 0.0001);
            }
            assert!(
                (ranged_penetration(s, s.penetration, (40. + s.range) / 2.) - (close + far) / 2.)
                    .abs()
                    < 0.0001
            );
            for distance in [s.range, s.range + 100.] {
                assert!((ranged_penetration(s, s.penetration, distance) - far).abs() < 0.0001);
            }
        }
        for kind in [3, 4, 5] {
            let s = w.specs[kind];
            assert_eq!(ranged_penetration(s, s.penetration, 500.), s.penetration);
        }
    }
    #[test]
    fn actual_arrow_and_bolt_hits_lose_penetration_after_long_flight() {
        fn hit(kind: usize, distance: f32) -> f32 {
            let mut w = World::new();
            for s in &mut w.soldiers {
                s.hp = 0.;
            }
            let at = Point { x: -110., z: 4. };
            w.soldiers[100].hp = 100.;
            w.soldiers[100].p = at;
            w.units[1].control.shield_size = 0;
            w.grid.rebuild(&w.soldiers);
            w.projectiles.push(Projectile {
                distance,
                p: Point { x: -110., z: 0. },
                y: terrain_height(at) + 1.,
                velocity: Point { x: 0., z: 240. },
                vy: 0.,
                gravity: 0.,
                age: 0.,
                life: 1.,
                kind,
                source: 0,
                damage: 100.,
                penetration: w.specs[kind].penetration,
                blast: 0.,
                shock: 0.,
            });
            w.fly();
            assert!(w.damage[100] > 0.);
            w.damage[100]
        }
        for kind in [2, 10] {
            assert!(hit(kind, 0.) > hit(kind, 65.));
            assert!(hit(kind, 65.) > hit(kind, 125.));
        }
    }
}

#[cfg(test)]
mod missile_morale_tests {
    use super::*;
    #[test]
    fn harmless_missiles_do_not_cause_fear_and_volley_fear_is_bounded() {
        let mut w = World::new();
        w.projectile_damage(0, 0., 0., 2., 10);
        assert_eq!(w.units[0].shock, 0.);
        for j in 0..30 {
            w.projectile_damage(j, 20., 0., 2., 10);
        }
        assert!(w.units[0].shock > 0. && w.units[0].shock < 4.);
        w.morale();
        assert!(!w.units[0].routed);
    }
}

#[cfg(test)]
#[test]
fn closing_for_gaps_preserves_the_advantage_of_more_armor() {
    for facing in [-1., 0., 1.] {
        for strain in [0., 0.5, 1.] {
            let mut prev = 0.;
            for n in 0..=100 {
                let normal = n as f32 / 100.;
                let close = clinch_factor(normal, 1.7, facing, strain);
                assert!(close >= prev && close >= normal && close <= 1.);
                assert_eq!(clinch_factor(normal, 3., facing, strain), normal);
                prev = close;
            }
        }
    }
    assert!(clinch_factor(0.1, 1.7, -1., 1.) > clinch_factor(0.1, 1.7, 1., 0.));
}

#[test]
fn melee_footing_is_mild_and_independent_of_reach() {
    for d in [1., 2., 4.] {
        assert_eq!(melee_footing(0., d), 1.);
        assert_eq!(melee_footing(-0.03 * d, d), 1.);
        assert_eq!(melee_footing(0.03 * d, d), 1.);
        assert_eq!(melee_footing(0.18 * d, d), melee_footing(0.18, 1.));
        assert!((1.01..1.02).contains(&melee_footing(0.18 * d, d)));
        assert!((0.99..1.).contains(&melee_footing(-0.18 * d, d)));
        assert_eq!(melee_footing(d, d), 1.03);
        assert_eq!(melee_footing(-d, d), 0.98);
    }
    assert_eq!(melee_footing(1., 0.), 1.);
}
