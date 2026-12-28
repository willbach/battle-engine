// Closed ranks occupy an oriented rectangle. Temporary corners never replace
// the player's destination. Opening ranks removes the detour on the next tick.
use crate::*;

pub(crate) struct Barrier {
    pub id: usize,
    pub moving: bool,
    pub center: Point,
    right: Point,
    forward: Point,
    half: Point,
}
fn extent(u: &Formation, s: Spec) -> Point {
    let cols = u.columns.min(u.alive).max(1);
    let rows = u.alive.max(1).div_ceil(cols);
    let gap = spacing(u, s) * 0.5;
    Point {
        x: (cols - 1) as f32 * gap + s.radius,
        z: (rows - 1) as f32 * gap + s.radius,
    }
}
pub(crate) fn barriers(w: &World) -> Vec<Barrier> {
    w.units
        .iter()
        .enumerate()
        .filter(|(_, u)| u.density == 2 && !u.routed && !u.withdrawn && u.alive > 0)
        .map(|(id, u)| {
            let forward = front(u.angle);
            Barrier {
                id,
                moving: !u.route.is_empty(),
                center: u.position,
                forward,
                right: Point {
                    x: -forward.z,
                    z: forward.x,
                },
                half: extent(u, w.specs[u.kind]),
            }
        })
        .collect()
}
impl Barrier {
    pub fn project(&self, axis: Point) -> f32 {
        self.right.dot(axis).abs() * self.half.x + self.forward.dot(axis).abs() * self.half.z
    }
    pub fn intersects(&self, a: Point, b: Point, r: f32) -> bool {
        entry(
            self.local(a),
            self.local(b),
            Point {
                x: self.half.x + r,
                z: self.half.z + r,
            },
        )
        .is_some()
    }
    fn local(&self, p: Point) -> Point {
        let d = p.sub(self.center);
        Point {
            x: d.dot(self.right),
            z: d.dot(self.forward),
        }
    }
    fn world(&self, p: Point) -> Point {
        self.center
            .add(self.right.mul(p.x))
            .add(self.forward.mul(p.z))
    }
}
fn inside(p: Point, h: Point) -> bool {
    p.x.abs() < h.x && p.z.abs() < h.z
}
// Segment entry fraction in the obstacle's local frame.
fn entry(a: Point, b: Point, h: Point) -> Option<f32> {
    let mut lo: f32 = 0.;
    let mut hi: f32 = 1.;
    for (p, q, r) in [(a.x, b.x, h.x), (a.z, b.z, h.z)] {
        if (p >= r && q >= r) || (p <= -r && q <= -r) {
            return None;
        }
        if (q - p).abs() < 0.00001 {
            continue;
        }
        let s = (-r - p) / (q - p);
        let t = (r - p) / (q - p);
        lo = lo.max(s.min(t));
        hi = hi.min(s.max(t));
    }
    (lo < hi).then_some(lo)
}
#[derive(Clone, Debug)]
pub(crate) struct Detour {
    goal: Point,
    corner: Point,
    remaining: u8,
    waiting: bool,
}

