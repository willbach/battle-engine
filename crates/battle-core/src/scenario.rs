use crate::*;
use std::sync::OnceLock;
pub const ACTIVE: bool = PER_SIDE == 160 || cfg!(feature = "scenario-benchmark");

#[derive(Deserialize)]
struct Advance {
    #[serde(default, rename = "chargeRange")]
    charge_range: f32,
    #[serde(default, rename = "rankDelay")]
    rank_delay: u32,
    #[serde(rename = "lineZ")]
    line_z: Option<f32>,
    tick: u32,
    dx: f32,
    dz: f32,
}
#[derive(Deserialize)]
struct Group {
    #[serde(default)]
    square: bool,
    siege: Option<String>,
    #[serde(default)]
    defenses: [Option<String>; 5],
    #[serde(skip)]
    protection: Protection,
    #[serde(rename = "weaponId")]
    weapon: Option<String>,
    #[serde(rename = "sidearmId")]
    secondary: Option<String>,
    #[serde(skip)]
    keys: [u32; 2],
    side: usize,
    columns: usize,
    advance: Option<Advance>,
    kind: usize,
    count: usize,
    size: usize,
    ammo: u32,
    layout: [f32; 5],
}
#[derive(Deserialize)]
struct Objective {
    x: f32,
    y: f32,
    radius: f32,
    limit: u32,
    hold: u32,
}
#[derive(Deserialize)]
struct Headquarters {
    x: f32,
    y: f32,
}
#[derive(Deserialize, Clone, Copy)]
#[serde(rename_all = "camelCase")]
pub(crate) struct RallyRules {
    pub radius: f32,
    pub cooldown_seconds: u32,
    pub ai_trigger: f32,
}
pub(crate) fn rally_rules() -> Option<RallyRules> {
    if ACTIVE {
        field().rally
    } else {
        None
    }
}
#[derive(Deserialize)]
struct Scenario {
    #[serde(default)]
    doctrines: [Option<adaptive::Doctrine>; 2],
    #[serde(default)]
    fortifications: Vec<fort::Segment>,
    #[serde(skip)]
    forts: fort::Index,
    #[serde(skip)]
    spans: Vec<waterways::Span>,
    #[serde(default, rename = "mudIsFarmland")]
    mud_is_farmland: bool,
    rally: Option<RallyRules>,
    #[serde(default)]
    hq: Vec<Headquarters>,
    heights: Vec<f32>,
    speeds: std::collections::BTreeMap<String, [f32; 2]>,
    #[serde(skip)]
    travel: Vec<[f32; 2]>,
    groups: Vec<Group>,
    ground: Vec<String>,
    // Eastward runs in metre cells: x, z, length, depth in feet.
    #[serde(default, rename = "waterDepthFt")]
    water_depth: Vec<(i16, i16, u16, f32)>,
    #[serde(default, rename = "seasonCover")]
    season_cover: Option<Vec<String>>,
    objective: Objective,
}
static FIELD: OnceLock<Scenario> = OnceLock::new();
fn field() -> &'static Scenario {
    FIELD
        .get()
        .expect("Load a scenario before creating its world")
}
pub fn load(bytes: &[u8]) -> bool {
    let Ok(mut data) = serde_json::from_slice::<Scenario>(bytes) else {
        return false;
    };
    if data.rally.is_some_and(|r| {
        !(1.0..=320.0).contains(&r.radius)
            || !(1..=3600).contains(&r.cooldown_seconds)
            || !(23.0..=55.0).contains(&r.ai_trigger)
    }) {
        return false;
    }
    if !ACTIVE
        || (0..2).any(|side| {
            data.groups
                .iter()
                .filter(|g| g.side == side)
                .map(|g| g.count)
                .sum::<usize>()
                > PER_SIDE
        })
        || data.heights.len() != 6561
        || data.season_cover.as_ref().is_some_and(|rows| {
            rows.len() != 321
                || rows
                    .iter()
                    .any(|r| r.len() != 321 || !r.bytes().all(|c| b"-foBq".contains(&c)))
        })
        || data.ground.len() != 321
        || data.ground.iter().any(|r| r.len() != 321 || !r.is_ascii())
        || data.groups.iter().any(|g| {
            g.siege
                .as_ref()
                .is_some_and(|k| !matches!(g.kind, 4 | 5) || !fort::valid_engine(k, g.size))
                || g.side > 1
                || g.advance.as_ref().is_some_and(|a| {
                    a.tick == 0
                        || !(0.0..=320.).contains(&a.charge_range)
                        || a.rank_delay > 3600
                        || a.line_z.is_some_and(|z| !(-160.0..=160.).contains(&z))
                })
                || (g.square && (g.kind % 11 != 3 || g.size < 12))
                || g.kind >= 33
                || g.count > PER_SIDE
                || g.size > 100
                || g.columns == 0
                || g.columns > 20
                || g.layout[0] < 1.
        })
    {
        return false;
    }
    for g in &mut data.groups {
        let Some(protection) = Protection::named(&g.defenses) else {
            return false;
        };
        if g.defenses[4].is_some() && !matches!(g.kind, 1 | 12 | 23) {
            return false;
        }
        g.protection = protection;
        if g.weapon.is_none() && g.secondary.is_some() {
            return false;
        }
        for (i, name) in [g.weapon.as_ref(), g.secondary.as_ref()]
            .into_iter()
            .enumerate()
        {
            if let Some(name) = name {
                let Some(key) = arsenal::weapon_id(name, g.kind, i == 1) else {
                    return false;
                };
                g.keys[i] = key;
            }
        }
        if g.kind % 11 == 3 && g.keys[1] != 0 && !arsenal::takes_bayonet(g.keys[0]) {
            return false;
        }
    }
    data.travel = vec![[0.; 2]; 256];
    for (key, value) in &data.speeds {
        if key.len() == 1 {
            data.travel[key.as_bytes()[0] as usize] = *value
        }
    }
    // Compile depth into the same surface grid used by pathfinding and motion.
    // Preserve bridge decks, including where a depth survey continues beneath them.
    if !data.water_depth.is_empty() {
        let mut rows: Vec<_> = data.ground.into_iter().map(String::into_bytes).collect();
        let mut seen = vec![false; 321 * 321];
        for (x, z, len, depth) in data.water_depth.drain(..) {
            if !(-160..=160).contains(&x)
                || !(-160..=160).contains(&z)
                || len == 0
                || x as i32 + len as i32 > 161
                || !(depth > 0. && depth.is_finite())
            {
                return false;
            }
            let j = (z + 160) as usize;
            let start = (x + 160) as usize;
            for i in start..start + len as usize {
                if std::mem::replace(&mut seen[j * 321 + i], true) {
                    return false;
                }
                match rows[j][i] {
                    b'w' | b'v' => rows[j][i] = if depth <= 4. { b'v' } else { b'w' },
                    b'b' => (),
                    _ => return false,
                }
            }
        }
        data.ground = rows
            .into_iter()
            .map(|r| String::from_utf8(r).unwrap())
            .collect();
    }
    // Old scenarios may contain the former blanket 0.6 ford multiplier.
    data.travel[b'w' as usize] = [0.; 2];
    data.travel[b'v' as usize] = [1.; 2];
    let Some(index) = fort::Index::build(&data.fortifications) else {
        return false;
    };
    data.forts = index;
    let Some(spans) = waterways::survey(&data.ground) else {
        return false;
    };
    data.spans = spans;
    FIELD.set(data).is_ok()
}
pub(crate) fn forts() -> Option<&'static fort::Index> {
    if !ACTIVE {
        return None;
    }
    let data = field();
    (!data.fortifications.is_empty()).then_some(&data.forts)
}
pub(crate) fn spans() -> &'static [waterways::Span] {
    if ACTIVE {
        &field().spans
    } else {
        &[]
    }
}
pub fn ford(p: Point) -> bool {
    ACTIVE && surface(p) == b'v'
}
pub fn gait(running: bool, mounted: bool, in_ford: bool) -> f32 {
    if !running {
        0.55
    } else if !in_ford {
        1.
    } else if mounted {
        0.75
    } else {
        0.55
    }
}
pub fn speed(p: Point, mounted: bool) -> f32 {
    if forts().is_some_and(|f| f.occupied(p, mounted)) {
        return 0.;
    }
    let normal = field().travel[surface(p) as usize][mounted as usize];
    if forts().is_some_and(|f| f.rubble(p)) {
        normal * if mounted { 0.35 } else { 0.6 }
    } else {
        normal
    }
}
pub fn height(p: Point) -> f32 {
    let x = ((p.x + 160.) / 4.).clamp(0., 79.99999);
    let z = ((p.z + 160.) / 4.).clamp(0., 79.99999);
    let i = x as usize + 81 * z as usize;
    let h = &field().heights;
    let row = |i: usize| h[i] + x.fract() * (h[i + 1] - h[i]);
    row(i) + z.fract() * (row(i + 81) - row(i))
}
pub fn setup(specs: &mut [Spec]) {
    for g in &field().groups {
        // Match the compact deployment lanes without giving the whole army a shield wall.
        let s = &mut specs[g.kind];
        s.spacing = if s.sidearm.is_some() {
            1.42
        } else {
            (s.radius * 2. + 0.04).max(1.254)
        };

        specs[g.kind].ammo = g.ammo;
    }
    // Empty storage at the end of each army.
    specs[11].count = 0;
}
pub(crate) fn deploy(id: usize) -> (usize, Point, usize, [u32; 2], Protection, usize, bool) {
    let mut k = id % PER_SIDE;
    for g in field().groups.iter().filter(|g| g.side == id / PER_SIDE) {
        if k < g.count {
            let [lanes, x, z, dx, dz] = g.layout;
            let col = (k % lanes as usize) as f32;
            let row = (k / lanes as usize) as f32;
            return (
                g.kind,
                Point {
                    x: x + (col - (lanes - 1.) * 0.5) * dx,
                    z: z + row * dz,
                },
                g.columns,
                g.keys,
                g.protection,
                g.size,
                g.square,
            );
        }
        k -= g.count;
    }
    (
        11,
        Point::default(),
        10,
        [0, 0],
        Protection::default(),
        0,
        false,
    )
}
// A scripted reserve cannot leave its line before its assigned departure.
pub(crate) fn awaiting_advance(id: usize, tick: u32) -> bool {
    if !ACTIVE || id < PER_SIDE {
        return false;
    }
    let mut index = id - PER_SIDE;
    for g in field().groups.iter().filter(|g| g.side == 1) {
        if index < g.count {
            let rank = (index / g.layout[0] as usize) as u32;
            return g
                .advance
                .as_ref()
                .is_some_and(|a| tick < a.tick.saturating_add(rank.saturating_mul(a.rank_delay)));
        }
        index -= g.count;
    }
    false
}
pub(crate) fn wet_field(code: u8, rain: usize) -> bool {
    (code == b'c' && rain > 0) || (code == b'm' && field().mud_is_farmland)
}
pub fn cover(p: Point) -> u8 {
    let Some(rows) = &field().season_cover else {
        return surface(p);
    };
    let coord = |x: f32| (x.round() + 160.).clamp(0., 320.) as usize;
    rows[coord(p.z)].as_bytes()[coord(p.x)]
}
pub fn surface(p: Point) -> u8 {
    let coord = |x: f32| (x.round() + 160.).clamp(0., 320.) as usize;
    field().ground[coord(p.z)].as_bytes()[coord(p.x)]
}
fn objective_distance_sq(p: Point) -> f32 {
    let o = &field().objective;
    let dx = 125. - p.z / 1.1 - o.x;
    let dy = 70. + p.x / 2.5 - o.y;
    dx * dx + dy * dy
}
pub(crate) fn inside_objective(p: Point) -> bool {
    let radius = field().objective.radius;
    objective_distance_sq(p) <= radius * radius
}

