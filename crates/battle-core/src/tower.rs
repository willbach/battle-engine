// Plan once at issue time. Search a 2 m grid only when a straight approach fails.
// Test the complete wheeled base, not just the centre of its crew.
use super::*;
use std::cmp::Reverse;
use std::collections::{BinaryHeap, VecDeque};
const N: usize = 161;
fn tile(i: usize) -> Point {
    Point {
        x: (i % N) as f32 * 2. - 160.,
        z: (i / N) as f32 * 2. - 160.,
    }
}
fn index(p: Point) -> usize {
    ((p.z + 160.) * 0.5).round() as usize * N + ((p.x + 160.) * 0.5).round() as usize
}
fn clear(p: Point) -> bool {
    if p.x.abs() > 157. || p.z.abs() > 157. {
        return false;
    }
    let level = ground(p);
    for x in -2..=2 {
        for z in -2..=2 {
            let foot = p.add(Point {
                x: x as f32,
                z: z as f32,
            });
            if scenario::speed(foot, false) <= 0.
                || scenario::ford(foot)
                || (ground(foot) - level).abs() > 0.65
            {
                return false;
            }
        }
    }
    true
}
pub(super) fn corridor(a: Point, b: Point) -> bool {
    let n = (a.dist(b) * 2.).ceil().max(1.) as usize;
    (0..=n).all(|i| clear(a.add(b.sub(a).mul(i as f32 / n as f32))))
}
pub(super) fn route(start: Point, end: Point, section: Face) -> Option<VecDeque<Point>> {
    if !clear(start) || !clear(end) {
        return None;
    }
    if corridor(start, end) {
        return Some([end].into());
    }
    let source = index(start);
    if !corridor(start, tile(source)) {
        return None;
    }
    let mut queue = BinaryHeap::new();
    let mut cost = vec![u32::MAX; N * N];
    let mut prev = vec![0usize; N * N];
    cost[source] = 0;
    queue.push(Reverse((0, 0, source)));
    while let Some(Reverse((_, g, i))) = queue.pop() {
        if cost[i] != g {
            continue;
        }
        let p = tile(i);
        if p.dist(end) < 4. && corridor(p, end) {
            let mut path = VecDeque::from([end]);
            let mut at = i;
            while at != source {
                path.push_front(tile(at));
                at = prev[at]
            }
            if !corridor(start, path[0]) {
                path.push_front(tile(source))
            }
            return Some(path);
        }
        for (dx, dz) in [
            (0, 1),
            (0, -1),
            (1, 0),
            (-1, 0),
            (1, 1),
            (1, -1),
            (-1, 1),
            (-1, -1),
        ] {
            let q = p.add(Point {
                x: dx as f32 * 2.,
                z: dz as f32 * 2.,
            });
            if q.x.abs() > 157. || q.z.abs() > 157. || q.sub(section.a).dot(section.normal) >= 0. {
                continue;
            }
            let j = index(q);
            let next = g + if dx * dz == 0 { 10 } else { 14 };
            if next >= cost[j] || !corridor(p, q) {
                continue;
            }
            prev[j] = i;
            cost[j] = next;
            queue.push(Reverse((next + (q.dist(end) * 4.9) as u32, next, j)));
        }
    }
    None
}