struct Space<'a> {
    blocks: &'a [Barrier],
    id: usize,
    radius: f32,
    map: usize,
    travel: Travel,
}
impl Space<'_> {
    fn allies(&self) -> impl Iterator<Item = &Barrier> {
        self.blocks
            .iter()
            .filter(|b| b.id != self.id && b.id / PER_SIDE == self.id / PER_SIDE)
    }
    fn margin(&self, b: &Barrier) -> Point {
        Point {
            x: b.half.x + self.radius,
            z: b.half.z + self.radius,
        }
    }
    fn clear(&self, from: Point, to: Point) -> bool {
        self.allies().all(|b| {
            let h = self.margin(b);
            let p = b.local(from);
            let q = b.local(to);
            // Allow a column already in the margin to move away from the ranks.
            if inside(p, h) {
                return !inside(q, b.half)
                    && ((p.x.abs() >= b.half.x && p.x * (q.x - p.x) >= 0.)
                        || (p.z.abs() >= b.half.z && p.z * (q.z - p.z) >= 0.)
                        || (inside(p, b.half) && !inside(q, h)));
            }
            entry(p, q, h).is_none()
        })
    }
    fn visible(&self, a: Point, b: Point) -> bool {
        self.clear(a, b) && navigation::clear_segment_on(self.map, a, b, self.travel)
    }
    // A* over visible corners. Retain the first turn only, since ranks may move.
    fn first_turn(&self, start: Point, goal: Point) -> Point {
        let mut points = vec![start, goal];
        for b in self.allies() {
            let h = self.margin(b);
            for x in [-h.x - 0.4, h.x + 0.4] {
                for z in [-h.z - 0.4, h.z + 0.4] {
                    let p = b.world(Point { x, z });
                    if p.x.abs() <= 158.
                        && p.z.abs() <= 158.
                        && start.dist(p) > 0.05
                        && !self.allies().any(|a| inside(a.local(p), self.margin(a)))
                    {
                        points.push(p);
                    }
                }
            }
        }
        let mut cost = vec![f32::INFINITY; points.len()];
        let mut first = vec![start; points.len()];
        let mut visited = vec![false; points.len()];
        cost[0] = 0.;
        loop {
            let Some(i) = (0..points.len())
                .filter(|&i| !visited[i] && cost[i].is_finite())
                .min_by(|&a, &b| {
                    (cost[a] + points[a].dist(goal)).total_cmp(&(cost[b] + points[b].dist(goal)))
                })
            else {
                return start;
            };
            if i == 1 {
                return first[i];
            }
            visited[i] = true;
            for (j, &p) in points.iter().enumerate().skip(1) {
                if visited[j] {
                    continue;
                }
                // Prefer keeping right when both detours have the same length.
                let side = goal.sub(start);
                let left = i == 0
                    && p.sub(start).dot(Point {
                        x: -side.z,
                        z: side.x,
                    }) < 0.;
                let d = cost[i] + points[i].dist(p) + if left { 0.01 } else { 0. };
                if d < cost[j] && self.visible(points[i], p) {
                    cost[j] = d;
                    first[j] = if i == 0 { p } else { first[i] };
                }
            }
        }
    }
}

pub(crate) fn heading(
    map: usize,
    id: usize,
    u: &mut Formation,
    s: Spec,
    goal: Point,
    blocks: &[Barrier],
) -> Point {
    let old = u.detour.take();
    if blocks.is_empty() && old.is_none() {
        return goal;
    }
    let start = u.position;
    let space = Space {
        blocks,
        id,
        radius: extent(u, s).length(),
        map,
        travel: s.into(),
    };
    if space.clear(start, goal)
        && (old.is_none()
            || navigation::clear_segment_on(map, start, goal, space.travel)
            || navigation::leaves_rock_margin(map, start, goal, space.travel.mounted)
                && space.travel.allows(map, start, goal))
    {
        return goal;
    }
    if let Some(mut cached) = old {
        if cached.remaining > 0
            && cached.goal.dist(goal) < 0.01
            && (cached.corner.dist(start) < 0.001 && cached.waiting
                || cached.corner.dist(start) > 0.05 && space.visible(start, cached.corner))
        {
            cached.remaining -= 1;
            let turn = cached.corner;
            u.detour = Some(cached);
            return turn;
        }
    }
    // Two moving columns may have orders to exchange positions. Aim
    // beyond the other column to find a side to pass, but keep the real goal.
    let mut aim = goal;
    for b in space.allies() {
        let h = space.margin(b);
        if inside(b.local(goal), h) {
            if !b.moving && inside(b.local(goal), b.half) {
                u.detour = Some(Detour {
                    goal,
                    corner: start,
                    remaining: 0,
                    waiting: true,
                });
                return start;
            }
            if b.moving {
                aim = goal.add(goal.sub(start).norm().mul(h.length() * 2.));
            }
        }
    }
    let corner = space.first_turn(start, aim);
    // Do not rebuild an unreachable graph every frame. A newly clear
    // direct path still takes effect immediately.
    let waiting = corner.dist(start) < 0.001;
    u.detour = Some(Detour {
        goal,
        corner,
        remaining: if waiting { 6 } else { 30 },
        waiting,
    });
    corner
}
// Allies can yield personal space, never their physical collision radius.
pub(crate) const MAX_SPACE: f32 = 0.55;

#[inline]
pub(crate) fn personal_space(units: &[Formation], a: usize, b: usize) -> f32 {
    if a == b {
        return if units[a].density == 2 {
            0.05
        } else {
            MAX_SPACE
        };
    }
    let blocks = |u: &Formation| u.density == 2 && u.route.is_empty();
    if a / PER_SIDE != b / PER_SIDE || blocks(&units[a]) || blocks(&units[b]) {
        MAX_SPACE
    } else if units[a].density == 0 || units[b].density == 0 {
        0.
    } else {
        0.1
    }
}
