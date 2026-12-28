// The limit is the angle of the hill face, measured from horizontal.
// Traversing along a contour and descending do not require a climb.
use super::*;
use std::sync::{LazyLock, OnceLock};

#[derive(Clone, Copy)]
pub(crate) struct Travel {
    pub mounted: bool,
    grade2: f32,
}
impl Travel {
    fn new(category: Category, load: Load) -> Self {
        let index = match load {
            Load::Light => 0,
            Load::Medium => 1,
            Load::Heavy => 2,
        };
        // Squared tangents are computed once, never per soldier.
        static LIMITS: LazyLock<[[f32; 3]; 3]> = LazyLock::new(|| {
            [[45_f32, 40., 35.], [30., 25., 20.], [18., 15., 12.]]
                .map(|row| row.map(|degrees| degrees.to_radians().tan().powi(2)))
        });
        let row = match category {
            Category::Infantry => 0,
            Category::Cavalry => 1,
            Category::Siege => 2,
        };
        Self {
            mounted: row == 1,
            grade2: LIMITS[row][index] * (1. - 1e-5),
        }
    }
    pub fn restricted(self, map: usize) -> bool {
        !flat_control(map) && grid(map).max >= self.grade2
    }

    // A wide rank can straddle the edge of a pass. Follow the most
    // recent reachable point of the formation track until the slot clears.
    pub fn rejoin(self, map: usize, p: Point, target: Point, u: &Formation) -> Point {
        if u.crossing.is_some() || u.track.is_empty() || self.allows(map, p, target) {
            return target;
        }
        std::iter::once(u.position)
            .chain(u.track.iter().rev().copied())
            .find(|&q| p.dist(q) > 0.0001 && self.allows(map, p, q))
            .unwrap_or(target)
    }
    pub fn allows(self, map: usize, a: Point, b: Point) -> bool {
        if flat_control(map) || (a.x == b.x && a.z == b.z) {
            return true;
        }
        let grid = grid(map);
        if grid.max < self.grade2 {
            return true;
        }
        let delta = b.sub(a);
        let pass = |p: Point| {
            let g = grid.cells[index(p)];
            g.dot(g) < self.grade2 || g.dot(delta) <= 1e-6 * delta.x.abs().max(delta.z.abs())
        };
        if !pass(a) || !pass(b) {
            return false;
        }
        if index(a) == index(b) {
            return true;
        }
        waterways::line(a, b, pass)
    }
}
impl From<Spec> for Travel {
    fn from(s: Spec) -> Self {
        Self::new(s.category, s.load)
    }
}
// Legacy clearance queries only distinguish mounted and foot traffic.
impl From<bool> for Travel {
    fn from(mounted: bool) -> Self {
        Self::new(
            if mounted {
                Category::Cavalry
            } else {
                Category::Infantry
            },
            Load::Heavy,
        )
    }
}
fn index(p: Point) -> usize {
    let coord = |x: f32| (x.round() + 160.).clamp(0., 320.) as usize;
    coord(p.z) * 321 + coord(p.x)
}
struct Grades {
    cells: Vec<Point>,
    max: f32,
}
fn grid(map: usize) -> &'static Grades {
    static MAPS: LazyLock<Vec<OnceLock<Grades>>> =
        LazyLock::new(|| (0..FIELDS.len()).map(|_| OnceLock::new()).collect());
    // Each scenario WASM instance loads exactly one height field.
    let key = if scenario::ACTIVE { 0 } else { map };
    MAPS[key].get_or_init(|| {
        let mut cells = Vec::with_capacity(321 * 321);
        let mut max = 0_f32;
        for z in -160..=160 {
            for x in -160..=160 {
                let h = |dx: f32, dz: f32| {
                    height_on(
                        map,
                        Point {
                            x: x as f32 + dx,
                            z: z as f32 + dz,
                        },
                    )
                };
                let g = Point {
                    x: h(0.5, 0.) - h(-0.5, 0.),
                    z: h(0., 0.5) - h(0., -0.5),
                };
                max = max.max(g.dot(g));
                cells.push(g);
            }
        }
        Grades { cells, max }
    })
}
