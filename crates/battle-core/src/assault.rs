// Access is allocated only on a siege order. The wall is still a ground
// obstacle. Separate elevation values let projectiles and melee use the same grid.
use super::*;
#[path = "tower.rs"]
mod tower;

const GARRISON: u32 = 0;
const LADDER: u32 = 1;
const TOWER: u32 = 2;
const EXIT: u32 = 3;
const TRANSFER: u32 = 4;
const MINE: u32 = 5;
const COUNTER: u32 = 6;
const IGNITE: u32 = 7;
const QUENCH: u32 = 8;
const REPEL: u32 = 9;

#[derive(Clone, Copy, Default)]
struct Post {
    face: usize,
    mode: u32,
    time: u32,
    setup: u32,
    duration: u32,
    interval: u32,
    start: Point,
    end: Point,
    top: f32,
    initial: f32,
    tool: u32,
    repel: u32,
    inside: bool,
    done: bool,
    rolling: bool,
}
impl Post {
    fn progress(self, rank: usize) -> f32 {
        if self.done {
            return 1.;
        }
        (self
            .time
            .saturating_sub(self.setup + rank as u32 * self.interval) as f32
            / self.duration.max(1) as f32)
            .min(1.)
    }
}
#[derive(Clone, Copy, Default)]
struct Plan {
    foot: usize,
    ring: u8,
    crossing: Option<usize>,
    staging: Option<Point>,
    retry: u32,
}
#[derive(Default)]
pub(crate) struct Assault {
    posts: Vec<Option<Post>>,
    heights: Vec<f32>,
    ai: Vec<Option<Plan>>,
    routes: BTreeMap<usize, VecDeque<Point>>,
    hazards: Vec<usize>,
}
impl Assault {
    pub(super) fn burn(&mut self, face: usize) {
        if !self.hazards.contains(&face) {
            self.hazards.push(face)
        }
    }
    pub fn screened(&self, i: usize) -> bool {
        self.post(i / PER_UNIT).is_some_and(|p| {
            p.mode == TOWER
                && p.time >= p.setup
                && p.tool > 0
                && !p.done
                && self.lift(i) < p.top * 0.9
        })
    }
    pub fn active(&self) -> bool {
        !self.posts.is_empty() || !self.ai.is_empty() || !self.hazards.is_empty()
    }
    fn init(&mut self) {
        if self.posts.is_empty() {
            self.posts = vec![None; FORMATIONS];
            self.heights = vec![0.; SOLDIERS];
        }
    }
    fn post(&self, id: usize) -> Option<&Post> {
        self.posts.get(id)?.as_ref()
    }
    pub fn locked(&self, id: usize) -> bool {
        self.post(id).is_some()
    }
    pub fn occupied(&self, id: usize) -> bool {
        self.posts
            .iter()
            .flatten()
            .any(|p| p.face == id && p.mode <= TRANSFER)
    }
    pub fn posted(&self, id: usize) -> bool {
        self.post(id).is_some_and(|p| p.done)
    }
    pub fn boarding(&self, id: usize) -> bool {
        self.post(id).is_some_and(|p| !p.done)
    }
    pub fn lift(&self, i: usize) -> f32 {
        self.heights.get(i).copied().unwrap_or(0.)
    }
    pub fn unit_level(&self, id: usize) -> f32 {
        self.post(id)
            .map_or(0., |p| if p.done { p.top } else { p.initial })
    }
    pub fn climbing(&self, i: usize) -> bool {
        self.post(i / PER_UNIT)
            .is_some_and(|p| !p.done && self.lift(i) < p.top)
    }
}
impl Face {
    pub(super) fn on_deck(&self, p: Point) -> bool {
        let d = p.sub(self.a);
        self.walk
            && (0.0..=self.len).contains(&d.dot(self.axis))
            && d.dot(self.normal).abs() <= self.spec.width * 0.5
    }
    fn midpoint(&self) -> Point {
        self.a.add(self.axis.mul(self.len * 0.5))
    }
    fn lane(&self, inside: bool) -> Point {
        self.midpoint().add(
            self.normal
                .mul(if inside { 1. } else { -1. } * (self.spec.width * 0.5 + 2.)),
        )
    }
    fn station_top(&self, inside: bool) -> Point {
        self.midpoint().add(
            self.normal
                .mul(if inside { 1. } else { -1. } * (self.spec.width * 0.24).min(0.55)),
        )
    }
}
impl Index {
    pub(crate) fn deck(&self, p: Point) -> f32 {
        self.local(p)
            .find(|f| f.on_deck(p))
            .map_or(0., |f| f.spec.height)
    }
    pub(crate) fn rubble(&self, p: Point) -> bool {
        self.bins[cell(p.z) * N + cell(p.x)].iter().any(|&i| {
            let f = &self.faces[i];
            if !f.walk || self.works[i].state.load(Relaxed) != 0 {
                return false;
            }
            let d = p.sub(f.a);
            (0.0..=f.len).contains(&d.dot(f.axis))
                && d.dot(f.normal).abs() < f.spec.width * 0.5 + 1.
        })
    }
}
impl World {
    pub fn wall_height(&self, soldier: usize) -> f32 {
        self.assault.lift(soldier)
    }
    pub fn wall_state(&self, id: usize, field: u32) -> u32 {
        let Some(p) = self.assault.post(id) else {
            return 0;
        };
        match field {
            0 => p.face as u32 + 1,
            1 => p.mode + 1,
            2 => p.done as u32,
            3 => p.tool,
            4 => p.time,
            5 => p.setup,
            6 => p.repel,
            8 => p.rolling as u32,
            7 => (id * PER_UNIT..(id + 1) * PER_UNIT)
                .filter(|&i| {
                    self.soldiers[i].active() && p.top > 0. && self.assault.lift(i) >= p.top - 0.01
                })
                .count() as u32,
            _ => 0,
        }
    }
    pub fn wall_order(&mut self, id: usize, face: usize, mode: u32) -> bool {
        let Some(f) = scenario::forts() else {
            return false;
        };
        let Some(u) = self.units.get(id) else {
            return false;
        };
        let Some(w) = f.works.get(face) else {
            return false;
        };
        if self.phase == 2
            || u.alive == 0
            || u.withdrawn
            || u.routed
            || self.specs[u.kind].category != Category::Infantry
            || !f.solid(face)
        {
            return false;
        }
        let section = f.faces[face];
        let inside = id / PER_SIDE == w.defender;
        let h = section.spec.height;
        let previous = self.assault.post(id).copied();
        let top = section.station_top(inside);
        let lane = section.lane(inside);
        let near = lane.dist(u.position) <= 5.
            && (u.position.sub(section.a).dot(section.normal) >= 0.) == inside
            && !f.stops(u.position, lane, false);
        // A reach check alone would let a party deploy across a narrow moat.
        if near && previous.is_none() {
            for j in 0..=10 {
                let p = u.position.add(lane.sub(u.position).mul(j as f32 / 10.));
                if scenario::speed(p, false) <= 0. || scenario::ford(p) {
                    return false;
                }
            }
        }
        let mut p = Post {
            face,
            mode,
            start: u.position,
            end: top,
            top: h,
            inside,
            ..Default::default()
        };
        // Release engineers without moving them to the opposite bank.
        if mode == EXIT && previous.is_some_and(|p| p.mode >= MINE && p.face == face) {
            self.assault.posts[id] = None;
            return true;
        }
        if mode == REPEL {
            if !previous.is_some_and(|a| a.done && a.face == face && a.repel == 0) {
                return false;
            }
            let Some(other) = self
                .assault
                .posts
                .iter_mut()
                .enumerate()
                .find_map(|(i, a)| {
                    a.as_mut().filter(|a| {
                        i / PER_SIDE != id / PER_SIDE
                            && a.face == face
                            && matches!(a.mode, LADDER | TOWER)
                            && !a.rolling
                            && !a.done
                            && a.tool > 0
                    })
                })
            else {
                return false;
            };
            other.tool = other.tool.saturating_sub((u.alive as u32 * 4).min(60));
            self.assault.posts[id].as_mut().unwrap().repel = 180;
            return true;
        }
        if mode <= TRANSFER
            && (!section.walk
                || u.alive > section.len.floor() as usize
                || self.assault.posts.iter().enumerate().any(|(i, q)| {
                    i != id
                        && i / PER_SIDE == id / PER_SIDE
                        && q.is_some_and(|a| a.face == face && a.mode <= TRANSFER)
                }))
        {
            return false;
        }
        match mode {
            GARRISON if inside && previous.is_none() && near => {
                p.duration = (h * 24.) as u32;
                p.interval = 5;
            }
            LADDER | TOWER
                if !inside
                    && previous.is_none()
                    && (near
                        || (mode == TOWER
                            && u.position.sub(section.a).dot(section.normal) < 0.)) =>
            {
                let tower = mode == TOWER;
                if h > if tower { 14. } else { 9. } || u.alive < if tower { 6 } else { 2 } {
                    return false;
                }
                for k in -2..=2 {
                    let foot = lane.add(section.axis.mul(k as f32 * if tower { 1. } else { 0.25 }));
                    if scenario::speed(foot, false) <= 0.
                        || scenario::ford(foot)
                        || (tower && (ground(foot) - ground(top)).abs() > 0.8)
                    {
                        return false;
                    }
                }
                if tower && u.position.dist(lane) > 2.1 {
                    let dock = lane.sub(section.normal.mul(0.6));
                    let Some(path) = tower::route(u.position, dock, section) else {
                        return false;
                    };
                    self.assault.routes.insert(id, path);
                    p.rolling = true;
                }
                p.setup = if tower { 240 } else { 75 };
                p.tool = if tower { 300 } else { 65 };
                p.duration = if tower { 90 } else { (h * 39.) as u32 };
                p.interval = if tower { 8 } else { 30 };
            }
            EXIT if previous.is_some_and(|q| q.face == face && q.done) => {
                let landing = section.lane(true);
                if scenario::speed(landing, false) <= 0.
                    || self.assault.posts.iter().enumerate().any(|(i, q)| {
                        i / PER_SIDE != id / PER_SIDE
                            && q.is_some_and(|q| q.face == face && q.mode <= TRANSFER)
                    })
                {
                    return false;
                }
                p.end = landing;
                p.initial = h;
                p.top = 0.;
                p.duration = (h * 20.) as u32;
                p.interval = 4;
            }
            TRANSFER if previous.is_some_and(|q| q.done && q.face != face) => {
                let old = f.faces[previous.unwrap().face];
                let adjacent = [old.a, old.a.add(old.axis.mul(old.len))].iter().any(|v| {
                    v.dist(section.a) < 0.2
                        || v.dist(section.a.add(section.axis.mul(section.len))) < 0.2
                });
                if !adjacent
                    || (old.spec.height - h).abs() > 1.
                    || old.normal.dot(section.normal) < -0.01
                {
                    return false;
                }
                p.initial = old.spec.height;
                p.duration = (p.start.dist(top) * 23.).max(1.) as u32;
            }
            MINE | COUNTER | IGNITE | QUENCH
                if previous.is_none() && near && (matches!(mode, COUNTER | QUENCH) == inside) =>
            {
                if mode == IGNITE && section.spec.material != Material::Timber {
                    return false;
                }
                if mode == MINE
                    && matches!(section.spec.material, Material::Iron | Material::Timber)
                {
                    return false;
                }
                p.top = 0.;
                p.end = p.start;
            }
            _ => return false,
        }
        self.hold(id);
        self.assault.init();
        self.assault.posts[id] = Some(p);
        true
    }
    fn leave_post(&mut self, id: usize, p: Post, fall: bool) {
        let section = scenario::forts().unwrap().faces[p.face];
        let u = &mut self.units[id];
        let landing = if p.mode == EXIT && !fall {
            p.end
        } else {
            section.lane(p.inside)
        };
        u.position = landing;
        u.goal = landing;
        u.route.clear();
        let mut rank = 0;
        for i in id * PER_UNIT..(id + 1) * PER_UNIT {
            let lift = self.assault.heights[i];
            self.assault.heights[i] = 0.;
            let s = &mut self.soldiers[i];
            if s.active() {
                if fall && lift > 0. {
                    s.hp *= 1. - (lift * 0.09).min(1.);
                }
                let side = if p.inside || p.mode == EXIT && !fall {
                    1.
                } else {
                    -1.
                };
                s.p = landing
                    .add(section.axis.mul((rank % 5) as f32 - 2.))
                    .add(section.normal.mul(side * (rank / 5) as f32 * 1.25));
                rank += 1;
            }
        }
        if fall {
            u.morale = (u.morale - 12.).max(0.);
        }
        self.assault.posts[id] = None;
    }
    pub(crate) fn assault_tick(&mut self) {
        let Some(f) = scenario::forts() else { return };
        // Finish a collapse before computing the new positions.
        if self.ticks % 30 == 0 {
            self.engineering(f)
        }
        if self.ticks % 30 == 1 {
            self.siege_plan(f)
        }
        for id in 0..self.assault.posts.len() {
            let Some(mut p) = self.assault.posts[id] else {
                continue;
            };
            let u = &self.units[id];
            if p.rolling {
                // A failed approach leaves the crew at its actual position.
                if !f.solid(p.face) || u.alive < 6 || u.withdrawn || u.routed || !u.hold {
                    self.assault.routes.remove(&id);
                    self.assault.posts[id] = None;
                    continue;
                }
                let route = self.assault.routes.get_mut(&id).unwrap();
                let next = route[0];
                let speed = 1.6
                    * (u.alive.min(10) as f32 / 10.)
                    * scenario::speed(u.position, false).min(1.);
                let delta = next.sub(u.position);
                let motion = delta.norm().mul((speed * DT).min(delta.length()));
                let at = u.position.add(motion);
                if !tower::corridor(u.position, at) {
                    self.assault.routes.remove(&id);
                    self.assault.posts[id] = None;
                    continue;
                }
                let u = &mut self.units[id];
                u.angle = facing_to(u.position, next);
                u.facing = u.angle;
                u.position = at;
                u.goal = at;
                for s in &mut self.soldiers[id * PER_UNIT..(id + 1) * PER_UNIT] {
                    s.p = s.p.add(motion)
                }
                if at.dist(next) < 0.002 {
                    route.pop_front();
                }
                if route.is_empty() {
                    self.assault.routes.remove(&id);
                    p.rolling = false;
                    p.start = at;
                    self.assault.posts[id] = Some(p);
                }
                continue;
            }
            let failed =
                !f.solid(p.face) || (matches!(p.mode, LADDER | TOWER) && p.tool == 0 && !p.done);
            if p.mode >= MINE && (failed || u.routed || u.withdrawn || u.alive == 0 || !u.hold) {
                self.assault.posts[id] = None;
                continue;
            }
            if failed || u.routed || u.withdrawn || u.alive == 0 {
                self.leave_post(id, p, failed && p.mode <= TRANSFER);
                continue;
            }
            p.time += 1;
            p.repel = p.repel.saturating_sub(1);
            let section = f.faces[p.face];
            if p.mode >= MINE {
                self.assault.posts[id] = Some(p);
                continue;
            }
            let mut rank = 0;
            let mut complete = true;
            for i in id * PER_UNIT..(id + 1) * PER_UNIT {
                let s = &mut self.soldiers[i];
                if !s.active() {
                    continue;
                }
                let t = p.progress(rank);
                complete &= t >= 1.;
                let spacing = (section.len / u.alive.max(1) as f32).min(1.22);
                let file = rank as f32 - (u.alive.max(1) as f32 - 1.) * 0.5;
                let start = if p.initial > 0. {
                    p.start.add(section.axis.mul(file * spacing))
                } else {
                    p.start.add(section.axis.mul((rank % 5) as f32 - 2.)).add(
                        section
                            .normal
                            .mul((rank / 5) as f32 * if p.inside { 1. } else { -1. }),
                    )
                };
                let end = p.end.add(section.axis.mul(file * spacing));
                let lift = p.initial + (p.top - p.initial) * t;
                self.assault.heights[i] = lift;
                s.p = if matches!(p.mode, LADDER | TOWER) && !p.done {
                    // Converge on the actual access lane before fanning out.
                    let lane =
                        section
                            .station_top(false)
                            .add(section.axis.mul(if p.mode == TOWER {
                                (rank % 3) as f32 - 1.
                            } else {
                                0.
                            }));
                    let base =
                        lane.sub(section.normal.mul(if p.mode == TOWER { 2.8 } else { 1.7 }));
                    let approach = (p.time.saturating_sub(rank as u32 * p.interval) as f32
                        / p.setup as f32)
                        .min(1.);
                    let on_tool = base.add(lane.sub(base).mul(t));
                    let approach_pos = start.add(on_tool.sub(start).mul(approach));
                    approach_pos.add(end.sub(approach_pos).mul(((t - 0.8) * 5.).clamp(0., 1.)))
                } else {
                    start.add(end.sub(start).mul(t))
                };
                rank += 1;
            }
            let u = &mut self.units[id];
            u.route.clear();
            u.goal = u.position;
            u.hold = true;
            if complete {
                p.done = true;
                if p.mode == EXIT {
                    self.leave_post(id, p, false);
                    continue;
                }
                u.position = p.end;
                u.goal = p.end;
                u.angle = facing_to(p.end, section.lane(!p.inside));
                u.facing = u.angle;
            }
            self.assault.posts[id] = Some(p);
        }
        if self.ticks % 30 == 0 {
            if self.assault.hazards.is_empty()
                && self.assault.posts.iter().all(Option::is_none)
                && self.assault.ai.iter().all(Option::is_none)
            {
                self.assault = Assault::default();
            }
        }
    }
}
impl World {
    // One opt-in plan per battery. Reserve the infantry until the route opens.
    pub fn siege_ai(&mut self, unit: usize, foot: usize) -> bool {
        if !self.batteries.iter().any(|b| b.id == unit)
            || unit / PER_SIDE != foot / PER_SIDE
            || self
                .units
                .get(foot)
                .is_none_or(|u| u.alive == 0 || self.specs[u.kind].category != Category::Infantry)
        {
            return false;
        }
        if self.assault.ai.is_empty() {
            self.assault.ai.resize(FORMATIONS, None)
        }
        let Some(f) = scenario::forts() else {
            return false;
        };
        let Some(ring) = f
            .faces
            .iter()
            .filter(|s| {
                s.walk
                    && f.works[s.id].defender != unit / PER_SIDE
                    && self.units[foot].position.sub(s.a).dot(s.normal) < 0.
            })
            .map(|s| s.ring)
            .min()
        else {
            return false;
        };
        self.assault.ai[unit] = Some(Plan {
            foot,
            ring,
            ..Default::default()
        });
        self.hold(foot);
        true
    }
    pub fn siege_ring(&self, id: usize) -> u32 {
        self.assault
            .ai
            .get(id)
            .and_then(|p| *p)
            .map_or(0, |p| p.ring as u32 + 1)
    }
    fn siege_plan(&mut self, f: &Index) {
        let mut focus = [None; 2];
        for id in 0..self.assault.ai.len() {
            let Some(mut plan) = self.assault.ai[id] else {
                continue;
            };
            let foot = plan.foot;
            let unit = &self.units[foot];
            if unit.alive == 0
                || unit.withdrawn
                || unit.routed
                || self.units[id].withdrawn
                || self.units[id].routed
            {
                self.siege_order(id, u32::MAX as usize);
                self.assault.ai[id] = None;
                continue;
            }
            if let Some(i) = plan.crossing {
                let wall = f.faces[i];
                let depth = unit.position.sub(wall.a).dot(wall.normal);
                if depth >= wall.spec.width * 0.5 + 2. {
                    let next = f
                        .faces
                        .iter()
                        .filter(|s| {
                            s.ring > plan.ring && s.walk && f.works[s.id].defender != id / PER_SIDE
                        })
                        .map(|s| s.ring)
                        .min();
                    let Some(ring) = next else {
                        self.assault.ai[id] = None;
                        continue;
                    };
                    plan.ring = ring;
                    plan.crossing = None;
                    plan.retry = 0;
                    self.hold(foot);
                } else if f.solid(i) {
                    plan.crossing = None;
                } else {
                    if unit.route.is_empty() && unit.state != 2 && self.ticks >= plan.retry {
                        let goal = wall.midpoint().add(wall.normal.mul(12.));
                        self.command(foot, goal.x, goal.z, facing_to(wall.midpoint(), goal), 5);
                        plan.retry = self.ticks + 90;
                        self.assault.ai[id] = Some(plan);
                    }
                    continue;
                }
            }
            if let Some(goal) = plan.staging {
                if self.units[id].position.dist(goal) > 1. && !self.units[id].route.is_empty() {
                    continue;
                }
                plan.staging = None;
            }
            self.assault.ai[id] = Some(plan);
            let b = *self.batteries.iter().find(|b| b.id == id).unwrap();
            let from = self.units[id].position;
            let mut choice = None;
            let mut best = f32::INFINITY;
            for (i, s) in f.faces.iter().enumerate() {
                if s.ring != plan.ring
                    || f.works[i].defender == id / PER_SIDE
                    || !s.walk
                    || from.sub(s.a).dot(s.normal) >= 0.
                {
                    continue;
                }
                let d = from.dist(f.aim(i));
                let cost = if !f.solid(i) {
                    if f.stops(self.units[foot].position, s.lane(true), false)
                        || scenario::speed(s.lane(true), false) == 0.
                    {
                        continue;
                    }
                    d * 0.001
                } else {
                    let damage = b.engine.damage[&s.spec.material];
                    if damage == 0
                        || !(b.engine.min..=b.engine.max).contains(&d)
                        || f.impact(from, i, b.engine.arc) != Some(i)
                    {
                        continue;
                    }
                    self.fort_state(i, 0).div_ceil(damage) as f32 * b.engine.reload + d * 0.005
                };
                // Keep batteries on a common breach if each can reach it.
                let cost = if f.solid(i) && focus[id / PER_SIDE] == Some(i) {
                    1.
                } else {
                    cost
                };
                if cost < best {
                    choice = Some(i);
                    best = cost;
                }
            }
            if self.ticks >= plan.retry && best > b.engine.reload && b.flight.is_none() {
                // Shift the battery through a cleared line if the next one is masked.
                plan.retry = self.ticks + 150;
                let mut options: Vec<_> = f
                    .faces
                    .iter()
                    .filter(|s| {
                        s.ring == plan.ring
                            && from.sub(s.a).dot(s.normal) < 0.
                            && s.walk
                            && f.works[s.id].defender != id / PER_SIDE
                            && f.solid(s.id)
                            && b.engine.damage[&s.spec.material] > 0
                    })
                    .collect();
                options
                    .sort_by_key(|s| self.fort_state(s.id, 0) / b.engine.damage[&s.spec.material]);
                'find: for s in options.into_iter().take(12) {
                    let firing = self
                        .fort_state(s.id, 0)
                        .div_ceil(b.engine.damage[&s.spec.material])
                        as f32
                        * b.engine.reload;
                    if firing + 1. >= best {
                        continue;
                    }
                    for d in [
                        b.engine.min.max(16.).min(b.engine.max),
                        b.engine.min.max(4.),
                    ] {
                        let goal = s.midpoint().sub(s.normal.mul(d));
                        if goal.x.abs() > 140.
                            || goal.z.abs() > 140.
                            || f.impact(goal, s.id, b.engine.arc) != Some(s.id)
                        {
                            continue;
                        }
                        let u = &self.units[id];
                        let path = navigation::route_on(
                            self.map,
                            from,
                            goal,
                            u.dressed(self.specs[u.kind]),
                        );
                        let mut cur = from;
                        let travel: f32 = path
                            .iter()
                            .map(|p| {
                                let l = cur.dist(*p);
                                cur = *p;
                                l
                            })
                            .sum();
                        let eta = travel / (self.specs[u.kind].speed * 0.55).max(0.1);
                        if path.is_empty() || eta + firing >= best {
                            continue;
                        }
                        self.siege_order(id, u32::MAX as usize);
                        self.command(id, goal.x, goal.z, facing_to(goal, s.midpoint()), 5);
                        plan.staging = Some(goal);
                        break 'find;
                    }
                }
                self.assault.ai[id] = Some(plan);
                if plan.staging.is_some() {
                    continue;
                }
            }
            if let Some(i) = choice {
                if f.solid(i) {
                    if self.units[id].alive >= b.engine.crew
                        && !self.units[id].routed
                        && (b.engine.speed == 0. || self.units[id].ammo > 0)
                    {
                        focus[id / PER_SIDE] = Some(i);
                    }
                    if b.target != Some(i) {
                        self.siege_order(id, i);
                    }
                } else {
                    let s = f.faces[i];
                    let far = s.midpoint().add(s.normal.mul(12.));
                    let goal = if f.stops(s.lane(true), far, false) {
                        s.lane(true).add(s.normal)
                    } else {
                        far
                    };
                    self.siege_order(id, u32::MAX as usize);
                    self.command(foot, goal.x, goal.z, facing_to(s.midpoint(), goal), 5);
                    plan.crossing = Some(i);
                    plan.retry = self.ticks + 90;
                    self.assault.ai[id] = Some(plan);
                }
            }
        }
    }
    fn engineering(&mut self, f: &Index) {
        let mut work = BTreeMap::<usize, [u32; 4]>::new();
        for (id, p) in self.assault.posts.iter().enumerate() {
            if let Some(p) = p {
                if (MINE..=QUENCH).contains(&p.mode) {
                    work.entry(p.face).or_default()[(p.mode - MINE) as usize] +=
                        self.units[id].alive.min(12) as u32;
                }
            }
        }
        for &i in &self.assault.hazards {
            work.entry(i).or_default();
        }
        self.assault.hazards.clear();
        for (i, [mine, counter, ignite, water]) in work {
            let w = &f.works[i];
            if !f.solid(i) {
                continue;
            }
            let tunnel = (w.tunnel.load(Relaxed) + mine).saturating_sub(2 * counter);
            let fire = (w.fire.load(Relaxed) + ignite * 2)
                .saturating_sub(water * 4 + self.weather.rain as u32 * 3)
                .min(100);
            w.fire.store(fire, Relaxed);
            w.tunnel.store(tunnel, Relaxed);
            if fire > 0 {
                self.assault.hazards.push(i)
            }
            let hp = w.state.load(Relaxed);
            let collapse = tunnel >= (f.faces[i].spec.width * 180.) as u32;
            w.state.store(
                if collapse {
                    0
                } else {
                    hp.saturating_sub(fire / 3)
                },
                Relaxed,
            );
        }
    }
}
