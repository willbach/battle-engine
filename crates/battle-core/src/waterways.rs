// Compile connected bridge decks and fords once, after depth classification.
// A pair of bank waypoints makes even a crossing narrower than a routing cell visible.
use super::*;
#[derive(Clone, Debug)]
pub(crate) struct Span {
    pub a: Point,
    pub b: Point,
    pub half: f32,
    pub path: Vec<Point>,
    regions: [usize; 2],
}
// Use bridge cells alone. A neighbouring ford can be a landing, but it
// cannot merge two separate decks. The empty border prevents row wrap.
fn valid_bridges(rows: &[String]) -> bool {
    const W: usize = 323;
    let mut grid = vec![0u8; W * W];
    let mut seeds = Vec::new();
    for (z, row) in rows.iter().enumerate() {
        for (x, c) in row.bytes().enumerate() {
            let i = (z + 1) * W + x + 1;
            grid[i] = match c {
                b'b' => {
                    seeds.push(i);
                    1
                }
                b'w' | b'a' | b'e' => 0,
                _ => 2,
            };
        }
    }
    let ring = |i: usize| {
        [
            i - W,
            i - W + 1,
            i + 1,
            i + W + 1,
            i + W,
            i + W - 1,
            i - 1,
            i - W - 1,
        ]
    };
    for seed in seeds {
        if grid[seed] != 1 {
            continue;
        }
        let mut deck = vec![seed];
        grid[seed] = 3;
        let mut banks = std::collections::BTreeSet::new();
        let mut k = 0;
        while k < deck.len() {
            for j in ring(deck[k]).into_iter().step_by(2) {
                match grid[j] {
                    1 => {
                        grid[j] = 3;
                        deck.push(j);
                    }
                    2 => {
                        banks.insert(j);
                    }
                    _ => (),
                }
            }
            k += 1;
        }
        let mut ends = 0;
        while let Some(seed) = banks.pop_first() {
            ends += 1;
            if ends > 2 {
                return false;
            }
            let mut queue = vec![seed];
            while let Some(i) = queue.pop() {
                for j in ring(i) {
                    if banks.remove(&j) {
                        queue.push(j);
                    }
                }
            }
        }
        if ends != 2 {
            return false;
        }
        // Thin wide decks before checking for junctions and split/rejoin loops.
        let mut remove = Vec::new();
        loop {
            let mut changed = false;
            for pass in 0..2 {
                for &i in &deck {
                    if grid[i] != 3 {
                        continue;
                    }
                    let r = ring(i).map(|j| grid[j] == 3);
                    let count = r.iter().filter(|&&b| b).count();
                    if !(2..=6).contains(&count)
                        || (0..8).filter(|&n| r[n] && !r[(n + 1) % 8]).count() != 1
                    {
                        continue;
                    }
                    let [n, _, e, _, s, _, w, _] = r;
                    if if pass == 0 {
                        e && s && (n || w)
                    } else {
                        n && w && (e || s)
                    } {
                        continue;
                    }
                    remove.push(i);
                }
                changed |= !remove.is_empty();
                for i in remove.drain(..) {
                    grid[i] = 0;
                }
            }
            if !changed {
                break;
            }
        }
        let mut tips = 0;
        let mut cells = 0;
        for &i in &deck {
            if grid[i] != 3 {
                continue;
            }
            cells += 1;
            let r = ring(i).map(|j| grid[j] == 3);
            let degree = (0..8)
                .filter(|&n| r[n] && (n % 2 == 0 || (!r[n - 1] && !r[(n + 1) % 8])))
                .count();
            if degree > 2 {
                return false;
            }
            if degree == 1 {
                tips += 1;
            }
        }
        if cells > 1 && tips != 2 {
            return false;
        }
        for i in deck {
            grid[i] = 0;
        }
    }
    true
}

