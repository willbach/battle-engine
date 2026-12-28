// Temporary files through gaps between allied ranks, bridges and fords.
// Keep the ordered width on Formation. Only the transit targets change.
use super::*;
use crate::passage::Barrier;

#[derive(Clone, Debug)]
pub(crate) struct Crossing {
    pub files: usize,
    pub advance: f32,
    pub walls: [usize; 2],
    entry: Point,
    pub axis: Point,
    right: Point,
    length: f32,
    limit: f32,
    pitch: f32,
    assembly: Point,
    goal: Point,
    pub trail: Option<std::sync::Arc<waterways::Trail>>,
}

impl Crossing {
    // Formation IDs are below FORMATIONS. Use a separate key space for water.
    pub fn water(&self) -> bool {
        self.walls[0] == FORMATIONS
    }
    pub fn locks(&self) -> &[[usize; 2]] {
        self.trail
            .as_ref()
            .map_or_else(|| std::slice::from_ref(&self.walls), |t| t.locks.as_slice())
    }
    pub fn approaching(u: &Formation) -> bool {
        u.route.front().is_some_and(|p| p.dist(u.position) <= 34.)
            && waterways::identify(&u.route, 0).is_some()
    }
    pub fn span(id: usize, u: &Formation, s: Spec) -> Option<Self> {
        let &entry = u.route.front()?;
        // Reserve before a wide formation approaching diagonally can
        // put its outward file onto a crossing already in use.
        let reach = 24f32.max(spacing(u, s) * (u.columns.min(u.alive) - 1) as f32 * 0.5 + 14.);
        if entry.dist(u.position) > reach {
            return None;
        }
        let index = waterways::identify(&u.route, 0)?;
        let span = &scenario::spans()[index];
        let trail = (span.path.len() > 2
            || (2..u.route.len().saturating_sub(2))
                .any(|k| waterways::identify(&u.route, k).is_some()))
        .then(|| std::sync::Arc::new(waterways::Trail::new(&u.route, id / PER_SIDE)));
        let exit = trail.as_ref().map_or(u.route[1], |t| t.end);
        let pitch = spacing(u, s);
        let width = u.columns.min(u.alive);
        let limit = if trail.is_some() {
            0.
        } else {
            (span.half - s.radius - 0.05).max(0.)
        };
        let files = width.min(1 + (2. * limit / pitch).floor() as usize);
        let axis = u.route[1].sub(entry).norm();
        let right = Point {
            x: -axis.z,
            z: axis.x,
        };
        let depth = (u.alive.div_ceil(width) - 1) as f32 * pitch * 0.5;
        let assembly = exit.add(trail.as_ref().map_or(axis, |t| t.out).mul(depth + 5.));
        return Some(Self {
            entry,
            axis,
            right,
            files,
            limit,
            pitch,
            assembly,
            goal: entry,
            advance: 0.,
            length: trail.as_ref().map_or(entry.dist(exit), |t| t.length),
            trail,
            walls: [FORMATIONS, index * 2 + id / PER_SIDE],
        });
    }

