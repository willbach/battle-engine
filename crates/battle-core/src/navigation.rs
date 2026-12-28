use crate::{obstacles, Point, Travel};
use std::collections::VecDeque;
fn cell(p: Point) -> usize {
    let x = ((p.x + 160.) / 5.).floor().clamp(0., 63.) as usize;
    let z = ((p.z + 160.) / 5.).floor().clamp(0., 63.) as usize;
    z * 64 + x
}
fn center(i: usize) -> Point {
    Point {
        x: (i % 64) as f32 * 5. - 157.5,
        z: (i / 64) as f32 * 5. - 157.5,
    }
}
#[cfg(test)]
pub(crate) fn blocked(p: Point) -> bool {
    blocked_on(0, p)
}
pub(crate) fn blocked_on(map: usize, p: Point) -> bool {
    obstacles(map)
        .iter()
        .any(|&(x, z, r)| p.dist(Point { x, z }) < r + 18.)
}
// Exact circle clearance prevents shortcuts from cutting through rock margins.
#[cfg(test)]
pub(crate) fn clear_segment(from: Point, to: Point) -> bool {
    clear_segment_for(from, to, false)
}
#[cfg(test)]
pub(crate) fn clear_segment_for(from: Point, to: Point, cavalry: bool) -> bool {
    clear_segment_on(0, from, to, cavalry)
}
// A stale formation detour must not block the first outward waypoint
// from a rock clearance margin. Keep the physical rock and other margins solid.
pub(crate) fn leaves_rock_margin(map: usize, from: Point, to: Point, cavalry: bool) -> bool {
    if cavalry || !blocked_on(map, from) || blocked_on(map, to) {
        return false;
    }
    let delta = to.sub(from);
    obstacles(map).iter().all(|&(x, z, r)| {
        let offset = from.sub(Point { x, z });
        if offset.length() < r + 18. {
            offset.length() >= r && offset.dot(delta) > 0.
        } else {
            let t = (-offset.dot(delta) / delta.dot(delta).max(0.0001)).clamp(0., 1.);
            offset.add(delta.mul(t)).length() >= r + 18.
        }
    })
}
pub(crate) fn clear_segment_on(
    map: usize,
    from: Point,
    to: Point,
    travel: impl Into<Travel>,
) -> bool {
    let travel = travel.into();
    if !travel.allows(map, from, to) {
        return false;
    }
    let cavalry = travel.mounted;
    let delta = to.sub(from);
    if crate::scenario::ACTIVE {
        // Narrow rails can fit between two samples.
        if crate::scenario::forts().is_some_and(|f| f.stops(from, to, cavalry)) {
            return false;
        }
        let n = (delta.length() * 2.).ceil().max(1.) as usize;
        return (0..=n).all(|i| {
            crate::scenario::speed(from.add(delta.mul(i as f32 / n as f32)), cavalry) > 0.
        });
    }
    let length2 = delta.dot(delta);
    obstacles(map).iter().all(|&(x, z, r)| {
        let center = Point { x, z };
        let t = if length2 > 0.0001 {
            center.sub(from).dot(delta) / length2
        } else {
            0.
        };
        let nearest = from.add(delta.mul(t.clamp(0., 1.)));
        nearest.dist(center) >= r + 18.
    }) && (!cavalry
        || crate::terrain::patches(map)
            .filter(|p| crate::terrain::MAP.types[p.kind].blocked_cavalry)
            .all(|p| {
                let center = Point { x: p.x, z: p.z };
                let t = if length2 > 0.0001 {
                    center.sub(from).dot(delta) / length2
                } else {
                    0.
                };
                from.add(delta.mul(t.clamp(0., 1.))).dist(center) >= p.radius + 18.
            }))
}
#[cfg(test)]
pub(crate) fn route(from: Point, to: Point) -> VecDeque<Point> {
    route_for(from, to, false)
}
#[cfg(test)]
pub(crate) fn route_for(from: Point, to: Point, cavalry: bool) -> VecDeque<Point> {
    route_on(0, from, to, cavalry)
}
pub(crate) fn route_on(
    map: usize,
    from: Point,
    to: Point,
    travel: impl Into<Travel>,
) -> VecDeque<Point> {
    let travel = travel.into();
    let cavalry = travel.mounted;
    if crate::scenario::ACTIVE && crate::scenario::speed(to, cavalry) == 0. {
        return VecDeque::new();
    }
    if let Some(path) = crate::waterways::route(map, from, to, travel) {
        return path;
    }
    let blocked = |p| {
        (crate::scenario::ACTIVE && crate::scenario::speed(p, cavalry) == 0.)
            || blocked_on(map, p)
            || (cavalry && crate::terrain::forbidden_on(map, p, 18.))
    };
    let clear_segment = |a, b| clear_segment_on(map, a, b, travel);
    if clear_segment(from, to) {
        return VecDeque::from([to]);
    }
    let original_start = cell(from);
    let start = if blocked(center(original_start)) {
        (0..4096)
            .filter(|&i| !blocked(center(i)))
            .min_by(|&a, &b| center(a).dist(from).total_cmp(&center(b).dist(from)))
            .unwrap_or(original_start)
    } else {
        original_start
    };
    let mut end = cell(to);
    if blocked(center(end)) {
        end = (0..4096)
            .filter(|&i| !blocked(center(i)))
            .min_by(|&a, &b| center(a).dist(to).total_cmp(&center(b).dist(to)))
            .unwrap_or(original_start);
    }
    let mut previous = vec![usize::MAX; 4096];
    let mut cost = vec![u32::MAX; 4096];
    let mut open = std::collections::BinaryHeap::new();
    cost[start] = 0;
    previous[start] = start;
    open.push(std::cmp::Reverse((0u32, start)));
    while let Some(std::cmp::Reverse((distance, i))) = open.pop() {
        if distance != cost[i] {
            continue;
        }
        if i == end {
            break;
        }
        let x = (i % 64) as i32;
        let z = (i / 64) as i32;
        for (dx, dz) in [
            (1, 0),
            (-1, 0),
            (0, 1),
            (0, -1),
            (1, 1),
            (1, -1),
            (-1, 1),
            (-1, -1),
        ] {
            let nx = x + dx;
            let nz = z + dz;
            if !(0..64).contains(&nx) || !(0..64).contains(&nz) {
                continue;
            }
            let n = nz as usize * 64 + nx as usize;
            let next = distance + if dx != 0 && dz != 0 { 1414 } else { 1000 };
            if next < cost[n] && clear_segment(center(i), center(n)) {
                cost[n] = next;
                previous[n] = i;
                open.push(std::cmp::Reverse((next, n)));
            }
        }
    }
    if previous[end] == usize::MAX {
        return VecDeque::new();
    }
    let mut points = vec![center(end)];
    let mut n = end;
    while n != start {
        n = previous[n];
        points.push(center(n));
    }
    points.reverse();
    if !blocked(to) && clear_segment(center(end), to) {
        points.push(to);
    } else if !travel.allows(map, center(end), to) {
        return VecDeque::new();
    }
    // Follow the furthest visible waypoint, not each search-grid cell.
    let mut result = VecDeque::new();
    let mut anchor = from;
    let mut index = 0;
    if blocked(from) {
        result.push_back(center(start));
        anchor = center(start);
        index = 1;
    }
    while index < points.len() {
        let Some(next) = (index..points.len())
            .rev()
            .find(|&j| clear_segment(anchor, points[j]))
        else {
            return VecDeque::new();
        };
        anchor = points[next];
        result.push_back(anchor);
        index = next + 1;
    }
    result
}