pub fn survey(rows: &[String]) -> Option<Vec<Span>> {
    if rows.iter().any(|r| r.contains('b')) && !valid_bridges(rows) {
        return None;
    }
    let mut spans = Vec::new();
    let mut workspace = Survey::new();
    let mut visited = vec![false; 321 * 321];
    let surface = |i: usize| rows[i / 321].as_bytes()[i % 321];
    for seed in 0..visited.len() {
        if visited[seed] || !matches!(surface(seed), b'b' | b'v') {
            continue;
        }
        let mut deck = vec![seed];
        visited[seed] = true;
        let mut shore = Vec::new();
        let mut banks = Vec::new();
        let mut k = 0;
        while k < deck.len() {
            let i = deck[k];
            k += 1;
            let x = (i % 321) as i32;
            let z = (i / 321) as i32;
            for (dx, dz) in [(0, 1), (1, 0), (0, -1), (-1, 0)] {
                let (u, v) = (x + dx, z + dz);
                if !(0..321).contains(&u) || !(0..321).contains(&v) {
                    continue;
                }
                let j = (v * 321 + u) as usize;
                let p = Point {
                    x: u as f32 - 160.,
                    z: v as f32 - 160.,
                };
                match surface(j) {
                    b'b' | b'v' => {
                        if !visited[j] {
                            visited[j] = true;
                            deck.push(j)
                        }
                    }
                    b'w' | b'a' | b'e' => shore.push(p),
                    _ => banks.push(p),
                }
            }
        }
        if banks.len() < 2 || shore.len() < 2 {
            continue;
        }
        let mean = banks
            .iter()
            .fold(Point::default(), |acc, &p| acc.add(p))
            .mul(1. / banks.len() as f32);
        // The major axis of the two banks also handles diagonal rasterised bridges.
        let (mut xx, mut zz, mut xz) = (0., 0., 0.);
        for &p in &banks {
            let d = p.sub(mean);
            xx += d.x * d.x;
            zz += d.z * d.z;
            xz += d.x * d.z;
        }
        // A wide, short ford can have more spread across the bank than
        // between banks. Straight water edges provide the exact axis there.
        let straight = |project: fn(Point) -> f32| {
            let lo = shore
                .iter()
                .copied()
                .map(project)
                .fold(f32::INFINITY, f32::min);
            let hi = shore
                .iter()
                .copied()
                .map(project)
                .fold(f32::NEG_INFINITY, f32::max);
            hi - lo >= 2. && shore.iter().all(|&p| project(p) == lo || project(p) == hi)
        };
        let axis = if straight(|p| p.x) {
            Point { x: 0., z: 1. }
        } else if straight(|p| p.z) {
            Point { x: 1., z: 0. }
        } else {
            let angle = (2. * xz).atan2(xx - zz) * 0.5;
            Point {
                x: angle.cos(),
                z: angle.sin(),
            }
        };
        let right = Point {
            x: -axis.z,
            z: axis.x,
        };
        let (mut start, mut end) = (0f32, 0f32);
        for &i in &deck {
            let d = Point {
                x: (i % 321) as f32 - 160.,
                z: (i / 321) as f32 - 160.,
            }
            .sub(mean)
            .dot(axis);
            start = start.min(d);
            end = end.max(d);
        }
        let mut lo = f32::NEG_INFINITY;
        let mut hi = f32::INFINITY;
        for p in shore {
            let t = p.sub(mean).dot(right);
            if t < 0. {
                lo = lo.max(t)
            } else {
                hi = hi.min(t)
            }
        }
        let half = (hi - lo - right.x.abs() - right.z.abs()) * 0.5;
        let center = mean.add(right.mul((hi + lo) * 0.5));
        let a = center.add(axis.mul(start - 3.));
        let b = center.add(axis.mul(end + 3.));
        if (0.45..=50.).contains(&half)
            && line(a, b, |p| {
                cell(p).is_some_and(|i| !matches!(surface(i), b'w' | b'a' | b'e'))
            })
        {
            spans.push(Span {
                a,
                b,
                half,
                path: vec![a, b],
                regions: [0; 2],
            });
        } else if let Some(span) = workspace.bend(&deck, &banks) {
            spans.push(span);
        }
    }
    // Label land once. Avoid searching for an island detour between
    // endpoints that are on disconnected shores.
    if spans.len() > 1 {
        let mut labels = vec![0usize; 321 * 321];
        let mut label = 0;
        for span in &mut spans {
            for (end, p) in [span.a, span.b].into_iter().enumerate() {
                let Some(i) = cell(p) else { continue };
                if labels[i] == 0 {
                    label += 1;
                    labels[i] = label;
                    let mut q = VecDeque::from([i]);
                    while let Some(k) = q.pop_front() {
                        for j in neighbors(k) {
                            if labels[j] == 0
                                && !matches!(surface(j), b'w' | b'b' | b'v' | b'x' | b'h' | b'l')
                            {
                                labels[j] = label;
                                q.push_back(j);
                            }
                        }
                    }
                }
                span.regions[end] = labels[i];
            }
        }
    }
    Some(spans)
}

