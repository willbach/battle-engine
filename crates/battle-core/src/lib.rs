pub use protection::item_reduction;
mod protection;
use protection::{Impact, Protection};
mod adaptive;
mod advanced;
mod ambush_ai;
mod army_plan;
#[cfg(test)]
mod army_trials;
mod arsenal;
mod combat;
#[cfg(test)]
mod combat_trials;
mod contact;
mod fort;
mod resolve;
mod stamina;
use stamina::Footing;
pub use stamina::Load;
pub mod scenario;
mod tactics;
use tactics::*;
mod terrain;
use terrain::Hiding;
mod weather;
use weather::*;
mod columns;
mod equipment;
#[cfg(test)]
mod formation_tests;
mod passage;
mod waterways;
use equipment::*;
mod navigation;
mod slope;
use slope::Travel;
mod spatial;
#[cfg(test)]
mod tests;
use serde::Deserialize;
use spatial::Grid;
use std::collections::VecDeque;
include!(concat!(env!("OUT_DIR"), "/capacity.rs"));
pub const PER_UNIT: usize = 100;
pub const SOLDIERS: usize = FORMATIONS * PER_UNIT;
pub const PROJECTILE_CAP: usize = 1024 * FORMATIONS / 20;
pub const SOLDIER_STRIDE: usize = 8;
pub const UNIT_STRIDE: usize = 40;
pub const UNIT_OFFSET: usize = SOLDIERS * SOLDIER_STRIDE;
pub const PROJECTILE_OFFSET: usize = UNIT_OFFSET + FORMATIONS * UNIT_STRIDE;
pub const META_OFFSET: usize = PROJECTILE_OFFSET + PROJECTILE_CAP * 8;
pub const SNAPSHOT_FLOATS: usize = META_OFFSET + 20;
pub const DT: f32 = 1. / 30.;
pub const OBSTACLES: &[(f32, f32, f32)] = if scenario::ACTIVE {
    &[]
} else {
    &[(-48., 0., 13.), (43., -12., 16.), (8., 57., 10.)]
};
// A test-only control has no elevation, patches or rock clearance zones.
pub(crate) fn flat_control(map: usize) -> bool {
    cfg!(test) && map == usize::MAX
}
pub(crate) fn obstacles(map: usize) -> &'static [(f32, f32, f32)] {
    if flat_control(map) {
        &[]
    } else {
        OBSTACLES
    }
}
pub const ROSTER: [usize; 10] = [0, 0, 1, 0, 1, 2, 3, 2, 4, 5];
#[derive(Clone, Copy, Debug, Default)]
pub struct Point {
    pub x: f32,
    pub z: f32,
}
impl Point {
    pub fn dist(self, b: Self) -> f32 {
        self.sub(b).length()
    }
    pub fn length(self) -> f32 {
        (self.x * self.x + self.z * self.z).sqrt()
    }
    pub fn sub(self, b: Self) -> Self {
        Self {
            x: self.x - b.x,
            z: self.z - b.z,
        }
    }
    pub fn add(self, b: Self) -> Self {
        Self {
            x: self.x + b.x,
            z: self.z + b.z,
        }
    }
    pub fn mul(self, v: f32) -> Self {
        Self {
            x: self.x * v,
            z: self.z * v,
        }
    }
    pub fn norm(self) -> Self {
        let d = self.length();
        if d > 0.0001 {
            self.mul(1. / d)
        } else {
            Self::default()
        }
    }
    pub fn dot(self, b: Self) -> f32 {
        self.x * b.x + self.z * b.z
    }
}
pub fn terrain_height(p: Point) -> f32 {
    (p.x * 0.021).sin() * (p.z * 0.025).cos() * 2.4 + ((p.x + p.z) * 0.012).sin() * 1.8
}
pub fn front(angle: f32) -> Point {
    Point {
        x: -angle.sin(),
        z: -angle.cos(),
    }
}
pub fn facing_to(a: Point, b: Point) -> f32 {
    let d = b.sub(a);
    (-d.x).atan2(-d.z)
}
#[derive(Clone, Copy, Deserialize, Debug)]
pub struct Spec {
    pub id: usize,
    pub base_kind: usize,
    pub sidearm: Option<Weapon>,
    pub count: usize,
    pub health: f32,
    pub speed: f32,
    pub stamina: f32,
    pub load: Load,
    pub radius: f32,
    pub spacing: f32,
    pub attack: f32,
    pub defense: f32,
    pub armor: f32,
    pub damage: f32,
    pub melee_seconds: f32,
    pub charge: f32,
    pub category: Category,
    pub hiding: Hiding,
    pub weapon: Weapon,
    pub shield: f32,
    pub reach: f32,
    pub min_reach: f32,
    pub melee_penetration: f32,
    pub shield_break: f32,
    pub mass: f32,
    pub matchup_bonuses: Matchups,
    pub morale: f32,
    pub range: f32,
    pub min_range: f32,
    pub reload: f32,
    pub ammo: u32,
    pub shot_damage: f32,
    pub penetration: f32,
    pub blast: f32,
    pub shock: f32,
    pub flight_speed: f32,
    pub gravity: f32,
}
#[derive(Clone, Debug)]
pub struct Formation {
    reaction: adaptive::Reaction,
    square_until: u32,
    square_files: Option<Box<[u8; PER_UNIT]>>,
    pub position: Point,
    pub goal: Point,
    pub angle: f32,
    pub facing: f32,
    pub columns: usize,
    pub route: VecDeque<Point>,
    track: VecDeque<Point>,
    detour: Option<passage::Detour>,
    crossing: Option<columns::Crossing>,
    protection: Protection,
    kit: Option<Box<arsenal::Kit>>,
    pub kind: usize,
    pub alive: usize,
    pub initial_size: usize,
    pub morale: f32,
    pub fatigue: f32,
    pub running: bool,
    pub density: usize,
    pub melee_mode: bool,
    pub cohesion: f32,
    pub disruption: f32,
    pub shock: f32,
    pub routed: bool,
    pub withdrawn: bool,
    pub target: Option<usize>,
    pub hold: bool,
    pub fire: bool,
    pub reload: f32,
    pub ammo: u32,
    pub runup: f32,
    pub charge: f32,
    pub charge_epoch: u32,
    pub state: u32,
    pub shots: u32,
    // Tick, shooter and original target for the rest of a paid firearm volley.
    gun_fire: VecDeque<(u32, usize, usize)>,
    ready_ticks: u32,
    pub losses_recent: f32,
    pub blocked_fire: bool,
    pub repositioning: bool,
    pub terrain: i32,
    pub motion: bool,
    pub concealed: bool,
    pub enemy_visible: bool,
    pub revealed: f32,
    pub hide_reason: u32,
    pub last_known: Point,
    pub last_seen: i32,
    pub searching: bool,
    pub search_cursor: usize,
    pub ambush: bool,
    pub ambush_ready: u8,
    rush: Option<(usize, u32)>,
    ambush_loss: f32,
    prior_fire: bool,
    pub ambush_cooldown: f32,
    pub ambushed: f32,
    pub flank: f32,
    pub kills: u32,
    pub role: u32,
    trap: Option<ambush_ai::Trap>,
    trap_retry: u32,
    observed: Option<Point>,
    pub waypoints: VecDeque<Waypoint>,
    pub control: advanced::Control,
}
#[derive(Clone, Copy, Debug)]
pub struct Soldier {
    pub p: Point,
    pub hp: f32,
    pub unit: usize,
    pub cooldown: f32,
    pub strain: f32,
    pub checked: f32,
    pub pending_strain: f32,
    pub radius: f32,
    pub charge_epoch: u32,
    pub action: f32,
    pub escaped: bool,
}
impl Soldier {
    pub fn active(&self) -> bool {
        self.hp > 0. && !self.escaped
    }
}
#[derive(Clone, Debug)]
pub struct Projectile {
    pub distance: f32,
    pub p: Point,
    pub y: f32,
    pub velocity: Point,
    pub vy: f32,
    pub gravity: f32,
    pub age: f32,
    pub life: f32,
    pub kind: usize,
    pub source: usize,
    pub damage: f32,
    pub penetration: f32,
    pub blast: f32,
    pub shock: f32,
}
pub struct World {
    batteries: Vec<fort::Battery>,
    assault: fort::Assault,
    #[cfg(test)]
    legacy_fire_ai: [bool; 2],
    #[cfg(test)]
    local_only: [bool; 2],
    #[cfg(feature = "audit")]
    pub attempts: [u32; 2],
    #[cfg(feature = "profile")]
    pub profile: [f64; 15],
    pub weather: Weather,
    pub weather_rules: WeatherRules,
    pub units: Vec<Formation>,
    pub soldiers: Vec<Soldier>,
    pub specs: Vec<Spec>,
    pub projectiles: Vec<Projectile>,
    pub ticks: u32,
    pub phase: u32,
    pub winner: i32,
    pub ai: bool,
    pub player_ai: bool,
    pub(crate) grid: Grid,
    contacts: spatial::Contacts,
    pub(crate) rng: u32,
    pub(crate) damage: Vec<f32>,
    pub(crate) damage_source: Vec<Option<usize>>,
    pub(crate) corrections: Vec<Point>,
    pub leaders: [usize; 2],
    pub(crate) rally_ready: [u32; 2],
    pub impacts: u32,
    #[cfg(test)]
    gun_events: Vec<(u32, usize, u32, u32)>,
    pub fired: Vec<u32>,
    pub map: usize,
    pub difficulty: usize,
    pub objective: usize,
    pub control: [f32; 2],
    pub combat_ticks: u32,
    pub end_reason: u32,
}
fn slot(unit: &Formation, spec: Spec, index: usize) -> Point {
    slot_with_rotation(unit, spec, index, unit.angle.sin_cos())
}
fn slot_with_rotation(unit: &Formation, spec: Spec, index: usize, (s, c): (f32, f32)) -> Point {
    if unit.square() && unit.initial_size >= 12 {
        let q = contact::square_slot(index, unit.initial_size);
        return unit.position.add(
            Point {
                x: q.x * c + q.z * s,
                z: -q.x * s + q.z * c,
            }
            .mul(spacing(unit, spec)),
        );
    }
    let columns = unit.columns.min(unit.alive.max(1));
    let rows = unit.alive.max(1).div_ceil(columns);
    let x = (index % columns) as f32 - (columns - 1) as f32 / 2.;
    let z = (index / columns) as f32 - (rows - 1) as f32 / 2.;
    unit.position.add(Point {
        x: (x * c + z * s) * spacing(unit, spec),
        z: (-x * s + z * c) * spacing(unit, spec),
    })
}
impl Default for World {
    fn default() -> Self {
        Self::new()
    }
}
impl World {
    pub fn new() -> Self {
        let mut specs: Vec<Spec> =
            serde_json::from_str(include_str!("../../../content/unit-types.json"))
                .expect("valid unit types");
        assert!(!specs.is_empty());
        for (i, s) in specs.iter().enumerate() {
            assert_eq!(s.id, i);
            assert!(s.count <= PER_UNIT)
        }
        if scenario::ACTIVE {
            scenario::setup(&mut specs);
            if let Some(f) = scenario::forts() {
                f.restore()
            }
        }
        let mut units = (0..FORMATIONS)
            .map(|i| {
                let kind = ROSTER[i % 10];
                let lanes = if PER_SIDE >= 125 {
                    16
                } else if PER_SIDE > 20 {
                    10
                } else {
                    5
                };
                let rows = PER_SIDE.div_ceil(lanes);
                let p = Point {
                    x: ((i % PER_SIDE % lanes) as f32 - (lanes - 1) as f32 / 2.)
                        * (if lanes == 5 {
                            43.
                        } else if lanes == 16 {
                            17.
                        } else {
                            27.
                        }),
                    z: (if i < PER_SIDE { 1. } else { -1. })
                        * ((if PER_SIDE == 10 {
                            70.
                        } else if lanes == 16 {
                            23.
                        } else {
                            35.
                        }) + ((i % PER_SIDE) / lanes) as f32
                            * (if PER_SIDE == 10 {
                                38.
                            } else {
                                (if lanes == 16 { 105. } else { 80. }) / (rows.max(2) - 1) as f32
                            })),
                };
                let (kind, p, columns, keys, protection, size, square) = if scenario::ACTIVE {
                    scenario::deploy(i)
                } else {
                    (
                        kind,
                        p,
                        10,
                        [0, 0],
                        Protection::default(),
                        specs[kind].count,
                        false,
                    )
                };
                let spec = specs[kind];
                let a = if i < PER_SIDE {
                    0.
                } else {
                    std::f32::consts::PI
                };
                Formation {
                    reaction: Default::default(),
                    square_until: 0,
                    square_files: None,
                    position: p,
                    goal: p,
                    angle: a,
                    facing: a,
                    columns: if spec.category == Category::Siege {
                        6
                    } else {
                        columns
                    },
                    route: VecDeque::new(),
                    track: VecDeque::new(),
                    detour: None,
                    crossing: None,
                    protection,
                    kit: arsenal::resolve(&specs, kind, keys),
                    kind,
                    alive: size,
                    initial_size: size,
                    morale: spec.morale,
                    fatigue: 0.,
                    running: !square,
                    density: if square { 2 } else { 1 },
                    melee_mode: false,
                    cohesion: 1.,
                    disruption: 0.,
                    shock: 0.,
                    routed: false,
                    withdrawn: size == 0,
                    target: None,
                    hold: true,
                    fire: true,
                    reload: 0.5 + (i % PER_SIDE % 4) as f32 * 0.2,
                    ammo: spec.ammo,
                    runup: 0.,
                    charge: 0.,
                    charge_epoch: 0,
                    state: 0,
                    shots: 0,
                    gun_fire: VecDeque::new(),
                    ready_ticks: 0,
                    losses_recent: 0.,
                    blocked_fire: false,
                    repositioning: false,
                    terrain: -1,
                    motion: false,
                    concealed: false,
                    enemy_visible: true,
                    revealed: 0.,
                    hide_reason: 0,
                    last_known: Point::default(),
                    last_seen: -1,
                    searching: false,
                    search_cursor: 0,
                    ambush: false,
                    ambush_ready: 0,
                    rush: None,
                    ambush_loss: 0.,
                    prior_fire: false,
                    ambush_cooldown: 0.,
                    ambushed: 0.,
                    flank: 0.,
                    kills: 0,
                    role: 0,
                    trap: None,
                    trap_retry: 0,
                    observed: None,
                    waypoints: VecDeque::new(),
                    control: advanced::Control {
                        shield_size: protection.size().unwrap_or_else(|| {
                            if protection.custom() {
                                0
                            } else {
                                default_shield(spec)
                            }
                        }),
                        ..Default::default()
                    },
                }
            })
            .collect::<Vec<_>>();
        let soldiers = (0..SOLDIERS)
            .map(|i| {
                let u = &units[i / PER_UNIT];
                let spec = specs[u.kind];
                Soldier {
                    p: slot(u, spec, i % PER_UNIT),
                    hp: if i % PER_UNIT < u.initial_size {
                        spec.health
                    } else {
                        0.
                    },
                    unit: i / PER_UNIT,
                    strain: 0.,
                    pending_strain: 0.,
                    checked: 0.,
                    cooldown: (i % (PER_SIDE * PER_UNIT) % 17) as f32 * 0.04,
                    radius: spec.radius,
                    charge_epoch: 0,
                    action: 0.,
                    escaped: false,
                }
            })
            .collect::<Vec<_>>();
        let mut grid = Grid::new();
        grid.rebuild(&soldiers);
        let mut world = Self {
            contacts: spatial::Contacts::new(),
            assault: Default::default(),
            batteries: scenario::batteries(&mut units),
            #[cfg(feature = "profile")]
            profile: [0.; 15],
            weather: Weather::default(),
            weather_rules: serde_json::from_str(include_str!("../../../content/weather.json"))
                .expect("valid weather rules"),
            leaders: scenario::leaders(&units),
            units,
            soldiers,
            #[cfg(test)]
            gun_events: Vec::new(),
            fired: vec![0; specs.len()],
            specs,
            projectiles: Vec::new(),
            ticks: 0,
            phase: 0,
            winner: -1,
            ai: false,
            player_ai: false,
            grid,
            rng: 123456789,
            damage: vec![0.; SOLDIERS],
            damage_source: vec![None; SOLDIERS],
            corrections: vec![Point::default(); SOLDIERS],
            #[cfg(feature = "audit")]
            attempts: [0; 2],
            rally_ready: [0; 2],
            impacts: 0,
            map: 0,
            #[cfg(test)]
            legacy_fire_ai: [false; 2],
            #[cfg(test)]
            local_only: [false; 2],
            difficulty: 1,
            objective: 0,
            control: [0.; 2],
            combat_ticks: 0,
            end_reason: 0,
        };
        // The deployment snapshot must not expose concealed scenario troops.
        if scenario::ACTIVE {
            world.update_concealment();
        }
        world
    }
    pub fn automated(&self, id: usize) -> bool {
        !scenario::ACTIVE
            && !self.units[id].control.manual
            && if id < PER_SIDE {
                self.player_ai
            } else {
                self.ai
            }
    }
    pub fn configure(&mut self, id: usize, kind: usize) -> bool {
        let Some(spec) = self.specs.get(kind) else {
            return false;
        };
        self.configure_size(id, kind, spec.count)
    }
    pub fn configure_size(&mut self, id: usize, kind: usize, count: usize) -> bool {
        if scenario::ACTIVE
            || self.phase != 0
            || id >= FORMATIONS
            || kind >= self.specs.len()
            || count == 0
            || count > self.specs[kind].count
        {
            return false;
        }
        let spec = self.specs[kind];
        if spec.category == Category::Cavalry {
            let mut candidate = self.units[id].clone();
            candidate.kind = kind;
            candidate.density = 1;
            candidate.alive = count;
            candidate.columns = 10;
            if (0..count)
                .any(|i| terrain::forbidden_on(self.map, slot(&candidate, spec, i), spec.radius))
            {
                return false;
            }
        }
        let u = &mut self.units[id];
        u.crossing = None;
        u.cancel_ambush();
        u.ambush_ready = 0;
        u.kit = None;
        u.protection = Protection::default();
        u.kind = kind;
        u.melee_mode = false;
        u.density = 1;
        u.control.shield_size = default_shield(spec);
        u.alive = count;
        u.initial_size = count;
        u.square_files = None;
        u.square_until = 0;
        u.morale = spec.morale;
        u.ammo = spec.ammo;
        u.gun_fire.clear();
        u.ready_ticks = 0;
        u.shots = 0;
        u.columns = if spec.category == Category::Siege {
            6
        } else {
            10
        };
        u.route.clear();
        u.target = None;
        u.goal = u.position;
        u.fatigue = 0.;
        u.repositioning = false;
        u.shock = 0.;
        u.cohesion = 1.;
        u.disruption = 0.;
        for i in 0..PER_UNIT {
            let s = &mut self.soldiers[id * PER_UNIT + i];
            s.p = slot(u, spec, i);
            s.hp = if i < count { spec.health } else { 0. };
            s.radius = spec.radius;
            s.escaped = false;
        }
        self.grid.rebuild(&self.soldiers);
        self.update_concealment();
        true
    }
    pub fn set_running(&mut self, id: usize, running: bool) {
        if id >= FORMATIONS || self.phase == 2 {
            return;
        }
        let u = &mut self.units[id];
        if u.routed || u.withdrawn || u.alive == 0 {
            return;
        }
        u.running = running && u.density != 2 && u.fatigue < 100.;
        if !u.running {
            u.runup = 0.;
            u.charge = 0.;
        }
    }
    /// Set a reproducible combat seed before battle. Zero maps to one.
    pub fn set_seed(&mut self, seed: u32) {
        if self.phase == 0 {
            self.rng = seed.max(1);
        }
    }
    // Visit both contiguous army blocks without moving public IDs or snapshots.
    fn ordered(count: usize, first: usize) -> impl Iterator<Item = usize> {
        let start = first * (count / 2);
        (start..count).chain(0..start)
    }
    pub fn begin(&mut self, ai: bool) {
        if self.phase == 0 {
            // Deployment fixes the identity of each block even if clients swap
            // army indices. Alternate combat priority each tick.
            // Use each deployed line's center so a detached scout cannot
            // reverse the army's home edge. Scripted exits have fixed sides.
            let anchor = |side: usize| {
                let mut center = Point::default();
                let mut count = 0;
                for u in &self.units[side * PER_SIDE..(side + 1) * PER_SIDE] {
                    if u.alive > 0 && !u.withdrawn {
                        center = center.add(u.position);
                        count += 1;
                    }
                }
                (
                    center.z / count.max(1) as f32,
                    center.x / count.max(1) as f32,
                )
            };
            self.grid.first = usize::from(
                !scenario::ACTIVE && !matches!(self.objective, 2..=4 | 6) && anchor(1) > anchor(0),
            );
            self.phase = 1;
            self.ticks = 0;
            for u in &mut self.units {
                if u.last_seen >= 0 {
                    u.last_seen = 0;
                }
            }
            self.ai = ai;
            // Exit objectives start inside deployment zones, even after free placement.
            if (2..=4).contains(&self.objective) {
                for id in 0..FORMATIONS {
                    let sign = if id < PER_SIDE { 1. } else { -1. };
                    let z = self.units[id].position.z * sign;
                    if !(35. ..=105.).contains(&z) {
                        let mut p = self.units[id].position;
                        p.z = 80. * sign;
                        if self.specs[self.units[id].kind].category == Category::Cavalry {
                            for x in [p.x, -125., -90., 0., 90., 125.] {
                                let candidate = Point { x, z: p.z };
                                if !terrain::forbidden_on(self.map, candidate, 18.) {
                                    p = candidate;
                                    break;
                                }
                            }
                        }
                        self.units[id].position = p;
                        self.units[id].goal = p;
                        self.units[id].route.clear();
                        self.units[id].waypoints.clear();
                        for (rank, s) in self.soldiers[id * PER_UNIT..(id + 1) * PER_UNIT]
                            .iter_mut()
                            .enumerate()
                        {
                            s.p = slot(&self.units[id], self.specs[self.units[id].kind], rank);
                        }
                    }
                }
            }
            if self.objective == 6 {
                for id in [
                    PER_SIDE - 3,
                    PER_SIDE - 2,
                    PER_SIDE - 1,
                    FORMATIONS - 3,
                    FORMATIONS - 2,
                    FORMATIONS - 1,
                ] {
                    self.units[id].withdrawn = true;
                    for s in &mut self.soldiers[id * PER_UNIT..(id + 1) * PER_UNIT] {
                        s.escaped = true;
                    }
                }
            }
        }
    }
    pub fn command(&mut self, id: usize, x: f32, z: f32, facing: f32, columns: usize) {
        if id >= FORMATIONS
            || self.phase == 2
            || ![x, z, facing].iter().all(|v| v.is_finite())
            || self.units[id].routed
            || self.units[id].withdrawn
            || self.units[id].alive == 0
        {
            return;
        }
        let u = &mut self.units[id];
        u.role = 0;
        u.control.mode = 0;
        u.detour = None;
        u.crossing = None;
        u.control.progress = f32::INFINITY;
        u.control.retries = 0;
        u.control.reason = 0;
        u.control.speed_cap = 100.;
        u.waypoints.clear();
        u.searching = false;
        u.cancel_ambush();
        u.repositioning = false;
        u.goal = Point {
            x: x.clamp(-140., 140.),
            z: z.clamp(-140., 140.),
        };
        u.facing = facing;
        u.columns = columns.clamp(5, 20);
        u.route = navigation::route_on(self.map, u.position, u.goal, u.dressed(self.specs[u.kind]));
        u.target = None;
        u.hold = false;
        u.runup = 0.;
    }
    pub fn attack(&mut self, id: usize, target: usize) {
        if id >= FORMATIONS
            || target >= FORMATIONS
            || id / PER_SIDE == target / PER_SIDE
            || self.phase != 1
            || self.units[id].routed
            || self.units[id].withdrawn
            || self.units[id].alive == 0
            || self.units[target].alive == 0
            || self.units[target].routed
            || !self.visible_to(target, id / PER_SIDE)
        {
            return;
        }
        self.units[id].role = 0;
        self.units[id].control.mode = 0;
        self.units[id].waypoints.clear();
        self.units[id].searching = false;
        if self.units[id].ambush {
            self.units[id].cancel_ambush();
            self.units[id].fire = true;
        }
        self.units[id].crossing = None;
        self.units[id].target = Some(target);
        self.units[id].hold = false;
        self.units[id].route.clear();
        self.units[id].runup = 0.;
    }
    pub fn hold(&mut self, id: usize) {
        if let Some(u) = self.units.get_mut(id) {
            if u.routed {
                return;
            }
            u.crossing = None;
            u.role = 0;
            u.control.mode = 0;
            u.waypoints.clear();
            u.searching = false;
            u.cancel_ambush();
            u.route.clear();
            u.goal = u.position;
            u.target = None;
            u.hold = true;
            u.facing = u.angle;
            u.charge = 0.;
            u.runup = 0.;
        }
    }
    pub fn fire_at_will(&mut self, id: usize, value: bool) {
        if let Some(u) = self.units.get_mut(id) {
            if u.routed || u.withdrawn || u.alive == 0 {
                return;
            }
            if value {
                u.cancel_ambush();
            }
            u.fire = value;
            if !value && equipped(self.specs[u.kind], u.control.shield_size).range > 0. {
                u.target = None;
            }
        }
    }
    pub(crate) fn random(&mut self) -> f32 {
        self.rng ^= self.rng << 13;
        self.rng ^= self.rng >> 17;
        self.rng ^= self.rng << 5;
        self.rng as f32 / u32::MAX as f32
    }
    pub fn step(&mut self) {
        macro_rules! timed {
            ($index:expr, $method:ident) => {{
                #[cfg(feature = "profile")]
                let started = std::time::Instant::now();
                self.$method();
                #[cfg(feature = "profile")]
                {
                    self.profile[$index] += started.elapsed().as_secs_f64();
                }
            }};
        }

        if self.phase == 2 {
            return;
        }
        self.ticks += 1;
        timed!(0, refresh_counts);
        if self.phase == 1 && !self.batteries.is_empty() {
            self.siege_tick();
        }
        if self.phase == 1 && self.assault.active() {
            self.assault_tick();
        }
        timed!(1, update_concealment);
        if self.phase == 1 && self.objective == 6 && self.combat_ticks == 1800 {
            for id in [
                PER_SIDE - 3,
                PER_SIDE - 2,
                PER_SIDE - 1,
                FORMATIONS - 3,
                FORMATIONS - 2,
                FORMATIONS - 1,
            ] {
                self.units[id].withdrawn = false;
                self.units[id].position = Point {
                    x: ((id % PER_SIDE) as f32 - (PER_SIDE - 2) as f32) * 35.,
                    z: if id < PER_SIDE { 130. } else { -130. },
                };
                if self.specs[self.units[id].kind].category == Category::Cavalry {
                    self.units[id].position =
                        terrain::constrain_on(self.map, self.units[id].position, 18.);
                }
                self.units[id].goal = self.units[id].position;
                for (rank, s) in self.soldiers[id * PER_UNIT..(id + 1) * PER_UNIT]
                    .iter_mut()
                    .enumerate()
                {
                    if s.hp > 0. {
                        s.escaped = false;
                        s.p = slot(&self.units[id], self.specs[self.units[id].kind], rank);
                    }
                }
            }
        }
        timed!(2, update_tactics);
        timed!(3, update_controls);
        if self.phase == 1 {
            timed!(4, orders);
        }
        timed!(5, move_units);
        timed!(6, move_soldiers);
        timed!(7, separate);
        timed!(8, update_cohesion);
        timed!(1, update_concealment);
        if self.phase == 1 {
            timed!(9, melee);
            timed!(10, shoot);
            timed!(11, fly);
            timed!(12, apply_damage);
            if self.ticks % 15 == 0 {
                timed!(13, morale);
            }
            timed!(14, outcome);
            self.update_objective();
        }
    }
    fn refresh_counts(&mut self) {
        for u in &mut self.units {
            u.alive = 0;
        }
        for s in &self.soldiers {
            if s.hp > 0. {
                self.units[s.unit].alive += 1;
            }
        }
    }
    fn move_units(&mut self) {
        let barriers = passage::barriers(self);
        let mut occupied: Vec<_> = self
            .units
            .iter()
            .enumerate()
            .filter(|(_, u)| u.alive > 0 && !u.withdrawn)
            .flat_map(|(id, u)| {
                u.crossing
                    .iter()
                    .flat_map(move |c| c.locks().iter().map(move |&key| (id, key)))
            })
            .collect();
        let positions: Vec<_> = self
            .units
            .iter()
            .map(|u| (u.position, u.alive > 0 && !u.withdrawn))
            .collect();
        for (id, u) in self.units.iter_mut().enumerate() {
            if u.alive == 0 || u.withdrawn {
                continue;
            }
            let spec = u.dressed(self.specs[u.kind]);
            if self.assault.locked(id) {
                u.motion = false;
                continue;
            }
            if u.fixed() && self.phase == 1 && !u.routed {
                u.route.clear();
                u.goal = u.position;
                u.motion = false;
                continue;
            }
            let old = u.position;
            u.motion = false;
            u.revealed = (u.revealed - DT).max(0.);
            if u.density == 2 || u.fatigue >= 100. {
                u.running = false;
                u.runup = 0.;
                u.charge = 0.;
            }
            let mounted = spec.category == Category::Cavalry;
            let in_ford = scenario::ford(u.position);
            // Preserve the run order for the far bank.
            let running = u.running && (mounted || !in_ford);
            if in_ford && !mounted {
                u.runup = 0.;
                u.charge = 0.;
            }
            let pace = tactics::travel_speed(self.map, u.position, mounted)
                * self.weather.speed(self.weather_rules, spec, u.position)
                * scenario::gait(running, mounted, in_ford)
                * if u.density == 2 { 0.8 } else { 1. };
            let mut bypass = None;
            if let Some(c) = &u.crossing {
                let active = !u.routed
                    && (!c.water() || u.route.len() >= 2)
                    && u.route.front().is_some_and(|p| c.matches(*p))
                    && c.open(id, &barriers);
                if !active {
                    u.crossing = None;
                } else if c.done(&self.soldiers[id * PER_UNIT..(id + 1) * PER_UNIT]) {
                    if c.water() {
                        // The column traversed both bank waypoints. Resume the
                        // original route only after the rear file clears the exit.
                        u.route.drain(..c.trail.as_ref().map_or(2, |t| t.consumed));
                    }
                    u.crossing = None;
                }
            }
            if u.routed {
                if spec.category == Category::Cavalry {
                    if u.route.is_empty() {
                        u.route = navigation::route_on(
                            self.map,
                            u.position,
                            Point {
                                x: u.position.x,
                                z: if id / PER_SIDE == self.grid.first {
                                    159.
                                } else {
                                    -159.
                                },
                            },
                            spec,
                        );
                    }
                    if let Some(p) = u.route.front().copied() {
                        let d = u.position.dist(p);
                        if d < 0.55 {
                            u.route.pop_front();
                        } else {
                            u.position = u.position.add(
                                p.sub(u.position)
                                    .norm()
                                    .mul((spec.speed * pace * 1.15 * DT).min(d)),
                            );
                        }
                    }
                } else {
                    u.route.clear();
                    u.position.z += if id / PER_SIDE == self.grid.first {
                        spec.speed * pace * 1.15 * DT
                    } else {
                        -spec.speed * pace * 1.15 * DT
                    };
                }
                u.facing = if id / PER_SIDE == self.grid.first {
                    std::f32::consts::PI
                } else {
                    0.
                };
                if u.position.z.abs() > 158. {
                    u.withdrawn = true;
                }
            } else if let Some(p) = u.route.front().copied() {
                if u.crossing.is_none() {
                    if let Some(c) = columns::Crossing::span(id, u, spec) {
                        if occupied
                            .iter()
                            .any(|&(other, key)| other != id && c.locks().contains(&key))
                        {
                            u.control.progress = f32::INFINITY;
                            u.runup = 0.;
                            u.charge = 0.;
                            u.state = 0;
                            continue;
                        }
                        occupied.extend(c.locks().iter().map(|&key| (id, key)));
                        u.detour = None;
                        u.crossing = Some(c);
                    }
                }
                let d = u.position.dist(p);
                let corner = d < 0.55
                    && u.route
                        .get(1)
                        .is_some_and(|&next| !Travel::from(spec).allows(self.map, old, next));
                if (d < 0.0001 || d < 0.55 && !corner)
                    && !u.crossing.as_ref().is_some_and(|c| c.water())
                {
                    u.route.pop_front();
                } else {
                    let mut heading = if let Some(c) = &u.crossing {
                        c.heading(old)
                    } else {
                        passage::heading(self.map, id, u, spec, p, &barriers)
                    };
                    if barriers.len() >= 2 && u.crossing.is_none() && heading.dist(p) > 0.001 {
                        if let Some(c) =
                            columns::Crossing::find(self.map, id, u, spec, p, &barriers)
                        {
                            if occupied
                                .iter()
                                .any(|&(other, walls)| other != id && walls == c.walls)
                            {
                                heading = old;
                            } else {
                                occupied.push((id, c.walls));
                                u.detour = None;
                                heading = c.heading(old);
                                u.crossing = Some(c);
                            }
                        }
                    }
                    if heading.dist(p) > 0.001 {
                        bypass = Some(heading);
                    }
                    let mut dir = heading.sub(u.position).norm();
                    let assault =
                        scenario::ACTIVE && u.control.assault_range > 0. && !u.control.manual;
                    let lateral = Point {
                        x: -dir.z,
                        z: dir.x,
                    };
                    let mut steer = 0.;
                    let mut clearance: f32 = 1.;
                    if assault && bypass.is_none() && u.crossing.is_none() {
                        for (j, (other, active)) in positions.iter().enumerate() {
                            if !active || j == id || j / PER_SIDE != id / PER_SIDE {
                                continue;
                            }
                            let away = u.position.sub(*other);
                            let distance = away.length();
                            // Stay in the file behind the formation ahead. Avoid a neighbour
                            // on its open side instead of always turning the whole army left.
                            if distance < 15. && dir.dot(away) < 0. {
                                let offset = lateral.dot(away);
                                // The rear ranks slow behind a packed front, but can still filter
                                // through gaps as casualties open the line.
                                let depth = (-dir.dot(away) / 13.).min(1.);
                                let width = (offset.abs() / 10.).min(1.);
                                clearance = clearance.min(depth.max(width).max(0.925));
                                steer += offset.clamp(-2., 2.) * 0.5 * (1. - distance / 15.);
                            }
                        }
                        dir = dir.add(lateral.mul(steer.clamp(-0.45, 0.45))).norm();
                    }
                    let speed = (spec.speed * pace * clearance * (1. - u.fatigue * 0.003))
                        .min(u.control.speed_cap);
                    if let Some(c) = u.crossing.as_mut() {
                        if heading.dist(old) < 0.05 {
                            c.advance += speed * DT;
                        }
                    }
                    let alignment = if u.square() {
                        1.
                    } else {
                        front(u.angle).dot(dir)
                    };
                    // Turn before advancing. Loose ranks can turn faster than close ranks.
                    let wheel = if self.phase == 1 {
                        ((alignment + 0.2) / 1.2).clamp(0.12, 1.)
                    } else {
                        1.
                    };
                    u.position = u
                        .position
                        .add(dir.mul((speed * wheel * DT).min(heading.dist(old))));
                    u.runup = if running {
                        (u.runup + u.position.dist(old)).min(30.)
                    } else {
                        0.
                    };
                }
            }
            if spec.category == Category::Cavalry {
                if scenario::ACTIVE && scenario::speed(u.position, true) == 0. {
                    u.charge = 0.;
                    u.runup = 0.;
                    u.route.clear();
                    u.position = old;
                }
                u.position = terrain::constrain_on(self.map, u.position, 18.);
            }
            if scenario::ACTIVE
                && (scenario::speed(u.position, false) == 0.
                    || scenario::forts().is_some_and(|f| {
                        f.stops(old, u.position, spec.category == Category::Cavalry)
                    }))
            {
                u.position = old;
            }
            if !Travel::from(spec).allows(self.map, old, u.position) {
                u.position = old;
            }
            if mounted && terrain::trees(self.map, u.position) == 1. {
                u.charge = 0.;
                u.runup = 0.;
            }
            let moving = u.position.dist(old) > 0.001;
            if moving
                && Travel::from(spec).restricted(self.map)
                && u.track.back().is_none_or(|&q| {
                    q.dist(old) >= 2. || !Travel::from(spec).allows(self.map, q, u.position)
                })
            {
                if u.track.len() == 128 {
                    u.track.pop_front();
                }
                u.track.push_back(old);
            }
            u.motion = moving;
            if !moving {
                u.runup = 0.;
            }
            // Fatigue is the percentage of stamina spent.
            let effort = if moving || u.crossing.is_some() {
                Footing::at(self.map, u.position, self.weather.rain).travel(spec, running)
                    * self.weather.drain(self.weather_rules)
            } else if u.state == 2 {
                0.
            } else {
                -0.3 * self.weather_rules.snow_rest[self.weather.snow]
            };
            u.fatigue = (u.fatigue + DT * effort * 100. / spec.stamina).clamp(0., 100.);
            u.charge = (u.charge - DT).max(0.);
            let turn_target = if let Some(c) = &u.crossing {
                if let Some(t) = &c.trail {
                    let z = t.along(u.position);
                    facing_to(t.at(z), t.at(z + 0.5))
                } else {
                    facing_to(Point::default(), c.axis)
                }
            } else if u.square() {
                // All four faces are armed. Keep their orientation during a short shift.
                u.facing
            } else if !u.routed && self.phase == 1 {
                bypass
                    .as_ref()
                    .or_else(|| u.route.front())
                    .filter(|p| p.dist(u.position) > 3.)
                    .map(|p| facing_to(u.position, *p))
                    .unwrap_or(u.facing)
            } else {
                u.facing
            };
            let delta = (turn_target - u.angle + std::f32::consts::PI)
                .rem_euclid(std::f32::consts::TAU)
                - std::f32::consts::PI;
            u.angle += delta.clamp(
                -DT * (if u.density == 2 { 0.7 } else { 1.5 }),
                DT * (if u.density == 2 { 0.7 } else { 1.5 }),
            );
            u.state = if u.withdrawn {
                7
            } else if u.routed {
                6
            } else if moving {
                1
            } else if u.morale < 38. {
                5
            } else if spec.range > 0. && u.reload > 0. && u.target.is_some() {
                4
            } else {
                0
            };
        }
    }
    #[inline(never)]
    fn move_soldiers(&mut self) {
        self.contacts.movement(&self.grid, &self.soldiers);
        // Soldiers of a formation run together. Cache the spacing and
        // passing rules for each neighbor until the source unit changes.
        let mut spacing = [(FORMATIONS, 0., false); FORMATIONS];
        let dressed: [Spec; FORMATIONS] = std::array::from_fn(|id| {
            let u = &self.units[id];
            u.dressed(self.specs[u.kind])
        });
        let mut ranks = [0usize; FORMATIONS];
        let rotations: [_; FORMATIONS] = std::array::from_fn(|i| self.units[i].angle.sin_cos());
        let mut pending = [0usize; PER_UNIT];
        let mut set = [false; FORMATIONS];
        let mut defended = [false; 2];
        for (i, u) in self.units.iter().enumerate() {
            set[i] = contact::braced(u, self.specs[u.kind]);
            defended[i / PER_SIDE] |= set[i];
        }
        for i in Self::ordered(SOLDIERS, self.grid.first) {
            if !self.soldiers[i].active() {
                continue;
            }
            let s = self.soldiers[i];
            let u = &self.units[s.unit];
            if u.withdrawn {
                self.soldiers[i].escaped = true;
                continue;
            }
            let spec = dressed[s.unit];
            if self.assault.locked(s.unit) {
                self.soldiers[i].recover_guard(u.fatigue);
                self.soldiers[i].cooldown = (s.cooldown - DT).max(0.);
                self.soldiers[i].action = s.action.signum() * (s.action.abs() - DT).max(0.);
                continue;
            }
            let mut target = slot_with_rotation(
                u,
                spec,
                if u.square() {
                    u.square_file(i % PER_UNIT)
                } else {
                    ranks[s.unit]
                },
                rotations[s.unit],
            );
            if let Some(c) = &u.crossing {
                if ranks[s.unit] == 0 && c.water() {
                    c.queue(
                        &self.soldiers[s.unit * PER_UNIT..(s.unit + 1) * PER_UNIT],
                        &mut pending,
                    );
                }
                target = c.target(u, ranks[s.unit], s.p, target, &pending);
            }
            if let Some(f) = scenario::forts() {
                target = f.rejoin(s.p, u.position, target, spec.category == Category::Cavalry);
            }
            ranks[s.unit] += 1;
            let mut resistance = 1f32;
            let mut away = Point::default();
            let chase = u.density != 2 && !set[s.unit] && !u.fixed();
            let opposed = defended[1 - s.unit / PER_SIDE] && !u.hold;
            if self.phase == 1 && !u.routed && (chase || opposed) && u.crossing.is_none() {
                let mut nearest = None;
                let mut best = 7.;
                self.grid.near_enemy(s.p, 7., s.unit / PER_SIDE, |j| {
                    let t = &self.soldiers[j];
                    if !opposed && ((s.p.x - t.p.x).abs() >= best || (s.p.z - t.p.z).abs() >= best)
                    {
                        return;
                    }
                    if t.unit / PER_SIDE != s.unit / PER_SIDE
                        && t.active()
                        && self.assault.lift(j) < 1.1
                        && !self.units[t.unit].withdrawn
                    {
                        if opposed && set[t.unit] {
                            let line = &self.units[t.unit];
                            let offset = s.p.sub(t.p);
                            let factor = if line.square() {
                                if spec.category == Category::Cavalry && offset.length() < 3.35 {
                                    0.01
                                } else {
                                    1.
                                }
                            } else {
                                contact::advance_factor(
                                    line,
                                    line.contact(self.specs[line.kind]),
                                    offset,
                                    // The lance can strike over the point. Its length
                                    // does not let the horse pass through the pike.
                                    if spec.category == Category::Cavalry {
                                        2.1
                                    } else {
                                        u.contact(spec).reach
                                    },
                                )
                            };
                            if factor < resistance && self.pike_attack(j, s.p) {
                                resistance = factor;
                                away = if line.square() {
                                    offset.norm()
                                } else {
                                    front(line.angle)
                                };
                            }
                        }
                        let d = s.p.dist(t.p);
                        if d < best {
                            best = d;
                            nearest = Some(j)
                        }
                    }
                });
                if let Some(j) = nearest {
                    let enemy = self.soldiers[j];
                    if chase && (!u.hold || best < 3.) {
                        target = enemy
                            .p
                            .sub(enemy.p.sub(s.p).norm().mul(s.radius + enemy.radius + 0.15));
                    }
                }
            }
            let travel = Travel::from(spec);
            target = travel.rejoin(self.map, s.p, target, u);
            let diff = target.sub(s.p);
            // The step is capped at distance. A stationary rank cannot move
            // under avoidance alone. Keep its combat timers running.
            if scenario::ACTIVE && diff.x == 0. && diff.z == 0. {
                let soldier = &mut self.soldiers[i];
                soldier.checked = (s.checked - DT).max(0.);
                soldier.recover_guard(u.fatigue);
                soldier.cooldown = (s.cooldown - DT).max(0.);
                soldier.action = s.action.signum() * (s.action.abs() - DT).max(0.);
                continue;
            }
            let mut direction = diff.norm();
            let mut avoid = Point::default();
            let distance = diff.length();
            let mut pass_right = false;
            let can_pass = distance > 1. && u.density != 2;
            let radius = s.radius + passage::MAX_SPACE + if can_pass { 0.751 } else { 0.001 };
            self.contacts.visit(s.p, radius, None, |j| {
                if i == j {
                    return;
                }
                let other = &self.soldiers[j];
                let away = s.p.sub(other.p);
                let rule = &mut spacing[other.unit];
                if rule.0 != s.unit {
                    *rule = (
                        s.unit,
                        passage::personal_space(&self.units, s.unit, other.unit),
                        other.unit != s.unit
                            && other.unit / PER_SIDE == s.unit / PER_SIDE
                            && self.units[other.unit].density != 2,
                    );
                }
                let limit = s.radius + other.radius + rule.1;
                let d = away.length();
                // Break symmetry when opposite files meet head on.
                if (can_pass & !pass_right & rule.2)
                    && d < limit + 0.75
                    && away.dot(direction) < -0.75 * d
                {
                    pass_right = true;
                }
                if d > 0.001 && d < limit {
                    avoid = avoid.add(away.mul(1. / d).mul((limit - d) / limit));
                }
            });
            if pass_right {
                avoid = avoid.add(
                    Point {
                        x: -direction.z,
                        z: direction.x,
                    }
                    .mul(0.65),
                );
            }
            if avoid.length() > 0.01 {
                direction = direction.add(avoid.mul(1.1)).norm();
            }
            let in_ford = scenario::ford(s.p);
            let mounted = spec.category == Category::Cavalry;
            let step = (spec.speed
                * tactics::travel_speed(self.map, s.p, mounted)
                * self.weather.speed(self.weather_rules, spec, s.p)
                * scenario::gait(u.running, mounted, in_ford)
                * (if u.density == 2 { 0.8 } else { 1. })
                * (if in_ford { 1. } else { 1.35 })
                * (1. - u.fatigue * 0.002)
                * DT)
                .min(distance);
            if s.checked > 0. && !u.routed && resistance < 1. {
                resistance = 0.;
            }
            self.soldiers[i].checked = (s.checked - DT).max(0.);
            if resistance < 1. {
                direction =
                    direction.sub(away.mul(direction.dot(away).min(0.) * (1. - resistance)));
            }
            let mut p = s.p.add(direction.mul(step));
            for &(x, z, r) in obstacles(self.map) {
                let center = Point { x, z };
                let delta = p.sub(center);
                if delta.x.abs() < r + s.radius
                    && delta.z.abs() < r + s.radius
                    && delta.length() < r + s.radius
                {
                    p = center.add(
                        if delta.length() > 0.001 {
                            delta.norm()
                        } else {
                            Point { x: 1., z: 0. }
                        }
                        .mul(r + s.radius),
                    );
                }
            }
            if !u.routed {
                p.x = p.x.clamp(-158., 158.);
                p.z = p.z.clamp(-158., 158.);
            }
            if spec.category == Category::Cavalry {
                p = terrain::constrain_on(self.map, p, s.radius);
            }
            if p.dist(s.p) > 0.01 {
                self.units[s.unit].motion = true;
            }
            if let Some(c) = &self.units[s.unit].crossing {
                p = c.constrain(s.p, p);
            }
            if !travel.allows(self.map, s.p, p)
                || scenario::ACTIVE && scenario::speed(p, mounted) == 0.
            {
                p = s.p;
            }
            if scenario::forts().is_some_and(|f| f.stops(s.p, p, mounted) || f.occupied(p, mounted))
            {
                p = s.p;
            }
            self.contacts.update(i, p);
            self.soldiers[i].p = p;
            self.soldiers[i].recover_guard(self.units[s.unit].fatigue);
            self.soldiers[i].cooldown = (s.cooldown - DT).max(0.);
            self.soldiers[i].action = s.action.signum() * (s.action.abs() - DT).max(0.);
        }
    }
    #[inline(never)]
    fn separate(&mut self) {
        let travel: [Travel; FORMATIONS] = std::array::from_fn(|id| {
            let u = &self.units[id];
            u.dressed(self.specs[u.kind]).into()
        });
        struct Priority {
            yielding: bool,
            transit: bool,
            waiting: bool,
            center: Point,
        }
        let priorities: [_; FORMATIONS] = std::array::from_fn(|id| {
            let u = &self.units[id];
            Priority {
                yielding: u.density != 2 && u.route.is_empty(),
                transit: u.crossing.as_ref().is_some_and(|c| c.water()),
                waiting: u.crossing.is_none() && columns::Crossing::approaching(u),
                center: u.position,
            }
        });
        let siege = self.assault.active();
        let largest = self
            .soldiers
            .iter()
            .map(|s| s.radius)
            .fold(0.0_f32, f32::max);
        for _ in 0..3 {
            self.contacts.prepare(&self.soldiers, self.grid.first);
            self.corrections.fill(Point::default());
            for i in Self::ordered(SOLDIERS, self.grid.first) {
                let a = self.soldiers[i];
                if !a.active() {
                    continue;
                }
                // Include a small margin for rounding at cell boundaries.
                let reach = a.radius + largest + 0.001;
                self.contacts.pop(i);
                self.contacts
                    .visit(a.p, a.radius + 0.001, Some(reach), |j| {
                        let b = &self.soldiers[j];
                        let delta = a.p.sub(b.p);
                        let minimum = a.radius + b.radius;
                        if siege && (self.assault.lift(i) - self.assault.lift(j)).abs() > 1.1 {
                            return;
                        }
                        let d = delta.length();
                        if d < minimum {
                            let axis = if d > 0.0001 {
                                delta.mul(1. / d)
                            } else {
                                let angle = (((i % (SOLDIERS / 2)) * 31
                                    + (j % (SOLDIERS / 2)) * 17)
                                    % 360) as f32
                                    * 0.0174533;
                                Point {
                                    x: angle.cos(),
                                    z: angle.sin(),
                                }
                            };
                            let correction = axis.mul((minimum - d) * 0.51);
                            let mut share = 1.;
                            if a.unit != b.unit && a.unit / PER_SIDE == b.unit / PER_SIDE {
                                // Yield to a moving column instead of pinning stragglers
                                // against soldiers trying to return to a stationary slot.
                                let pa = &priorities[a.unit];
                                let pb = &priorities[b.unit];
                                share = if pa.transit && pb.waiting {
                                    0.1
                                } else if pb.transit && pa.waiting {
                                    1.9
                                } else {
                                    match (
                                        pa.yielding && a.p.dist(pa.center) < 18.,
                                        pb.yielding && b.p.dist(pb.center) < 18.,
                                    ) {
                                        (true, false) => 1.75,
                                        (false, true) => 0.25,
                                        _ => 1.,
                                    }
                                };
                            }
                            self.corrections[i] = self.corrections[i].add(correction.mul(share));
                            self.corrections[j] =
                                self.corrections[j].sub(correction.mul(2. - share));
                        }
                    });
            }
            let mut moved = false;
            for (i, s) in self.soldiers.iter_mut().enumerate() {
                if s.active() {
                    let old = s.p;
                    let c = self.corrections[i];
                    if scenario::ACTIVE && ((c.x == 0. && c.z == 0.) || self.assault.locked(s.unit))
                    {
                        continue;
                    }
                    s.p = s.p.add(if c.length() > 0.8 {
                        c.norm().mul(0.8)
                    } else {
                        c
                    });
                    for &(x, z, r) in obstacles(self.map) {
                        let center = Point { x, z };
                        let delta = s.p.sub(center);
                        if delta.x.abs() < r + s.radius
                            && delta.z.abs() < r + s.radius
                            && delta.length() < r + s.radius
                        {
                            s.p = center.add(delta.norm().mul(r + s.radius));
                        }
                    }
                    if let Some(c) = &self.units[s.unit].crossing {
                        s.p = c.constrain(old, s.p);
                    }
                    if self.specs[self.units[s.unit].kind].category == Category::Cavalry {
                        s.p = terrain::constrain_on(self.map, s.p, s.radius);
                    }
                    if !travel[s.unit].allows(self.map, old, s.p)
                        || scenario::ACTIVE
                            && (scenario::forts().is_some_and(|f| {
                                f.stops(
                                    old,
                                    s.p,
                                    self.specs[self.units[s.unit].kind].category
                                        == Category::Cavalry,
                                )
                            }) || scenario::speed(
                                s.p,
                                self.specs[self.units[s.unit].kind].category == Category::Cavalry,
                            ) == 0.)
                    {
                        s.p = old;
                    }
                    moved |= old.x != s.p.x || old.z != s.p.z;
                }
            }
            if scenario::ACTIVE && !moved {
                break;
            }
        }
        self.grid.rebuild(&self.soldiers);
    }
    pub fn snapshot(&self, out: &mut [f32]) {
        out.fill(0.);
        for (i, s) in self.soldiers.iter().enumerate() {
            let u = &self.units[s.unit];
            let spec = self.specs[u.kind];
            out[i * 8..i * 8 + 8].copy_from_slice(&[
                s.p.x,
                s.p.z,
                if u.square() && u.initial_size >= 12 {
                    u.angle - (u.square_file(i % PER_UNIT) % 4) as f32 * std::f32::consts::FRAC_PI_2
                } else {
                    u.angle
                },
                s.unit as f32,
                if s.escaped {
                    0.
                } else {
                    s.hp.max(0.) / spec.health
                },
                u.kind as f32,
                s.action,
                if u.routed { 1. } else { 0. },
            ]);
        }
        for (i, u) in self.units.iter().enumerate() {
            let b = UNIT_OFFSET + i * UNIT_STRIDE;
            out[b..b + UNIT_STRIDE].copy_from_slice(&[
                u.position.x,
                u.position.z,
                u.angle,
                u.crossing.as_ref().map_or(u.columns, |c| c.files) as f32,
                if u.route.is_empty() { 0. } else { 1. },
                u.kind as f32,
                u.alive as f32,
                u.morale,
                u.fatigue,
                u.ammo as f32,
                u.state as f32,
                u.target.map_or(-1., |t| t as f32),
                u.reload,
                u.shots as f32,
                if u.fire { 1. } else { 0. },
                if u.blocked_fire { 1. } else { 0. },
                if u.running
                    && (self.specs[u.kind].category == Category::Cavalry
                        || !scenario::ford(u.position))
                {
                    1.
                } else {
                    0.
                },
                u.density as f32,
                u.cohesion,
                u.disruption,
                self.formation_ready(i) as u8 as f32,
                u.terrain as f32,
                u.concealed as u8 as f32,
                u.enemy_visible as u8 as f32,
                u.hide_reason as f32,
                u.last_known.x,
                u.last_known.z,
                if u.last_seen < 0 {
                    -1.
                } else {
                    self.ticks.saturating_sub(u.last_seen as u32) as f32 / 30.
                },
                u.searching as u8 as f32,
                u.ambush as u8 as f32,
                u.ambushed,
                tactics::travel_speed(
                    self.map,
                    u.position,
                    self.specs[u.kind].category == Category::Cavalry,
                ),
                u.flank,
                u.kills as f32,
                u.initial_size as f32,
                self.soldiers[i * PER_UNIT..(i + 1) * PER_UNIT]
                    .iter()
                    .filter(|s| s.hp > 0. && s.escaped)
                    .count() as f32,
                u.role as f32,
                u.waypoints.len() as f32,
                u.ambush_cooldown,
                self.elevation(u.position),
            ]);
        }
        for (i, p) in self.projectiles.iter().enumerate().take(PROJECTILE_CAP) {
            let b = PROJECTILE_OFFSET + i * 8;
            out[b..b + 8].copy_from_slice(&[
                p.p.x,
                p.y,
                p.p.z,
                p.kind as f32,
                p.source as f32,
                p.age,
                p.life,
                1.,
            ]);
        }
        out[META_OFFSET + 8..META_OFFSET + 13].copy_from_slice(&[
            self.weather.rain as f32,
            self.weather.wind as f32,
            self.weather.fog as f32,
            self.weather.snow as f32,
            self.weather.direction as f32,
        ]);
        out[META_OFFSET + 13..META_OFFSET + 20].copy_from_slice(&[
            self.map as f32,
            self.difficulty as f32,
            self.objective as f32,
            self.control[0],
            if scenario::ACTIVE {
                self.control[1] / 30.
            } else {
                self.control[1]
            },
            self.combat_ticks as f32 / 30.,
            self.end_reason as f32,
        ]);
        out[META_OFFSET..META_OFFSET + 8].copy_from_slice(&[
            self.phase as f32,
            self.winner as f32,
            self.projectiles.len() as f32,
            self.units[..PER_SIDE]
                .iter()
                .map(|u| u.alive)
                .sum::<usize>() as f32,
            self.units[PER_SIDE..]
                .iter()
                .map(|u| u.alive)
                .sum::<usize>() as f32,
            self.impacts as f32,
            self.rally_ready[0].saturating_sub(self.ticks) as f32 / 30.,
            self.ticks as f32,
        ]);
    }
}

#[cfg(test)]
mod kit_trials;
