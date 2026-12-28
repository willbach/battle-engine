use crate::*;
#[derive(Clone, Debug)]
pub struct Control {
    pub mode: u32,
    pub manual: bool,
    pub assault_range: f32,
    pub shield_size: usize,
    pub anchor: Point,
    pub speed_cap: f32,
    pub progress: f32,
    pub retries: u32,
    pub reason: u32,
    pub damage: f32,
    pub received: f32,
    pub friendly: f32,
    pub shock_seconds: f32,
    pub routed_at: u32,
    pub recovering: bool,
}
impl Default for Control {
    fn default() -> Self {
        Self {
            mode: 0,
            manual: false,
            assault_range: 0.,
            shield_size: 0,
            anchor: Point::default(),
            speed_cap: 100.,
            progress: f32::INFINITY,
            retries: 0,
            reason: 0,
            damage: 0.,
            received: 0.,
            friendly: 0.,
            shock_seconds: 0.,
            routed_at: 0,
            recovering: false,
        }
    }
}
impl World {
    pub fn preview_route(&self, id: usize, x: f32, z: f32) -> Vec<Point> {
        if id >= FORMATIONS || !x.is_finite() || !z.is_finite() {
            return vec![];
        }
        navigation::route_on(
            self.map,
            self.units[id].position,
            Point {
                x: x.clamp(-140., 140.),
                z: z.clamp(-140., 140.),
            },
            self.active_spec(id),
        )
        .into_iter()
        .collect()
    }