fn cell(p: Point) -> Option<usize> {
    let (x, z) = (p.x.round() as i32 + 160, p.z.round() as i32 + 160);
    ((0..321).contains(&x) && (0..321).contains(&z)).then(|| (x + 321 * z) as usize)
}
fn point(i: usize) -> Point {
    Point {
        x: (i % 321) as f32 - 160.,
        z: (i / 321) as f32 - 160.,
    }
}
// Walk the cell boundaries exactly. Fixed-distance samples miss short
// diagonals through an impassable corner and can strand a slow column.
pub(crate) fn line(a: Point, b: Point, mut ok: impl FnMut(Point) -> bool) -> bool {
    if !ok(a) || !ok(b) {
        return false;
    }
    let delta = b.sub(a);
    let edge = |x: f32, d: f32| {
        if d.abs() < 1e-6 {
            (f32::INFINITY, f32::INFINITY)
        } else {
            ((x.round() + 0.5 * d.signum() - x) / d, 1. / d.abs())
        }
    };
    let (mut x, dx) = edge(a.x, delta.x);
    let (mut z, dz) = edge(a.z, delta.z);
    let mut last = 0.;
    loop {
        let next = x.min(z).min(1.);
        if next > last && !ok(a.add(delta.mul((last + next) * 0.5))) {
            return false;
        }
        if next >= 1. {
            return true;
        }
        if (x - z).abs() < 1e-5 {
            let p = a.add(delta.mul(next));
            let offset = Point {
                x: 0.01 * delta.x.signum(),
                z: -0.01 * delta.z.signum(),
            };
            if !ok(p.add(offset)) || !ok(p.sub(offset)) {
                return false;
            }
        }
        if x <= next {
            x += dx;
        }
        if z <= next {
            z += dz;
        }
        last = next;
    }
}
fn neighbors(i: usize) -> impl Iterator<Item = usize> {
    let (x, z) = (i % 321, i / 321);
    [i.wrapping_sub(1), i + 1, i.wrapping_sub(321), i + 321]
        .into_iter()
        .zip([x > 0, x < 320, z > 0, z < 320])
        .filter_map(|(j, valid)| valid.then_some(j))
}
// Work arrays are reused between connected components. Prefer the middle
// of the deck to the shorter but unsafe inside edge of a bend.
#[derive(Default)]
struct Survey {
    deck: Vec<bool>,
    bank: Vec<bool>,
    margin: Vec<u32>,
    cost: Vec<u32>,
    prev: Vec<usize>,
}
impl Survey {
    fn new() -> Self {
        Self::default()
    }
    fn bend(&mut self, deck: &[usize], banks: &[Point]) -> Option<Span> {
        const N: usize = 321 * 321;
        self.deck.resize(N, false);
        self.bank.resize(N, false);
        self.margin.resize(N, 0);
        self.cost.resize(N, u32::MAX);
        self.prev.resize(N, 0);
        for &i in deck {
            self.deck[i] = true;
            self.margin[i] = 0;
            self.cost[i] = u32::MAX;
        }
        for &p in banks {
            self.bank[cell(p)?] = true;
        }
        let result = self.trace(deck);
        for &i in deck {
            self.deck[i] = false;
        }
        for &p in banks {
            self.bank[cell(p)?] = false;
        }
        result
    }
    fn trace(&mut self, deck: &[usize]) -> Option<Span> {
        let mut mouths = std::collections::BTreeMap::new();
        let mut queue = VecDeque::new();
        for &i in deck {
            for j in neighbors(i) {
                if self.bank[j] {
                    let normal = mouths.entry(i).or_insert(Point::default());
                    *normal = normal.add(point(j).sub(point(i)));
                } else if !self.deck[j] && self.margin[i] == 0 {
                    self.margin[i] = 1;
                    queue.push_back(i);
                }
            }
        }
        let mut ends = Vec::new();
        while let Some((&seed, _)) = mouths.first_key_value() {
            let mut group = vec![seed];
            let mut k = 0;
            let mut normal = mouths.remove(&seed)?;
            while k < group.len() {
                let i = group[k];
                k += 1;
                for dx in -1..=1 {
                    for dz in -1..=1 {
                        if let Some(j) = cell(point(i).add(Point {
                            x: dx as f32,
                            z: dz as f32,
                        })) {
                            if let Some(n) = mouths.remove(&j) {
                                normal = normal.add(n);
                                group.push(j);
                            }
                        }
                    }
                }
            }
            let mean = group
                .iter()
                .fold(Point::default(), |p, &i| p.add(point(i)))
                .mul(1. / group.len() as f32);
            let mid = *group
                .iter()
                .min_by(|&&i, &&j| point(i).dist(mean).total_cmp(&point(j).dist(mean)))?;
            let outward = neighbors(mid)
                .filter(|&j| self.bank[j])
                .map(|j| point(j).sub(point(mid)))
                .max_by(|a, b| a.dot(normal).total_cmp(&b.dot(normal)))?;
            ends.push((mid, outward));
        }
        if ends.len() != 2 {
            return None;
        }
        while let Some(i) = queue.pop_front() {
            for j in neighbors(i) {
                if self.deck[j] && self.margin[j] == 0 {
                    self.margin[j] = self.margin[i] + 1;
                    queue.push_back(j);
                }
            }
        }
        let (a, na) = ends[0];
        let (b, nb) = ends[1];
        let mut heap = std::collections::BinaryHeap::new();
        heap.push(std::cmp::Reverse((0u32, a)));
        self.cost[a] = 0;
        while let Some(std::cmp::Reverse((cost, i))) = heap.pop() {
            if i == b {
                break;
            }
            if cost != self.cost[i] {
                continue;
            }
            for j in neighbors(i) {
                if !self.deck[j] {
                    continue;
                }
                let next = cost + 10 + 60 / self.margin[j].max(1);
                if next < self.cost[j] {
                    self.cost[j] = next;
                    self.prev[j] = i;
                    heap.push(std::cmp::Reverse((next, j)));
                }
            }
        }
        if self.cost[b] == u32::MAX {
            return None;
        }
        let mut cells = vec![b];
        while *cells.last()? != a {
            cells.push(self.prev[*cells.last()?]);
        }
        cells.reverse();
        let start = point(a).add(na.mul(3.));
        let end = point(b).add(nb.mul(3.));
        let mut path = vec![start, point(a)];
        let mut k = 0;
        while k + 1 < cells.len() {
            // Bound smoothing work on long winding channels.
            let j = (k + 1..=(k + 24).min(cells.len() - 1)).rev().find(|&j| {
                line(point(cells[k]), point(cells[j]), |p| {
                    cell(p).is_some_and(|i| self.deck[i])
                })
            })?;
            path.push(point(cells[j]));
            k = j;
        }
        path.push(end);
        Some(Span {
            a: start,
            b: end,
            half: 0.5,
            path,
            regions: [0; 2],
        })
    }
}

