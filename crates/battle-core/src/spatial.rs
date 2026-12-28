use crate::{Point, Soldier, PER_SIDE, SOLDIERS};
const SIDE: usize = 128;
const CELL: f32 = 4.;
// Store neighboring positions in groups of four. Keep insertion order so
// summing corrections has the same rounding and tie breaks as Grid.
#[derive(Clone, Copy)]
struct Block {
    x: [f32; 4],
    z: [f32; 4],
    r: [f32; 4],
    ids: [u16; 4],
}
impl Block {
    const EMPTY: Self = Self {
        x: [f32::INFINITY; 4],
        z: [0.; 4],
        r: [0.; 4],
        ids: [0; 4],
    };
    #[inline(always)]
    fn mask(&self, p: Point, r: f32) -> u32 {
        #[cfg(all(target_arch = "wasm32", target_feature = "simd128"))]
        {
            use std::arch::wasm32::*;
            // All three arrays have exactly the size and bit layout of a v128.
            let (x, z, radii): (v128, v128, v128) = unsafe {
                (
                    std::mem::transmute(self.x),
                    std::mem::transmute(self.z),
                    std::mem::transmute(self.r),
                )
            };
            let dx = f32x4_sub(x, f32x4_splat(p.x));
            let dz = f32x4_sub(z, f32x4_splat(p.z));
            let limit = f32x4_add(radii, f32x4_splat(r));
            i32x4_bitmask(f32x4_lt(
                f32x4_add(f32x4_mul(dx, dx), f32x4_mul(dz, dz)),
                f32x4_mul(limit, limit),
            )) as u32
        }
        #[cfg(not(all(target_arch = "wasm32", target_feature = "simd128")))]
        {
            let mut bits = 0;
            for k in 0..4 {
                let x = self.x[k] - p.x;
                let z = self.z[k] - p.z;
                let reach = self.r[k] + r;
                bits |= ((x * x + z * z < reach * reach) as u32) << k;
            }
            bits
        }
    }
}
#[derive(Default)]
struct Cell {
    blocks: Vec<Block>,
    len: usize,
    skip: usize,
}
const _: () = assert!(SOLDIERS <= u16::MAX as usize);
pub(crate) struct Contacts {
    cells: Vec<Cell>,
    used: Vec<usize>,
    slots: Vec<(usize, usize)>,
}
impl Contacts {
    pub fn new() -> Self {
        Self {
            cells: (0..SIDE * SIDE).map(|_| Cell::default()).collect(),
            used: Vec::new(),
            slots: vec![(SIDE * SIDE, 0); SOLDIERS],
        }
    }
    fn clear(&mut self) {
        for i in self.used.drain(..) {
            let c = &mut self.cells[i];
            c.len = 0;
            c.skip = 0;
            c.blocks.clear();
        }
    }
    #[inline(always)]
    fn add(&mut self, k: usize, i: usize, s: &Soldier) {
        let c = &mut self.cells[k];
        if c.len == 0 {
            self.used.push(k);
        }
        if c.len % 4 == 0 {
            c.blocks.push(Block::EMPTY);
        }
        let b = c.blocks.last_mut().unwrap();
        let m = c.len % 4;
        b.x[m] = s.p.x;
        b.z[m] = s.p.z;
        b.r[m] = s.radius;
        b.ids[m] = i as u16;
        self.slots[i] = (k, c.len);
        c.len += 1;
    }
    pub fn movement(&mut self, grid: &Grid, soldiers: &[Soldier]) {
        self.clear();
        self.slots.fill((SIDE * SIDE, 0));
        for &k in &grid.occupied {
            let bucket = &grid.buckets[k];
            for &i in bucket[grid.first].iter().chain(&bucket[1 - grid.first]) {
                self.add(k, i, &soldiers[i]);
            }
        }
    }
    pub fn update(&mut self, i: usize, p: Point) {
        let (k, l) = self.slots[i];
        if k == SIDE * SIDE {
            return;
        }
        let b = &mut self.cells[k].blocks[l / 4];
        b.x[l % 4] = p.x;
        b.z[l % 4] = p.z;
    }
    pub fn prepare(&mut self, soldiers: &[Soldier], first: usize) {
        self.clear();
        let start = first * (SOLDIERS / 2);
        for i in (start..SOLDIERS).chain(0..start) {
            let s = &soldiers[i];
            if !s.active() {
                continue;
            }
            let (x, z) = Grid::coord(s.p);
            if (x as usize) < SIDE && (z as usize) < SIDE {
                self.add(z as usize * SIDE + x as usize, i, s);
            } else {
                self.slots[i] = (SIDE * SIDE, 0);
            }
        }
    }
    pub fn pop(&mut self, i: usize) {
        let (k, l) = self.slots[i];
        if k != SIDE * SIDE {
            debug_assert_eq!(self.cells[k].skip, l);
            self.cells[k].skip += 1;
        }
    }
    #[inline(always)]
    pub fn visit(&self, p: Point, r: f32, bounds: Option<f32>, mut f: impl FnMut(usize)) {
        let ((left, top), (right, bottom)) = if let Some(d) = bounds {
            (
                Grid::coord(Point {
                    x: p.x - d,
                    z: p.z - d,
                }),
                Grid::coord(Point {
                    x: p.x + d,
                    z: p.z + d,
                }),
            )
        } else {
            let (x, z) = Grid::coord(p);
            ((x - 1, z - 1), (x + 1, z + 1))
        };
        for z in top.max(0)..=bottom.min(SIDE as i32 - 1) {
            for x in left.max(0)..=right.min(SIDE as i32 - 1) {
                let cell = &self.cells[z as usize * SIDE + x as usize];
                let mut allowed = 15 << (cell.skip % 4);
                for b in &cell.blocks[cell.skip / 4..] {
                    let mut bits = b.mask(p, r) & allowed;
                    allowed = 15;
                    while bits != 0 {
                        let k = bits.trailing_zeros() as usize;
                        bits &= bits - 1;
                        f(b.ids[k] as usize);
                    }
                }
            }
        }
    }
}
pub struct Grid {
    pub(crate) first: usize,
    buckets: Vec<[Vec<usize>; 2]>,
    occupied: Vec<usize>,
    rows: Vec<[u128; 2]>,
}
impl Grid {
    pub fn new() -> Self {
        Self {
            first: 0,
            buckets: (0..SIDE * SIDE).map(|_| [Vec::new(), Vec::new()]).collect(),
            occupied: Vec::new(),
            rows: vec![[0; 2]; SIDE],
        }
    }
    fn coord(p: Point) -> (i32, i32) {
        (
            ((p.x + 256.) / CELL).floor() as i32,
            ((p.z + 256.) / CELL).floor() as i32,
        )
    }
    pub fn rebuild(&mut self, soldiers: &[Soldier]) {
        for index in self.occupied.drain(..) {
            for team in &mut self.buckets[index] {
                team.clear();
            }
        }
        self.rows.fill([0; 2]);
        for (i, s) in soldiers.iter().enumerate() {
            if !s.active() {
                continue;
            }
            let (x, z) = Self::coord(s.p);
            if (0..SIDE as i32).contains(&x) && (0..SIDE as i32).contains(&z) {
                let index = z as usize * SIDE + x as usize;
                if self.buckets[index].iter().all(Vec::is_empty) {
                    self.occupied.push(index);
                }
                let side = s.unit / PER_SIDE;
                if self.buckets[index][side].is_empty() {
                    self.rows[z as usize][side] |= 1u128 << x;
                }
                self.buckets[index][side].push(i);
            }
        }
    }
    pub fn near(&self, p: Point, r: f32, f: impl FnMut(usize)) {
        self.query(p, r, None, f);
    }
    // Projectile tests have a strict radius. Scan only intersecting cells
    // and preserve the original tie order at cell boundaries.
    pub fn near_impact(&self, p: Point, r: f32, mut f: impl FnMut(usize)) {
        let (left, top) = Self::coord(Point {
            x: p.x - r,
            z: p.z - r,
        });
        let (right, bottom) = Self::coord(Point {
            x: p.x + r,
            z: p.z + r,
        });
        for z in top.max(0)..=bottom.min(SIDE as i32 - 1) {
            for x in left.max(0)..=right.min(SIDE as i32 - 1) {
                let b = &self.buckets[z as usize * SIDE + x as usize];
                for team in [&b[self.first], &b[1 - self.first]] {
                    for &i in team {
                        f(i)
                    }
                }
            }
        }
    }
    pub fn near_enemy(&self, p: Point, r: f32, side: usize, f: impl FnMut(usize)) {
        self.query(p, r, Some(1 - side), f);
    }
    #[cfg(test)]
    /// Visit each collision pair once, retaining the original soldier order.
    pub fn near_after(&self, p: Point, r: f32, after: usize, mut f: impl FnMut(usize)) {
        let (left, top) = Self::coord(Point {
            x: p.x - r,
            z: p.z - r,
        });
        let (right, bottom) = Self::coord(Point {
            x: p.x + r,
            z: p.z + r,
        });
        for z in top.max(0)..=bottom.min(SIDE as i32 - 1) {
            for x in left.max(0)..=right.min(SIDE as i32 - 1) {
                let cell = &self.buckets[z as usize * SIDE + x as usize];
                let side = after / (SOLDIERS / 2);
                for &i in &cell[side][cell[side].partition_point(|&id| id <= after)..] {
                    f(i);
                }
                if side == self.first {
                    for &i in &cell[1 - side] {
                        f(i);
                    }
                }
            }
        }
    }
    #[inline]
    fn query(&self, p: Point, r: f32, side: Option<usize>, mut f: impl FnMut(usize)) {
        let (x, z) = Self::coord(p);
        let n = (r / CELL).ceil() as i32;
        let left = (x - n).max(0);
        let right = (x + n).min(SIDE as i32 - 1);
        if left > right {
            return;
        }
        let mask = (u128::MAX << left) & (u128::MAX >> (127 - right));
        for z in (z - n).max(0)..=(z + n).min(SIDE as i32 - 1) {
            let row = self.rows[z as usize];
            let mut cells = (if let Some(side) = side {
                row[side]
            } else {
                row[0] | row[1]
            }) & mask;
            while cells != 0 {
                let x = cells.trailing_zeros() as usize;
                cells &= cells - 1;
                let b = &self.buckets[z as usize * SIDE + x as usize];
                if let Some(side) = side {
                    for &i in &b[side] {
                        f(i);
                    }
                } else {
                    for team in [&b[self.first], &b[1 - self.first]] {
                        for &i in team {
                            f(i);
                        }
                    }
                }
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::{World, PER_UNIT};
    #[test]
    fn rebuilt_cells_preserve_order_and_remove_old_team_entries() {
        let mut w = World::new();
        for soldier in &mut w.soldiers {
            soldier.hp = 0.;
        }
        let enemy = PER_SIDE * PER_UNIT;
        for id in [0, 1, enemy] {
            w.soldiers[id].hp = 100.;
            w.soldiers[id].p = Point { x: 1., z: 1. };
        }
        w.soldiers[1].p.x = -1.;
        let mut grid = Grid::new();
        grid.rebuild(&w.soldiers);
        let mut all = Vec::new();
        grid.near(Point { x: 0., z: 0. }, 3., |id| all.push(id));
        assert_eq!(all, vec![1, 0, enemy]);
        let mut opponents = Vec::new();
        grid.near_enemy(Point { x: 0., z: 0. }, 3., 0, |id| opponents.push(id));
        assert_eq!(opponents, vec![enemy]);
        w.soldiers[0].p.x = 100.;
        w.soldiers[1].hp = 0.;
        grid.rebuild(&w.soldiers);
        all.clear();
        grid.near(Point { x: 0., z: 0. }, 3., |id| all.push(id));
        assert_eq!(all, vec![enemy]);
        for x in [-1000., 1000.] {
            grid.near(Point { x, z: 0. }, 3., |_| {
                panic!("out-of-field query returned a soldier")
            });
        }
    }
    #[test]
    fn packed_contacts_match_grid_pair_order_and_live_positions() {
        let mut w = World::new();
        let mut contacts = Contacts::new();
        for first in [0, 1] {
            let mut grid = Grid::new();
            grid.first = first;
            for (i, s) in w.soldiers.iter_mut().enumerate() {
                let j = i % (SOLDIERS / 2);
                s.hp = if j < 100 && j % 17 != 0 { 100. } else { 0. };
                s.escaped = j % 19 == 0;
                s.radius = if i % 3 == 0 { 0.92 } else { 0.55 };
                s.p = Point {
                    x: if j == 5 {
                        256.
                    } else if j == 6 {
                        255.9
                    } else {
                        (j % 11) as f32 * 0.43 - 2.
                    },
                    z: (j / 11) as f32 * 0.52 - 2.,
                };
            }
            grid.rebuild(&w.soldiers);
            contacts.prepare(&w.soldiers, first);
            for i in World::ordered(SOLDIERS, first) {
                let a = w.soldiers[i];
                if !a.active() {
                    continue;
                }
                let reach = a.radius + 0.921;
                let collides =
                    |j: usize| a.p.dist(w.soldiers[j].p) < a.radius + w.soldiers[j].radius;
                let mut expected = vec![];
                let mut actual = vec![];
                grid.near_after(a.p, reach, i, |j| {
                    if collides(j) {
                        expected.push(j)
                    }
                });
                contacts.pop(i);
                contacts.visit(a.p, a.radius + 0.001, Some(reach), |j| {
                    if collides(j) {
                        actual.push(j)
                    }
                });
                assert_eq!(expected, actual);
            }
            contacts.movement(&grid, &w.soldiers);
            for i in World::ordered(SOLDIERS, first) {
                let a = w.soldiers[i];
                if !a.active() {
                    continue;
                }
                let mut expected = vec![];
                let mut actual = vec![];
                let close =
                    |j: usize| a.p.dist(w.soldiers[j].p) < a.radius + w.soldiers[j].radius + 1.3;
                grid.near(a.p, 3., |j| {
                    if close(j) {
                        expected.push(j)
                    }
                });
                contacts.visit(a.p, a.radius + 1.301, None, |j| {
                    if close(j) {
                        actual.push(j)
                    }
                });
                assert_eq!(expected, actual);
                w.soldiers[i].p.x += 0.7;
                contacts.update(i, w.soldiers[i].p);
            }
        }
    }
}
