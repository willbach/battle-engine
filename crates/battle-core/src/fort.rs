// A directed face protects its left normal (-dz,dx) in the XZ plane.
// Crossing rays are tested analytically. A face gets one interception roll,
// independent of projectile speed, thickness and simulation tick rate.
use crate::*;
#[path = "assault.rs"]
mod assault;
pub(crate) use assault::Assault;
use std::collections::BTreeMap;
use std::sync::atomic::{AtomicU32, Ordering::Relaxed};
#[derive(Deserialize, Clone, Copy)]
struct Profile {
    #[serde(default)]
    boundary: bool,
    material: Material,
    height: f32,
    width: f32,
    protection: u8,
    pitch: f32,
    arc: f32,
}
static TYPES: std::sync::LazyLock<BTreeMap<String, Profile>> = std::sync::LazyLock::new(|| {
    serde_json::from_str(include_str!(
        "../../../packages/browser/fortifications.json"
    ))
    .unwrap()
});
#[derive(Deserialize, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
#[serde(rename_all = "lowercase")]
enum Material {
    Timber,
    Plaster,
    Brick,
    Stone,
    Earth,
    Iron,
}
#[derive(Deserialize)]
struct Substance {
    strength: f32,
    protection: u8,
}
#[derive(Deserialize)]
struct Equipment {
    materials: BTreeMap<Material, Substance>,
    engines: BTreeMap<String, Engine>,
}
#[derive(Deserialize)]
pub(crate) struct Engine {
    crew: usize,
    min: f32,
    max: f32,
    reload: f32,
    speed: f32,
    arc: f32,
    #[serde(default)]
    ignition: u32,
    damage: BTreeMap<Material, u32>,
}
static EQUIPMENT: std::sync::LazyLock<Equipment> = std::sync::LazyLock::new(|| {
    serde_json::from_str(include_str!("../../../packages/browser/siege.json")).unwrap()
});
#[derive(Deserialize, Default)]
pub(crate) struct Segment {
    #[serde(default)]
    ring: u8,
    material: Option<Material>,
    thickness: Option<f32>,
    strength: Option<u32>,
    open: Option<bool>,
    defender: Option<usize>,
    height: Option<f32>,
    kind: String,
    a: [f32; 2],
    b: [f32; 2],
}
#[derive(Clone, Copy)]
struct Face {
    id: usize,
    a: Point,
    axis: Point,
    normal: Point,
    len: f32,
    spec: Profile,
    cos: f32,
    walk: bool,
    ring: u8,
}
#[derive(Default)]
pub(crate) struct Index {
    faces: Vec<Face>,
    works: Vec<Work>,
    bins: Vec<Vec<usize>>,
}
const N: usize = 40;
fn cell(x: f32) -> usize {
    (((x + 160.) / 8.) as usize).min(N - 1)
}
fn ground(p: Point) -> f32 {
    if scenario::ACTIVE {
        scenario::height(p)
    } else {
        0.
    }
}
impl Index {
    pub fn defending(&self, p: Point, target: Point) -> bool {
        self.local(p)
            .any(|f| f.spec.arc > 0. && f.station(p) && target.sub(f.a).dot(f.normal) < 0.)
    }
    // Reserve the aperture intersected by the ray, across all formations on this tick.
    pub fn reserve(
        &self,
        a: Point,
        b: Point,
        used: &mut std::collections::BTreeSet<(usize, usize)>,
    ) -> bool {
        let mut slot = None;
        self.trace(a, b, |f, _, u, out| {
            if out && f.spec.pitch > 0. && f.station(a) {
                let n = (f.len / f.spec.pitch).round().max(1.);
                slot = Some((f.id, (u * n / f.len) as usize));
                return true;
            }
            false
        });
        slot.is_none_or(|key| used.insert(key))
    }