    /// 1: attack-move; 2: guard; 3: skirmish.
    pub fn directive(&mut self, id: usize, mode: u32, x: f32, z: f32) {
        if id >= FORMATIONS
            || mode > 3
            || self.phase == 2
            || !x.is_finite()
            || !z.is_finite()
            || self.units[id].routed
            || self.units[id].withdrawn
        {
            return;
        }
        if mode == 1 {
            self.command(id, x, z, self.units[id].facing, self.units[id].columns);
        } else {
            self.hold(id);
        }
        let u = &mut self.units[id];
        u.control.mode = mode;
        u.control.anchor = if mode == 1 {
            Point {
                x: x.clamp(-140., 140.),
                z: z.clamp(-140., 140.),
            }
        } else {
            u.position
        };
        u.control.retries = 0;
        u.control.progress = f32::INFINITY;
    }
    pub fn pace_limit(&mut self, id: usize, speed: f32) {
        if id < FORMATIONS && !self.units[id].routed && speed.is_finite() {
            self.units[id].control.speed_cap = speed.clamp(0.1, 100.);
        }
    }
    pub(crate) fn update_controls(&mut self) {
        if self.phase != 1 {
            return;
        }
        for id in 0..FORMATIONS {
            if self.units[id].routed && self.units[id].control.routed_at == 0 {
                self.units[id].control.routed_at = self.ticks;
            }
            if self.units[id].alive == 0 || self.units[id].routed || self.units[id].withdrawn {
                continue;
            }
            if self.units[id].revealed > 0. && self.units[id].shock > 0. {
                self.units[id].control.shock_seconds += DT;
            }
            if self.ticks % 15 != 1 {
                continue;
            }
            let p = self.units[id].position;
            let mode = self.units[id].control.mode;
            let spec = self.active_spec(id);
            let nearest = (0..FORMATIONS)
                .filter(|&j| {
                    j / PER_SIDE != id / PER_SIDE
                        && self.units[j].alive > 0
                        && !self.units[j].routed
                        && !self.units[j].withdrawn
                        && self.visible_to(j, id / PER_SIDE)
                })
                .min_by(|&a, &b| {
                    p.dist(self.units[a].position)
                        .total_cmp(&p.dist(self.units[b].position))
                });
            if mode == 2 {
                self.units[id].hold = true;
                self.units[id].route.clear();
            }
            if mode == 1 {
                if let Some(t) = nearest.filter(|&t| {
                    p.dist(self.units[t].position)
                        < self
                            .ranged_reach(spec, p, self.units[t].position)
                            .max(40.)
                            .min(self.sight())
                }) {
                    self.units[id].target = Some(t);
                    self.units[id].hold = false;
                } else {
                    self.units[id].target = None;
                    let anchor = self.units[id].control.anchor;
                    if (self.units[id].route.is_empty() || self.units[id].goal.dist(anchor) > 2.)
                        && p.dist(anchor) > 2.
                    {
                        self.units[id].goal = anchor;
                        self.units[id].route = navigation::route_on(self.map, p, anchor, spec);
                    }
                }
            }
            if mode == 3 {
                if let Some(t) = nearest {
                    let enemy = self.units[t].position;
                    if spec.range > 0.
                        && self.units[id].ammo > 0
                        && p.dist(enemy) < spec.min_range.max(35.)
                    {
                        let retreat = p.add(p.sub(enemy).norm().mul(25.));
                        let goal = Point {
                            x: retreat.x.clamp(-138., 138.),
                            z: retreat.z.clamp(-138., 138.),
                        };
                        self.units[id].goal = goal;
                        self.units[id].route = navigation::route_on(self.map, p, goal, spec);
                        self.units[id].target = None;
                        self.units[id].hold = false;
                        self.units[id].repositioning = true;
                        self.units[id].running = self.units[id].fatigue < 80.;
                    } else {
                        self.units[id].target = Some(t);
                        self.units[id].hold = true;
                    }
                }
            }
            let u = &mut self.units[id];
            u.control.reason = if u.blocked_fire {
                1
            } else if u.fatigue >= 80. {
                2
            } else {
                0
            };
            // Check progress at a lower rate than combat orders.
            if u.detour.is_none()
                && u.crossing.is_none()
                && self.ticks % 120 == 1
                && !u.hold
                && u.target.is_none()
                && p.dist(u.goal) > 4.
            {
                let distance = p.dist(u.goal);
                if distance >= u.control.progress - 1. {
                    u.control.retries += 1;
                    let mut route = navigation::route_on(self.map, p, u.goal, spec);
                    if u.control.retries > 1 {
                        let forward = u.goal.sub(p).norm();
                        for sign in [-1., 1.] {
                            let detour = p.add(
                                Point {
                                    x: -forward.z,
                                    z: forward.x,
                                }
                                .mul(sign * 24.),
                            );
                            if detour.x.abs() < 138.
                                && detour.z.abs() < 138.
                                && navigation::clear_segment_on(self.map, p, detour, spec)
                            {
                                let rest = navigation::route_on(self.map, detour, u.goal, spec);
                                if !rest.is_empty() {
                                    route = rest;
                                    route.push_front(detour);
                                    break;
                                }
                            }
                        }
                    }
                    u.route = route;
                    u.control.reason = 3;
                } else {
                    u.control.retries = 0;
                }
                u.control.progress = distance;
            }
        }
    }
    pub fn control_snapshot(&self, out: &mut [f32]) {
        for (id, u) in self.units.iter().enumerate() {
            out[id * 12..id * 12 + 12].copy_from_slice(&[
                u.control.mode as f32,
                u.goal.x,
                u.goal.z,
                u.control.reason as f32,
                u.control.retries as f32,
                u.runup,
                u.shock,
                u.control.damage,
                u.control.received,
                u.control.friendly,
                u.control.shock_seconds,
                u.control.routed_at as f32,
            ]);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn attack_move_engages_and_resumes_its_destination() {
        let mut w = World::new();
        w.begin(false);
        w.directive(0, 1, -120., -100.);
        let anchor = w.units[0].control.anchor;
        w.units[10].position = w.units[0].position.add(Point { x: 0., z: -20. });
        w.units[10].enemy_visible = true;
        w.ticks = 1;
        w.update_controls();
        assert_eq!(w.units[0].target, Some(10));
        for u in &mut w.units[10..] {
            u.enemy_visible = false;
        }
        w.units[0].goal = w.units[0].position;
        w.ticks = 16;
        w.update_controls();
        assert_eq!(w.units[0].target, None);
        assert_eq!(w.units[0].goal.x, anchor.x);
        assert!(!w.units[0].route.is_empty());
    }
    #[test]
    fn guard_and_skirmish_have_distinct_movement_rules() {
        let mut w = World::new();
        w.begin(false);
        w.directive(0, 2, 0., 0.);
        w.ticks = 1;
        w.update_controls();
        w.orders();
        assert!(w.units[0].hold);
        assert!(w.units[0].route.is_empty());
        w.units[5].position = Point { x: -115., z: 0. };
        w.units[10].position = Point { x: -115., z: 20. };
        w.units[10].enemy_visible = true;
        w.directive(5, 3, 0., 0.);
        w.update_controls();
        let goal = w.units[5].goal;
        w.orders();
        assert!(goal.z < 0.);
        assert!(!w.units[5].hold);
        assert_eq!(w.units[5].goal.z, goal.z);
        assert!(!w.units[5].route.is_empty());
    }
    #[test]
    fn new_orders_clear_old_recovery_state() {
        let mut w = World::new();
        w.units[0].control.retries = 5;
        w.units[0].control.reason = 3;
        w.command(0, -120., 50., 0., 10);
        assert_eq!(w.units[0].control.retries, 0);
        assert_eq!(w.units[0].control.reason, 0);
    }
    #[test]
    fn preview_is_read_only_and_uses_the_selected_terrain_layout() {
        let mut w = World::new();
        w.setup(3, 1, 0);
        let before = w.units[2].position;
        let _ = w.preview_route(2, 20., -85.);
        assert_eq!(w.units[2].position.x, before.x);
        assert_eq!(terrain::at_on(3, Point { x: 20., z: -85. }), Some(0));
        assert_ne!(terrain::at_on(0, Point { x: 20., z: -85. }), Some(0));
        assert!(w.preview_route(500, 0., 0.).is_empty());
    }
    #[test]
    fn new_objectives_end_at_their_defined_conditions() {
        for objective in [2, 3, 4, 5] {
            let mut w = World::new();
            w.setup(0, 1, objective);
            w.begin(false);
            match objective {
                2 => {
                    for u in &mut w.units[..3] {
                        u.position.z = -130.
                    }
                }
                3 => w.units[0].position.z = -130.,
                4 => {
                    for u in &mut w.units[..3] {
                        u.position.z = 130.
                    }
                }
                5 => w.combat_ticks = 5399,
                _ => {}
            }
            w.update_objective();
            assert_eq!(w.phase, 2);
            assert_eq!(w.winner, 0);
        }
    }
    #[test]
    fn reserves_arrive_alive_after_sixty_seconds() {
        let mut w = World::new();
        w.setup(0, 1, 6);
        w.begin(false);
        assert!(w.units[7].withdrawn);
        assert!(!w.soldiers[700].active());
        w.combat_ticks = 1800;
        w.step();
        assert!(!w.units[7].withdrawn);
        assert!(w.soldiers[700].active());
    }
    #[test]
    fn escort_loss_and_incomplete_exit_do_not_award_victory() {
        let mut w = World::new();
        w.setup(0, 1, 3);
        w.begin(false);
        w.units[0].routed = true;
        w.update_objective();
        assert_eq!(w.winner, 1);
        let mut w = World::new();
        w.setup(0, 1, 2);
        w.begin(false);
        for u in &mut w.units[..3] {
            u.position.z = -130.;
        }
        w.units[2].routed = true;
        w.update_objective();
        assert_eq!(w.phase, 1);
    }
    #[test]
    fn unavailable_reserves_reject_orders_on_every_map() {
        for map in 0..6 {
            let mut w = World::new();
            w.setup(map, 1, 6);
            w.begin(false);
            let goal = w.units[7].goal;
            w.command(7, 10., 10., 0., 10);
            assert_eq!(w.units[7].goal.z, goal.z);
            w.queue_order(7, 10., 10., 0., 10);
            assert!(w.units[7].waypoints.is_empty());
            w.combat_ticks = 1800;
            w.step();
            assert!(!w.units[7].withdrawn);
        }
    }
    #[test]
    fn pace_cap_limits_a_faster_formation() {
        let mut a = World::new();
        let mut b = World::new();
        a.command(0, -120., 20., 0., 10);
        b.command(0, -120., 20., 0., 10);
        b.pace_limit(0, 0.5);
        let origin = a.units[0].position;
        for _ in 0..60 {
            a.step();
            b.step();
        }
        assert!(b.units[0].position.dist(origin) < a.units[0].position.dist(origin));
    }
    #[test]
    fn weak_ai_units_use_healthy_melee_support_to_withdraw() {
        let mut w = World::new();
        w.setup(0, 2, 0);
        w.begin(true);
        for u in &mut w.units {
            u.alive = 0;
            u.enemy_visible = false;
        }
        for id in [0, 10, 11] {
            w.units[id].alive = 100;
            w.units[id].enemy_visible = true;
        }
        w.units[0].position = Point { x: -120., z: 0. };
        w.units[10].position = Point { x: -120., z: -20. };
        w.units[10].morale = 30.;
        w.units[11].position = Point { x: -120., z: -40. };
        w.units[11].morale = 90.;
        w.rally_ready[1] = 5000;
        w.ticks = 1;
        w.update_tactics();
        assert!(w.units[10].control.recovering);
        assert!(w.units[10].goal.z < -40.);
        w.orders();
        assert!(w.units[10].repositioning);
        assert!(!w.units[10].route.is_empty());
    }

    #[test]
    fn exit_objectives_do_not_allow_a_deployment_win() {
        for objective in 2..=4 {
            let mut w = World::new();
            w.setup(0, 1, objective);
            for u in &mut w.units[..3] {
                u.position.z = if objective == 4 { 135. } else { -135. };
            }
            w.begin(false);
            w.update_objective();
            assert_eq!(w.phase, 1);
            for u in &w.units[..3] {
                assert!((35. ..=105.).contains(&u.position.z));
            }
        }
    }
}