// Keep each formation on its own radial approach. A common destination
// would cause the order budget to reject reinforcements as duplicates.
pub(crate) fn objective_entry(p: Point, center: Point) -> Point {
    let distance = objective_distance_sq(p).sqrt().max(0.01);
    let scale = (0.65 * field().objective.radius / distance).clamp(0., 1.);
    center.add(p.sub(center).mul(scale))
}
// Project onto a slightly inset capture ellipse. A radial approach
// would pull both flanks toward the center and waste time under charge.
pub(crate) fn defensive_entry(p: Point, center: Point) -> Point {
    let radius = field().objective.radius * 0.94;
    let a = (2.5 * radius).powi(2);
    let b = (1.1 * radius).powi(2);
    let delta = p.sub(center);
    let project = |t: f32| {
        center.add(Point {
            x: delta.x * a / (a + t),
            z: delta.z * b / (b + t),
        })
    };
    let mut lo = 0.;
    let mut hi = a.max(b) + p.dist(center) * a.max(b).sqrt();
    for _ in 0..12 {
        let mid = (lo + hi) * 0.5;
        if objective_distance_sq(project(mid)) > radius * radius {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    project(hi)
}
impl World {
    pub(crate) fn advance_attackers(&mut self) {
        if !self.ai {
            return;
        }
        let mut start = PER_SIDE;
        for g in field().groups.iter().filter(|g| g.side == 1) {
            if let Some(a) = &g.advance {
                if self.ticks == a.tick
                    || (a.rank_delay > 0
                        && self.ticks > a.tick
                        && (self.ticks - a.tick) % a.rank_delay == 0)
                {
                    for id in start..(start + g.count).min(FORMATIONS) {
                        let rank = ((id - start) / g.layout[0] as usize) as u32;
                        let u = &self.units[id];
                        if self.ticks != a.tick.saturating_add(rank * a.rank_delay)
                            || u.control.manual
                            || u.alive == 0
                            || u.routed
                            || u.withdrawn
                            || u.control.routed_at != 0
                        {
                            continue;
                        }
                        let z = a
                            .line_z
                            .map_or(u.position.z + a.dz, |z| z - rank as f32 * 4.);
                        self.command(id, u.position.x + a.dx, z, std::f32::consts::PI, u.columns);
                        if a.charge_range > 0. {
                            self.units[id].control.assault_range = a.charge_range;
                            self.set_running(id, false);
                        }
                    }
                }
            }
            start += g.count;
        }
    }
    pub(crate) fn score_line(&mut self) {
        let o = &field().objective;
        let mut inside = [false; 2];
        for (id, u) in self.units.iter().enumerate() {
            if u.alive > 0 && !u.routed && !u.withdrawn && inside_objective(u.position) {
                inside[id / PER_SIDE] = true
            }
        }
        self.control[1] = if inside == [false, true] {
            self.control[1] + 1.
        } else {
            0.
        };
        if self.control[1] >= (30 * o.hold) as f32 || self.combat_ticks >= 30 * o.limit {
            self.winner = (self.control[1] >= (30 * o.hold) as f32) as i32;
            self.phase = 2;
            self.end_reason = 1;
        }
    }
}

// Bind the command banner to the deployed formation closest to each headquarters.
pub fn leaders(units: &[Formation]) -> [usize; 2] {
    if !ACTIVE {
        return [0, PER_SIDE];
    }
    std::array::from_fn(|side| {
        let first = side * PER_SIDE;
        let Some(hq) = field().hq.get(side) else {
            return first;
        };
        let p = Point {
            x: (hq.y - 70.) * 2.5,
            z: (125. - hq.x) * 1.1,
        };
        (first..first + PER_SIDE)
            .filter(|&i| units[i].alive > 0)
            .min_by(|&i, &j| {
                units[i]
                    .position
                    .dist(p)
                    .total_cmp(&units[j].position.dist(p))
            })
            .unwrap_or(first)
    })
}

pub(crate) fn batteries(units: &mut [Formation]) -> Vec<fort::Battery> {
    let mut next = [0, PER_SIDE];
    let mut result = Vec::new();
    if ACTIVE {
        for g in &field().groups {
            for _ in 0..g.count {
                let id = next[g.side];
                if let Some(k) = &g.siege {
                    if id < (g.side + 1) * PER_SIDE {
                        units[id].ammo = if k == "ram" { 0 } else { g.ammo };
                        units[id].reload = 0.;
                        units[id].fire = false;
                        result.push(fort::Battery::new(id, k));
                    }
                }
                next[g.side] += 1;
            }
        }
    }
    result
}

pub(crate) fn adaptive_rules() -> ([Option<adaptive::Doctrine>; 2], Point, u32) {
    let o = &field().objective;
    let center = Point {
        x: (o.y - 70.) * 2.5,
        z: (125. - o.x) * 1.1,
    };
    (field().doctrines, center, o.limit * 30)
}