    pub fn build(lines: &[Segment]) -> Option<Self> {
        let mut index = Self::default();
        if lines.is_empty() {
            return Some(index);
        }
        if lines.len() > 512 {
            return None;
        }
        index.bins = vec![Vec::new(); N * N];
        for line in lines {
            let mut spec = *TYPES.get(&line.kind)?;
            if let Some(height) = line.height {
                if !height.is_finite()
                    || height <= 0.
                    || height > (if spec.boundary { 3. } else { 30. })
                    || (matches!(line.kind.as_str(), "gate" | "portcullis") && height < 2.)
                {
                    return None;
                }
                spec.height = height;
            }
            let gate = matches!(line.kind.as_str(), "gate" | "portcullis" | "drawbridge");
            if line.open.is_some() && !gate || line.defender.is_some_and(|s| s > 1) {
                return None;
            }
            if let Some(width) = line.thickness {
                if !(0.1..=4.).contains(&width) {
                    return None;
                }
                spec.width = width;
            }
            if let Some(m) = line.material {
                if spec.material != m {
                    spec.protection = EQUIPMENT.materials[&m].protection;
                }
                spec.material = m;
            }
            if !line.a.iter().chain(line.b.iter()).all(|v| v.abs() <= 160.) {
                return None;
            }
            let [x, z] = line.a;
            let a = Point { x, z };
            let [x, z] = line.b;
            let b = Point { x, z };
            let len = a.dist(b);
            if len < 1. {
                return None;
            }
            let axis = b.sub(a).mul(1. / len);
            let normal = Point {
                x: -axis.z,
                z: axis.x,
            };
            let face = Face {
                id: index.faces.len(),
                a,
                axis,
                normal,
                len,
                spec,
                ring: line.ring,
                walk: matches!(
                    line.kind.as_str(),
                    "curtain"
                        | "battlement"
                        | "rampart"
                        | "gate"
                        | "palisade"
                        | "casemate"
                        | "gatehouse"
                        | "portcullis"
                ) && spec.height >= 2.,
                cos: spec.arc.to_radians().cos(),
            };
            let id = index.faces.len();
            let strength = line.strength.unwrap_or_else(|| {
                (EQUIPMENT.materials[&spec.material].strength
                    * spec.height
                    * spec.width
                    * (len / 6.).max(0.5))
                .round()
                .max(1.) as u32
            });
            if !(1..=1000000).contains(&strength) {
                return None;
            }
            let initial = strength | if line.open == Some(true) { OPEN } else { 0 };
            index.works.push(Work {
                gate,
                defender: line.defender.unwrap_or(0),
                initial,
                state: AtomicU32::new(initial),
                fire: AtomicU32::new(0),
                tunnel: AtomicU32::new(0),
            });
            index.faces.push(face);
            for j in cell(a.z.min(b.z) - 4.)..=cell(a.z.max(b.z) + 4.) {
                for i in cell(a.x.min(b.x) - 4.)..=cell(a.x.max(b.x) + 4.) {
                    let p = Point {
                        x: i as f32 * 8. - 156.,
                        z: j as f32 * 8. - 156.,
                    };
                    if p.sub(a).dot(normal).abs() < 10. {
                        index.bins[j * N + i].push(id)
                    }
                }
            }
        }
        Some(index)
    }
    fn local(&self, p: Point) -> impl Iterator<Item = &Face> {
        self.bins[cell(p.z) * N + cell(p.x)]
            .iter()
            .filter(|&&i| self.solid(i))
            .map(|&i| &self.faces[i])
    }
    // Follow the projectile through 8 m bins, including corner crossings.
    fn trace(
        &self,
        a: Point,
        b: Point,
        mut visit: impl FnMut(&Face, f32, f32, bool) -> bool,
    ) -> bool {
        let d = b.sub(a);
        let steps = (d.x.abs().max(d.z.abs()) / 3.).ceil().max(1.) as usize;
        let mut prev = usize::MAX;
        for i in 0..steps {
            let p = a.add(d.mul(i as f32 / steps as f32));
            let key = cell(p.z) * N + cell(p.x);
            if key == prev {
                continue;
            }
            prev = key;
            for &id in &self.bins[key] {
                if !self.solid(id) {
                    continue;
                }
                let f = &self.faces[id];
                let slope = d.dot(f.normal);
                if slope.abs() < 1e-6 {
                    continue;
                }
                let t = f.a.sub(a).dot(f.normal) / slope;
                if !(0. < t && t <= 1.) {
                    continue;
                }
                let u = a.add(d.mul(t)).sub(f.a).dot(f.axis);
                if u >= 0. && u <= f.len && visit(f, t, u, slope < 0.) {
                    return true;
                }
            }
        }
        false
    }
    // None means no legal contact. A low obstacle stops charge momentum
    // even when a shaft is long enough to reach over it.
    pub fn thrust(&self, a: Point, b: Point, long: bool) -> Option<(bool, f32)> {
        let mut crossed = false;
        let mut chance = 1.0_f32;
        let blocked = self.trace(a, b, |f, _, _, out| {
            if !long || f.spec.height > 1.5 {
                return true;
            }
            crossed = true;
            if !out {
                chance = chance.min(1. - f.spec.protection as f32 / 100.);
            }
            false
        });
        (!blocked).then_some((crossed, chance))
    }
    pub fn blocked(&self, a: Point, b: Point) -> bool {
        self.trace(a, b, |_, _, _, _| true)
    }
    // A formation centre can clear a fence end while its outer files are
    // still on the approach side. Guide those files around the same end.
    pub fn rejoin(&self, p: Point, center: Point, target: Point, mounted: bool) -> Point {
        for f in self.local(p) {
            if !f.spec.boundary || !f.stops(mounted) {
                continue;
            }
            let delta = p.sub(f.a);
            let across = delta.dot(f.normal);
            if across.abs() > 2.
                || across * center.sub(f.a).dot(f.normal) >= 0.
                || across * target.sub(f.a).dot(f.normal) >= 0.
            {
                continue;
            }
            let along = delta.dot(f.axis);
            if along < -1. || along > f.len + 1. {
                continue;
            }
            let sign = if along < f.len * 0.5 { -1. } else { 1. };
            if along < 0. || along > f.len {
                return p
                    .add(f.normal.mul(-across.signum()))
                    .add(f.axis.mul(sign * 0.5));
            }
            return p.add(f.axis.mul(sign));
        }
        target
    }
    pub fn stops(&self, a: Point, b: Point, mounted: bool) -> bool {
        self.trace(a, b, |f, _, _, _| f.stops(mounted))
    }
    pub fn occupied(&self, p: Point, mounted: bool) -> bool {
        self.local(p).any(|f| {
            let v = p.sub(f.a);
            f.stops(mounted)
                && (0.0..=f.len).contains(&v.dot(f.axis))
                && v.dot(f.normal).abs() <= f.spec.width * 0.5
        })
    }
    // A high face blocks sight beyond the firing step. Slits constrain individual shots.
    pub fn blind(&self, a: Point, b: Point) -> bool {
        self.trace(a, b, |f, t, _, out| {
            let y = (ground(a) + self.deck(a)) * (1. - t) + (ground(b) + self.deck(b)) * t + 2.
                - ground(a.add(b.sub(a).mul(t)));
            y < f.spec.height && (f.spec.arc == 0. || !f.station(if out { a } else { b }))
        })
    }
    pub fn fire_blocked(&self, a: Point, b: Point, arc: f32, individual: bool) -> bool {
        let d = b.sub(a);
        self.trace(a, b, |f, t, u, out| {
            let y = (ground(a) + self.deck(a) + 1.8) * (1. - t)
                + (ground(b) + self.deck(b) + 0.9) * t
                + arc * t * (1. - t)
                - ground(a.add(d.mul(t)));
            if y > f.spec.height && (!out || !f.station(a) || f.on_deck(a)) {
                return false;
            }
            if f.spec.arc == 0. {
                return true;
            }
            if !out {
                return y < f.spec.height && f.spec.height > 2. && !f.station(b);
            }
            if !f.station(a) {
                return true;
            }
            if !individual {
                return false;
            }
            -d.dot(f.normal) < d.length() * f.cos
                || !f.port(u)
                || (f.spec.pitch > 0. && !(1.05..=2.35).contains(&y))
        })
    }
    pub fn intercept(&self, a: Point, b: Point, y0: f32, y1: f32, travel: f32) -> f32 {
        let mut nearest = 2.;
        let mut protection = 0.;
        self.trace(a, b, |f, t, _, out| {
            if t >= nearest {
                return false;
            }
            let y = y0 + (y1 - y0) * t - ground(a.add(b.sub(a).mul(t)));
            // clear_shot already authorised this launch through the firing position.
            if out
                && f.spec.arc > 0.
                && (travel + a.dist(b) * t) * b.sub(a).norm().dot(f.normal).abs() <= f.depth() + 0.1
            {
                return false;
            }
            if f.walk && !out && y > f.spec.height && y <= f.spec.height + 1.25 {
                nearest = t;
                protection = (f.spec.protection as f32 / 100.).clamp(0.5, 0.9);
                return false;
            }
            if y > f.spec.height.max(2.) {
                return false;
            }
            nearest = t;
            protection = if out || y > 2. {
                1.
            } else {
                f.spec.protection as f32 / 100.
            };
            false
        });
        protection
    }
}
impl Face {
    fn stops(&self, mounted: bool) -> bool {
        // Three feet is passable on horseback. Six feet is impassable on foot.
        !self.spec.boundary
            || if mounted {
                self.spec.height > 0.9144
            } else {
                self.spec.height >= 1.8288
            }
    }
    fn depth(&self) -> f32 {
        self.spec.width * 0.5 + 2.
    }
    fn station(&self, p: Point) -> bool {
        let v = p.sub(self.a);
        (0.0..=self.len).contains(&v.dot(self.axis))
            && (0.0..=self.depth()).contains(&v.dot(self.normal))
    }
    fn port(&self, u: f32) -> bool {
        if self.spec.pitch == 0. {
            return true;
        }
        let n = (self.len / self.spec.pitch).round().max(1.);
        ((u * n / self.len).fract() - 0.5).abs() <= 0.23
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    fn pt(x: f32, z: f32) -> Point {
        Point { x, z }
    }
    fn line(k: &str) -> Segment {
        Segment {
            kind: k.into(),
            height: None,
            a: [-20., 0.],
            b: [20., 0.],
            ..Default::default()
        }
    }
    fn wall(k: &str) -> Index {
        Index::build(&[line(k)]).unwrap()
    }
    #[test]
    fn every_profile_protects_and_obeys_movement_rules() {
        for (k, s) in TYPES.iter() {
            let f = wall(k);
            let a = pt(1., -60.);
            let b = pt(1., 2.);
            assert!((50..=100).contains(&s.protection));
            assert_eq!(
                f.intercept(a, b, 1.8, 1., 0.),
                s.protection as f32 / 100.,
                "{k}"
            );
            assert_eq!(f.blind(a, b), s.arc == 0., "{k}");
            assert_eq!(f.blind(b, a), s.arc == 0.);
            assert!(f.blocked(a, b) && f.blocked(b, a));
            assert!(!f.occupied(b, false));
            assert_eq!(
                f.occupied(pt(1., 0.), false),
                !s.boundary || s.height >= 1.8288
            );
            assert!(!f.blocked(pt(21., -1.), pt(21., 1.)));
            assert_eq!(
                f.intercept(b, a, 1.8, 1., 0.),
                if s.arc > 0. { 0. } else { 1. }
            );
            // The new 8 m gatehouse still has a parapet at 9 m.
            let clear = (s.height + 1.26).max(9.);
            assert_eq!(f.intercept(a, b, clear, clear, 0.), 0., "{k}");
            if f.faces[0].walk {
                assert!(
                    f.intercept(a, b, s.height + 1., s.height + 1., 0.) >= 0.5,
                    "{k}"
                );
                assert_eq!(
                    f.intercept(b, a, s.height + 1., s.height + 1., 0.),
                    0.,
                    "{k}"
                );
            }
            assert_eq!(f.intercept(pt(21., -60.), pt(21., 2.), 1., 1., 0.), 0.);
            assert_eq!(f.intercept(pt(1., 30.), b, 1., 1., 0.), 0.);
        }
    }
    #[test]
    fn ports_require_alignment_range_arc_and_capacity() {
        let f = wall("loophole");
        let a = pt(1., 2.);
        let b = pt(1., -50.);
        assert!(!f.fire_blocked(a, b, 0., true));
        assert!(f.fire_blocked(pt(0., 2.), pt(0., -50.), 0., true));
        assert!(f.fire_blocked(pt(1., 5.), b, 0., true));
        assert!(f.fire_blocked(a, pt(53., -50.), 0., true));
        assert!(f.fire_blocked(a, pt(1., -4.), 30., true));
        let mut used = std::collections::BTreeSet::new();
        assert!(f.reserve(a, b, &mut used));
        assert!(!f.reserve(a, b, &mut used));
        assert!(f.reserve(pt(3., 2.), pt(3., -50.), &mut used));
        assert!(f.reserve(b, a, &mut used));
        assert!(wall("gate").fire_blocked(a, b, 0., true));
    }
    #[test]
    fn one_roll_at_boundary_and_diagonal_crossings() {
        let f = wall("barricade");
        assert_eq!(f.intercept(pt(-90., -90.), pt(90., 90.), 1., 1., 0.), 0.5);
        assert_eq!(f.intercept(pt(0., -0.1), pt(0., 0.), 1., 1., 50.), 0.5);
        assert_eq!(f.intercept(pt(0., 0.), pt(0., 0.1), 1., 1., 50.), 0.);
    }
    #[test]
    fn crossing_limits_apply_from_both_sides() {
        for kind in [
            "railFence",
            "picketFence",
            "boardFence",
            "lowWall",
            "fieldWall",
        ] {
            for (height, horse, foot) in [
                (0.91, false, false),
                (0.9144, false, false),
                (0.9145, true, false),
                (1.8287, true, false),
                (1.8288, true, true),
                (2., true, true),
            ] {
                let mut l = line(kind);
                l.height = Some(height);
                let f = Index::build(&[l]).unwrap();
                for (mounted, stop) in [(true, horse), (false, foot)] {
                    assert_eq!(f.occupied(pt(0., 0.), mounted), stop);
                    for side in [-1., 1.] {
                        assert_eq!(f.stops(pt(-3., side), pt(3., -side), mounted), stop);
                        assert!(!f.stops(pt(21., side), pt(21., -side), mounted));
                    }
                }
            }
        }
    }
    #[test]
    fn invalid_geometry_rejected() {
        let mut s = line("gate");
        s.b = s.a;
        assert!(Index::build(&[s]).is_none());
        assert!(Index::build(&[line("unknown")]).is_none());
        assert!(Index::build(&(0..513).map(|_| line("gate")).collect::<Vec<_>>()).is_none());
    }
}

#[test]
fn polearms_over_low_works_only() {
    let a = Point { x: 0., z: -1. };
    let b = Point { x: 0., z: 1. };
    for k in ["parapet", "gate", "battlement"] {
        let f = Index::build(&[Segment {
            kind: k.into(),
            height: None,
            a: [-5., 0.],
            b: [5., 0.],
            ..Default::default()
        }])
        .unwrap();
        assert_eq!(f.thrust(a, b, false), None);
        assert_eq!(
            f.thrust(a, b, true),
            if k == "parapet" {
                Some((true, 0.25))
            } else {
                None
            }
        );
        assert_eq!(
            f.thrust(b, a, true),
            if k == "parapet" {
                Some((true, 1.))
            } else {
                None
            }
        );
        assert_eq!(
            f.thrust(a, Point { x: 1., z: -2. }, false),
            Some((false, 1.))
        );
    }
}

// A scenario lives in one WASM instance. Keep the geometry and spatial bins
// immutable. Each face has a packed integrity and gate state.
const OPEN: u32 = 1 << 31;
struct Work {
    gate: bool,
    defender: usize,
    initial: u32,
    state: AtomicU32,
    fire: AtomicU32,
    tunnel: AtomicU32,
}
impl Index {
    pub fn restore(&self) {
        for w in &self.works {
            w.fire.store(0, Relaxed);
            w.tunnel.store(0, Relaxed);
            w.state.store(w.initial, Relaxed)
        }
    }
    fn solid(&self, id: usize) -> bool {
        let state = self.works[id].state.load(Relaxed);
        state != 0 && state & OPEN == 0
    }
    fn aim(&self, id: usize) -> Point {
        let f = &self.faces[id];
        f.a.add(f.axis.mul(f.len * 0.5))
    }
    // Return the first surface reached. Low trajectories can hit intervening
    // walls. High shots must also clear the ground between the two positions.
    fn impact(&self, start: Point, id: usize, arc: f32) -> Option<usize> {
        let end = self.aim(id);
        let y = ground(start) + 1.4;
        let dy = ground(end) + self.faces[id].spec.height * 0.5 - y;
        let distance = start.dist(end);
        let at = |t: f32| y + dy * t + 4. * arc * distance * t * (1. - t);
        let mut hit = Some(id);
        let mut first = 1.;
        self.trace(start, end, |f, t, _, _| {
            if t < first
                && f.id != id
                && at(t) <= ground(start.add(end.sub(start).mul(t))) + f.spec.height
            {
                first = t;
                hit = Some(f.id);
            }
            false
        });
        for i in 1..(distance * first).ceil() as usize {
            let t = i as f32 / distance;
            if ground(start.add(end.sub(start).mul(t))) >= at(t) {
                return None;
            }
        }
        hit
    }
}
pub(crate) fn valid_engine(k: &str, size: usize) -> bool {
    EQUIPMENT.engines.get(k).is_some_and(|e| size >= e.crew)
}
#[derive(Clone, Copy)]
pub(crate) struct Battery {
    id: usize,
    engine: &'static Engine,
    target: Option<usize>,
    reload: u32,
    flight: Option<(usize, u32, u32)>,
}
impl Battery {
    pub fn new(id: usize, k: &str) -> Self {
        Self {
            id,
            engine: &EQUIPMENT.engines[k],
            target: None,
            reload: 0,
            flight: None,
        }
    }
}
impl World {
    pub fn fort_state(&self, id: usize, field: u32) -> u32 {
        let Some(w) = scenario::forts().and_then(|f| f.works.get(id)) else {
            return 0;
        };
        let state = w.state.load(Relaxed);
        match field {
            0 => state & !OPEN,
            1 => w.initial & !OPEN,
            2 => (state & OPEN != 0) as u32,
            3 => {
                if state == 0 {
                    0
                } else {
                    w.fire.load(Relaxed)
                }
            }
            4 => w.tunnel.load(Relaxed),
            5 => {
                if state == 0 {
                    3
                } else if (state & !OPEN) * 3 <= (w.initial & !OPEN) {
                    2
                } else if (state & !OPEN) * 3 <= (w.initial & !OPEN) * 2 {
                    1
                } else {
                    0
                }
            }
            _ => 0,
        }
    }
    pub fn gate(&self, side: usize, id: usize, open: bool) -> bool {
        let Some(f) = scenario::forts() else {
            return false;
        };
        let Some(w) = f.works.get(id) else {
            return false;
        };
        if !w.gate || w.defender != side || self.phase == 2 || w.state.load(Relaxed) == 0 {
            return false;
        }
        if open && self.assault.occupied(id) {
            return false;
        }
        if open {
            w.state.fetch_or(OPEN, Relaxed);
        } else {
            let face = &f.faces[id];
            if self.soldiers.iter().any(|s| {
                let d = s.p.sub(face.a);
                s.hp > 0.
                    && !s.escaped
                    && d.dot(face.normal).abs() <= face.spec.width * 0.5 + 0.35
                    && (-0.35..=face.len + 0.35).contains(&d.dot(face.axis))
            }) {
                return false;
            }
            w.state.fetch_and(!OPEN, Relaxed);
        }
        true
    }
    pub fn siege_order(&mut self, unit: usize, id: usize) -> bool {
        let Some(f) = scenario::forts() else {
            return false;
        };
        let Some(b) = self.batteries.iter_mut().find(|b| b.id == unit) else {
            return false;
        };
        let u = &self.units[unit];
        if id == u32::MAX as usize {
            b.target = None;
            return true;
        }
        if id >= f.faces.len()
            || !f.solid(id)
            || self.phase == 2
            || u.routed
            || u.withdrawn
            || u.alive < b.engine.crew
            || (b.engine.speed > 0. && u.ammo == 0)
            || !(b.engine.min..=b.engine.max).contains(&u.position.dist(f.aim(id)))
        {
            return false;
        }
        b.target = Some(id);
        self.hold(unit);
        self.units[unit].fire = false;
        true
    }
    pub fn siege_state(&self, unit: usize, field: u32) -> u32 {
        let Some(b) = self.batteries.iter().find(|b| b.id == unit) else {
            return 0;
        };
        match field {
            0 => self.units[unit].ammo,
            1 => b.reload,
            2 => b.flight.map_or(0, |(_, n, _)| n),
            3 => b.flight.map_or(0, |(_, _, n)| n),
            4 => b.target.map_or(0, |i| i as u32 + 1),
            5 => b.flight.map_or(0, |(i, _, _)| i as u32 + 1),
            _ => 0,
        }
    }
    pub(crate) fn siege_tick(&mut self) {
        let Some(f) = scenario::forts() else { return };
        let mut hits = Vec::new();
        for b in &mut self.batteries {
            let e = b.engine;
            b.reload = b.reload.saturating_sub(1);
            if let Some((id, n, total)) = b.flight {
                if n > 1 {
                    b.flight = Some((id, n - 1, total));
                } else {
                    hits.push((id, e));
                    b.flight = None;
                }
            }
            let Some(id) = b.target else { continue };
            let u = &mut self.units[b.id];
            let d = u.position.dist(f.aim(id));
            if !u.hold
                || u.routed
                || u.withdrawn
                || u.alive < e.crew
                || !f.solid(id)
                || !(e.min..=e.max).contains(&d)
                || (e.speed > 0. && u.ammo == 0)
            {
                b.target = None;
                continue;
            }
            if b.reload > 0 || u.reload > DT || b.flight.is_some() {
                continue;
            }
            b.reload = (e.reload / DT).round() as u32;
            if e.speed > 0. {
                u.ammo -= 1;
                u.shots += 1;
                u.reload = e.reload;
            }
            if let Some(hit) = f.impact(u.position, id, e.arc) {
                if e.speed == 0. {
                    hits.push((hit, e))
                } else {
                    let n = (u.position.dist(f.aim(hit)) / e.speed / DT).ceil().max(1.) as u32;
                    b.flight = Some((hit, n, n));
                }
            }
        }
        // Resolve all hits after launches, so firing order cannot change cover.
        for (id, e) in hits {
            if f.solid(id) {
                let damage = e.damage[&f.faces[id].spec.material];
                let hp = &f.works[id].state;
                hp.store(hp.load(Relaxed).saturating_sub(damage), Relaxed);
                if e.ignition > 0
                    && f.faces[id].spec.material == Material::Timber
                    && hp.load(Relaxed) > 0
                {
                    f.works[id].fire.fetch_max(e.ignition, Relaxed);
                    self.assault.burn(id);
                }
            }
        }
    }
}