fn land(a: Point, b: Point, travel: Travel) -> bool {
    let mounted = travel.mounted;
    if !travel.allows(0, a, b) {
        return false;
    }
    let clear =
        |p| !matches!(scenario::surface(p), b'b' | b'v') && scenario::speed(p, mounted) > 0.;
    clear(a)
        && clear(b)
        && line(a, b, clear)
        && !scenario::forts().is_some_and(|f| f.stops(a, b, mounted))
}
// A concave island or an obstacle can require several dry waypoints.
// Search metre cells only when the direct shore-to-shore link is blocked.
fn detour(a: Point, b: Point, travel: Travel) -> Option<Vec<Point>> {
    let start = cell(a)?;
    let end = cell(b)?;
    let mut prev = vec![usize::MAX; 321 * 321];
    let mut q = VecDeque::from([start]);
    prev[start] = start;
    while let Some(i) = q.pop_front() {
        if i == end {
            break;
        }
        for j in neighbors(i) {
            if prev[j] == usize::MAX && land(point(i), point(j), travel) {
                prev[j] = i;
                q.push_back(j);
            }
        }
    }
    if prev[end] == usize::MAX {
        return None;
    }
    let mut path = vec![b];
    let mut k = end;
    while k != start {
        path.push(point(k));
        k = prev[k];
    }
    path.push(point(start));
    path.push(a);
    let mut i = path.len() - 1;
    let mut result = vec![a];
    while i > 0 {
        i = (i.saturating_sub(32)..i).find(|&j| land(path[i], path[j], travel))?;
        result.push(path[i]);
    }
    Some(result)
}
// Each node is a directed span. Dry links cannot silently skip another
// crossing, even if the line between two portals happens to be walkable.
pub fn route(map: usize, from: Point, to: Point, travel: Travel) -> Option<VecDeque<Point>> {
    let spans = scenario::spans();
    if spans.is_empty() || land(from, to, travel) {
        return None;
    }
    let ends = |i: usize| {
        let s = &spans[i / 2];
        if i % 2 == 0 {
            (s.a, s.b)
        } else {
            (s.b, s.a)
        }
    };
    let lengths: Vec<f32> = (0..spans.len() * 2)
        .map(|i| {
            let s = &spans[i / 2];
            let mut len = 0.;
            for leg in s.path.windows(2) {
                if !navigation::clear_segment_on(map, leg[i % 2], leg[1 - i % 2], travel) {
                    return f32::INFINITY;
                }
                len += leg[0].dist(leg[1]);
            }
            len
        })
        .collect();
    let n = 2 * spans.len();
    let mut cost = vec![f32::INFINITY; n];
    let mut prev = vec![n; n];
    let mut links = vec![Vec::new(); n];
    let mut heap = std::collections::BinaryHeap::new();
    for i in 0..n {
        let (a, _) = ends(i);
        if lengths[i].is_finite() && land(from, a, travel) {
            cost[i] = from.dist(a) + lengths[i];
            heap.push(std::cmp::Reverse((cost[i].to_bits(), i)));
        }
    }
    let mut best = f32::INFINITY;
    let mut last = n;
    while let Some(std::cmp::Reverse((bits, i))) = heap.pop() {
        if bits != cost[i].to_bits() {
            continue;
        }
        if cost[i] >= best {
            break;
        }
        let (_, b) = ends(i);
        let finish = cost[i] + b.dist(to);
        if finish < best && land(b, to, travel) {
            best = finish;
            last = i;
            continue;
        }
        for j in 0..n {
            if i / 2 == j / 2 {
                continue;
            }
            let (a, _) = ends(j);
            if spans[i / 2].regions[1 - i % 2] != spans[j / 2].regions[j % 2] {
                continue;
            }
            let mut d = cost[i] + b.dist(a) + lengths[j];
            if d >= cost[j] || d >= best {
                continue;
            }
            let mut link = Vec::new();
            if !land(b, a, travel) {
                let Some(path) = detour(b, a, travel) else {
                    continue;
                };
                d = cost[i] + lengths[j] + path.windows(2).map(|p| p[0].dist(p[1])).sum::<f32>();
                link.extend_from_slice(&path[1..path.len() - 1]);
            }
            if d < cost[j] && d < best {
                links[j] = link;
                prev[j] = i;
                cost[j] = d;
                heap.push(std::cmp::Reverse((d.to_bits(), j)));
            }
        }
    }
    if last == n {
        return None;
    }
    let mut route = VecDeque::from([to]);
    while last != n {
        let path = &spans[last / 2].path;
        if last % 2 == 0 {
            for &p in path.iter().rev() {
                route.push_front(p);
            }
        } else {
            for &p in path {
                route.push_front(p);
            }
        }
        for &p in links[last].iter().rev() {
            route.push_front(p);
        }
        last = prev[last];
    }
    Some(route)
}

