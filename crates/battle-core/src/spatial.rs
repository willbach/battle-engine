use crate::{Point, Soldier, PER_SIDE, SOLDIERS};
const SIDE: usize = 128;
const CELL: f32 = 4.;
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
}