    pub fn find(
        map: usize,
        id: usize,
        u: &Formation,
        s: Spec,
        goal: Point,
        blocks: &[Barrier],
    ) -> Option<Self> {
        let start = u.position;
        let axis = goal.sub(start).norm();
        let right = Point {
            x: -axis.z,
            z: axis.x,
        };
        let pitch = spacing(u, s);
        let width = u.columns.min(u.alive);
        if width < 2 {
            return None;
        }
        let half = (width - 1) as f32 * pitch * 0.5 + s.radius;
        let depth = (u.alive.div_ceil(width) - 1) as f32 * pitch * 0.5 + s.radius;
        let clearance = s.radius + 0.22;
        let mut best = None;
        let mut nearest = f32::INFINITY;
        let eligible = |b: &&Barrier| b.id != id && b.id / PER_SIDE == id / PER_SIDE && !b.moving;
        for a in blocks.iter().filter(eligible) {
            let left = a.center.sub(start).dot(right) + a.project(right);
            if left.abs() > half {
                continue;
            }
            let az = a.center.sub(start).dot(axis);
            let ad = a.project(axis);
            if az - ad < clearance || az - ad > nearest {
                continue;
            }
            for b in blocks.iter().filter(eligible) {
                let edge = b.center.sub(start).dot(right) - b.project(right);
                let gap = edge - left;
                if edge.abs() > half || gap < 2. * clearance || gap >= 2. * half {
                    continue;
                }
                let bz = b.center.sub(start).dot(axis);
                let bd = b.project(axis);
                if (az - bz).abs() >= ad + bd {
                    continue;
                }
                let begin = (az - ad).min(bz - bd) - clearance;
                let end = (az + ad).max(bz + bd) + clearance;
                if begin < 0. || begin >= nearest || end + depth + 3. >= goal.dist(start) {
                    continue;
                }
                let files = 1 + ((gap - 2. * clearance) / pitch).floor() as usize;
                let offset = (edge + left) * 0.5;
                let entry = start.add(axis.mul(begin)).add(right.mul(offset));
                let exit = entry.add(axis.mul(end - begin));
                let assembly = exit.add(axis.mul(depth + 3.));

                if !navigation::clear_segment_on(map, start, entry, s)
                    || !navigation::clear_segment_on(map, entry, assembly, s)
                    || !navigation::clear_segment_on(map, assembly, goal, s)
                {
                    continue;
                }
                let crossing = Self {
                    files,
                    advance: 0.,
                    walls: [a.id.min(b.id), a.id.max(b.id)],
                    entry,
                    axis,
                    right,
                    length: end - begin,
                    limit: gap * 0.5 - s.radius,
                    pitch,
                    assembly,
                    goal,
                    trail: None,
                };
                if crossing.open(id, blocks)
                    && !blocks.iter().any(|b| {
                        b.id != id
                            && b.id / PER_SIDE == id / PER_SIDE
                            && !crossing.walls.contains(&b.id)
                            && b.intersects(start, entry, clearance)
                    })
                {
                    best = Some(crossing);
                    nearest = begin;
                }
            }
        }
        best
    }
    pub fn open(&self, id: usize, blocks: &[Barrier]) -> bool {
        if self.water() {
            return true;
        }
        let mut found = 0;
        for b in blocks {
            if b.id == id || b.id / PER_SIDE != id / PER_SIDE {
                continue;
            }
            if self.walls.contains(&b.id) {
                if b.moving
                    || (b.center.sub(self.entry).dot(self.right).abs() - b.project(self.right))
                        < self.limit + 0.01
                {
                    return false;
                }
                found += 1;
            } else if b.intersects(self.entry, self.assembly, self.limit + 0.5) {
                return false;
            }
        }
        found == 2
    }
    fn along(&self, p: Point) -> f32 {
        self.trail
            .as_ref()
            .map_or_else(|| p.sub(self.entry).dot(self.axis), |t| t.along(p))
    }
    pub fn done(&self, soldiers: &[Soldier]) -> bool {
        soldiers
            .iter()
            .filter(|s| s.active())
            .all(|s| self.along(s.p) > self.length)
    }
    pub fn heading(&self, p: Point) -> Point {
        if let Some(t) = &self.trail {
            let z = t.along(p);
            if z < -0.01 || z < 0.01 && p.dist(self.entry) > 0.01 {
                return self.entry;
            }
            if z < self.length - 0.01 {
                return t.next(z);
            }
            return self.assembly;
        }
        if self.along(p) < -0.1 || (self.water() && self.along(p) < 0.1 && p.dist(self.entry) > 0.1)
        {
            self.entry
        } else {
            self.assembly
        }
    }
    pub fn matches(&self, goal: Point) -> bool {
        self.goal.dist(goal) < 0.05
    }
    // Sort only the approaching files. A soldier delayed by other traffic
    // must not hold up an entire lane of soldiers already at the bank.
    pub fn queue(&self, soldiers: &[Soldier], order: &mut [usize; PER_UNIT]) {
        let mut keys = [(0usize, 0f32, 0usize); PER_UNIT];
        let mut n = 0;
        for (rank, s) in soldiers.iter().filter(|s| s.active()).enumerate() {
            if self.along(s.p) >= 0. {
                continue;
            }
            let lane = rank % self.files;
            let x = (lane as f32 - (self.files - 1) as f32 * 0.5) * self.pitch;
            keys[n] = (lane, s.p.dist(self.entry.add(self.right.mul(x))), rank);
            n += 1;
        }
        keys[..n].sort_unstable_by(|a, b| {
            a.0.cmp(&b.0)
                .then_with(|| a.1.total_cmp(&b.1))
                .then(a.2.cmp(&b.2))
        });
        let mut first = 0;
        for i in 0..n {
            if i > 0 && keys[i - 1].0 != keys[i].0 {
                first = i;
            }
            order[keys[i].2] = i - first;
        }
    }
    pub fn target(
        &self,
        u: &Formation,
        rank: usize,
        pos: Point,
        slot: Point,
        pending: &[usize; PER_UNIT],
    ) -> Point {
        let z = self.along(pos);
        if z > self.length {
            return slot;
        }
        let cols = u.columns.min(u.alive);
        if self.water() {
            let lane = rank % self.files;
            let offset = (lane as f32 - (self.files - 1) as f32 * 0.5) * self.pitch;
            let progress = self.along(u.position) + self.advance;
            // Do not march a long column backwards to form up outside the map.
            let mut goal = progress.max(z.min(-1.));
            if z < 0. {
                // Admit one soldier per file at a time. Leave the mouth clear so
                // two soldiers cannot wedge each other against opposite corners.
                let ahead = pending[rank];
                if ahead > 0 {
                    goal = goal.min(-(ahead.min(6) as f32 + 0.5) * self.pitch);
                } else if (pos.sub(self.entry).dot(self.right) - offset).abs() > self.pitch * 0.4 {
                    goal = goal.min(0.65);
                }
            }
            if let Some(t) = &self.trail {
                return t.at(goal.min(z.max(0.) + 1.));
            }
            return self
                .entry
                .add(self.right.mul(offset))
                .add(self.axis.mul(goal));
        }
        let lane = (rank % cols) * self.files / cols;
        let x = (lane as f32 - (self.files - 1) as f32 * 0.5) * self.pitch;
        let group = cols.div_ceil(self.files);
        let first = (lane * cols).div_ceil(self.files);
        let row = rank / cols * group + rank % cols - first;
        let rows = u.alive.div_ceil(cols);
        let lead = ((rows - 1) as f32 * 0.5 - row as f32) * self.pitch;
        let goal = self.along(u.position) + self.advance + lead;
        // Hold later files in the approach area until their place opens.
        let mut ahead = goal.max(z.min(-0.1));
        if z < 0. && (pos.sub(self.entry).dot(self.right) - x).abs() > self.pitch * 0.48 {
            ahead = ahead.min(0.25);
        }
        self.entry.add(self.right.mul(x)).add(self.axis.mul(ahead))
    }
    // Collision corrections must not push an outer file into closed ranks.
    pub fn constrain(&self, old: Point, p: Point) -> Point {
        let z = self.along(p);
        if let Some(t) = &self.trail {
            let prev = t.along(old);
            if prev > self.length {
                return if z <= self.length { old } else { p };
            }
            if prev < 0. {
                if z < 0. {
                    return p;
                }
                // A fast rider can move more than half a metre in one tick.
                // Only lateral error matters when admitting the next file.
                if p.sub(self.entry).dot(self.right).abs() > 0.12 {
                    return p.sub(self.axis.mul(p.sub(self.entry).dot(self.axis) + 0.01));
                }
            }
            return t.at(z.clamp(prev - old.dist(p), prev + old.dist(p)));
        }
        if z < 0. || z > self.length {
            return p;
        }
        let x = p.sub(self.entry).dot(self.right);
        if x.abs() <= self.limit {
            return p;
        }
        let previous = self.along(old);
        if self.water() && previous > self.length {
            return p.add(self.axis.mul(self.length + 0.01 - z));
        }
        // On a single-file bridge the allowed lateral offset may be zero.
        // Centre a nearly aligned step instead of demanding exact equality.
        if previous < 0. && (!self.water() || x.abs() > self.limit + 0.08) {
            return p.sub(self.axis.mul(z + 0.01));
        }
        p.add(self.right.mul(x.clamp(-self.limit, self.limit) - x))
    }
}