// Return the exact path prefix used by the planner. The last point is the
// player's destination, which stays queued while the rear files cross.
pub fn identify(route: &VecDeque<Point>, at: usize) -> Option<usize> {
    let first = route.get(at)?;
    scenario::spans().iter().position(|s| {
        let n = s.path.len();
        if at + n >= route.len() {
            return false;
        }
        let rev = first.dist(s.b) < 0.01;
        (rev || first.dist(s.a) < 0.01)
            && (0..n).all(|i| route[at + i].dist(s.path[if rev { n - 1 - i } else { i }]) < 0.01)
    })
}

#[derive(Debug)]
pub struct Trail {
    pub locks: Vec<[usize; 2]>,
    pub consumed: usize,
    pub length: f32,
    pub end: Point,
    pub out: Point,
    legs: Vec<(Point, Point, f32, f32)>,
}
impl Trail {
    pub fn new(route: &VecDeque<Point>, side: usize) -> Self {
        let mut locks = Vec::new();
        let mut consumed = 0;
        let mut cursor = 0;
        while cursor + 2 < route.len() {
            if let Some(i) = identify(route, cursor) {
                locks.push([FORMATIONS, i * 2 + side]);
                consumed = cursor + scenario::spans()[i].path.len();
                cursor = consumed;
            } else {
                cursor += 1;
            }
        }
        // An island detour may already traverse part of the next approach
        // in reverse. Collapse backtracks so distance along the trail is unique.
        let mut points: Vec<Point> = Vec::new();
        for &p in route.iter().take(consumed) {
            while points.len() >= 2 {
                let b = points[points.len() - 1];
                let a = points[points.len() - 2];
                if b.sub(a).norm().dot(p.sub(b).norm()) > -0.99999 {
                    break;
                }
                points.pop();
            }
            if points.last().is_none_or(|&q| q.dist(p) > 0.001) {
                points.push(p);
            }
        }
        let mut legs = Vec::new();
        let mut length = 0.;
        for i in 1..points.len() {
            let a = points[i - 1];
            let b = points[i];
            let len = a.dist(b);
            if len > 0.001 {
                legs.push((a, b.sub(a).norm(), length, len));
                length += len;
            }
        }
        Self {
            locks,
            consumed,
            length,
            end: route[consumed - 1],
            out: legs.last().unwrap().1,
            legs,
        }
    }
    pub fn next(&self, s: f32) -> Point {
        let idx = self
            .legs
            .partition_point(|&(_, _, start, len)| start + len < s + 0.01)
            .min(self.legs.len() - 1);
        let (a, d, _, len) = self.legs[idx];
        a.add(d.mul(len))
    }
    pub fn at(&self, s: f32) -> Point {
        let idx = self
            .legs
            .partition_point(|&(_, _, start, len)| start + len < s)
            .min(self.legs.len() - 1);
        let (a, d, start, _) = self.legs[idx];
        a.add(d.mul(s - start))
    }
    pub fn along(&self, p: Point) -> f32 {
        let mut best = f32::INFINITY;
        let mut result = 0.;
        for (i, &(a, d, start, len)) in self.legs.iter().enumerate() {
            let v = p.sub(a);
            let mut t = v.dot(d);
            if i > 0 {
                t = t.max(0.);
            }
            if i + 1 < self.legs.len() {
                t = t.min(len);
            }
            let delta = v.sub(d.mul(t));
            let sq = delta.dot(delta);
            if sq < best {
                best = sq;
                result = start + t;
            }
        }
        result
    }
}

#[test]
fn island_link_cannot_clip_a_water_cell() {
    let dry = |p: Point| p.x.round().abs() > 2. || p.z.round() < 8.;
    let start = Point { x: -8., z: 14. };
    let clipped = Point { x: -2., z: 7. };
    assert!(!line(start, clipped, dry));
    assert!(!line(clipped, start, dry));
    assert!(line(start, Point { x: -3., z: 7. }, dry));
}
