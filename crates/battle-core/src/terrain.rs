use crate::*;
#[derive(Clone, Copy, Deserialize, Debug, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum Hiding {
    LightInfantry,
    Infantry,
    Cavalry,
    None,
}
#[derive(Deserialize)]
pub struct TerrainType {
    pub detection: f32,
    pub forest: bool,
    pub light: bool,
    pub infantry: bool,
    pub cavalry: bool,
    pub blocked_cavalry: bool,
}
#[derive(Clone, Copy, Deserialize)]
pub struct Patch {
    pub kind: usize,
    pub x: f32,
    pub z: f32,
    pub radius: f32,
}
#[derive(Deserialize)]
pub struct TerrainMap {
    pub types: Vec<TerrainType>,
    pub patches: Vec<Patch>,
}
pub static MAP: std::sync::LazyLock<TerrainMap> = std::sync::LazyLock::new(|| {
    serde_json::from_str(include_str!("../../../content/terrain.json")).expect("valid terrain")
});
pub fn patches(map: usize) -> impl Iterator<Item = Patch> {
    MAP.patches
        .iter()
        .filter(move |_| !scenario::ACTIVE && !flat_control(map))
        .copied()
        .map(move |mut p| {
            let (x, z) = (p.x, p.z);
            match map {
                3 => {
                    p.x = -z;
                    p.z = x;
                }
                4 => {
                    p.x = -x;
                    p.z = -z;
                }
                5 => {
                    p.x = z;
                    p.z = -x;
                }
                _ => {}
            }
            p
        })
}
#[cfg(test)]
pub fn forbidden(p: Point, padding: f32) -> bool {
    forbidden_on(0, p, padding)
}
#[cfg(test)]
pub fn constrain(p: Point, padding: f32) -> Point {
    constrain_on(0, p, padding)
}
// Seasonal concealment does not change the surface under a soldier's feet.
pub fn cover_on(map: usize, p: Point) -> Option<usize> {
    if !scenario::ACTIVE {
        return at_on(map, p);
    }
    match scenario::cover(p) {
        b'f' => Some(0),
        b'o' => Some(1),
        b'B' => Some(2),
        b'q' | b'c' | b'e' => Some(3),
        _ => None,
    }
}
pub fn at_on(map: usize, p: Point) -> Option<usize> {
    if scenario::ACTIVE {
        return match scenario::surface(p) {
            b'f' => Some(0),
            b'o' => Some(1),
            b'c' | b'q' | b'e' => Some(3),
            _ => None,
        };
    }
    patches(map)
        .find(|t| p.dist(Point { x: t.x, z: t.z }) <= t.radius)
        .map(|t| t.kind)
}
// Trunks obstruct mounted movement even when seasonal foliage is bare.
// Dense stands prevent a run-up. Open groves allow a partial charge.
pub(crate) fn trees(map: usize, p: Point) -> f32 {
    match at_on(map, p) {
        Some(0) => 1.,
        Some(k) if MAP.types[k].forest => 0.5,
        _ => 0.,
    }
}
pub fn forbidden_on(map: usize, p: Point, padding: f32) -> bool {
    patches(map).any(|t| {
        MAP.types[t.kind].blocked_cavalry && p.dist(Point { x: t.x, z: t.z }) < t.radius + padding
    })
}
pub fn constrain_on(map: usize, mut p: Point, padding: f32) -> Point {
    for t in patches(map) {
        if !MAP.types[t.kind].blocked_cavalry {
            continue;
        }
        let center = Point { x: t.x, z: t.z };
        let delta = p.sub(center);
        if delta.length() < t.radius + padding {
            p = center.add(
                (if delta.length() > 0.001 {
                    delta.norm()
                } else {
                    Point { x: 1., z: 0. }
                })
                .mul(t.radius + padding + 0.01),
            );
        }
    }
    p
}
// Use the dressed load so changing body armor also changes concealment.
pub(crate) fn detection_scale(class: Hiding, load: Load) -> f32 {
    let size = match class {
        Hiding::LightInfantry => 0.75,
        Hiding::Cavalry => 1.35,
        _ => 1.,
    };
    size * match load {
        Load::Light => 0.85,
        Load::Medium => 1.,
        Load::Heavy => 1.25,
    }
}
pub fn can_hide(class: Hiding, load: Load, kind: usize, moving: bool, running: bool) -> bool {
    if load == Load::Heavy && (kind != 0 || moving) {
        return false;
    }
    if load == Load::Medium && (matches!(kind, 2 | 4) || (moving && kind != 0)) {
        return false;
    }
    let t = &MAP.types[kind];
    let allowed = match class {
        Hiding::LightInfantry => t.light,
        Hiding::Infantry => t.infantry,
        Hiding::Cavalry => t.cavalry,
        Hiding::None => false,
    };
    allowed && (!moving || (!running && (kind == 0 || class == Hiding::LightInfantry)))
}
impl World {
    pub(crate) fn reveal_unit(&mut self, id: usize) {
        let position = self.units[id].position;
        let visible = self.units.iter().enumerate().any(|(j, other)| {
            j / PER_SIDE != id / PER_SIDE
                && other.alive > 0
                && !other.withdrawn
                && other.position.dist(position) <= self.sight()
                && self.line_of_sight(other.position, position)
        });
        let u = &mut self.units[id];
        u.rush = None;
        u.ambush_ready = 0;
        u.revealed = 8.;
        u.concealed = false;
        u.enemy_visible = visible;
        u.hide_reason = 5;
    }
    pub(crate) fn visible_to(&self, target: usize, side: usize) -> bool {
        target / PER_SIDE == side || self.units[target].enemy_visible
    }
    pub(crate) fn update_concealment(&mut self) {
        for id in 0..FORMATIONS {
            let u = &self.units[id];
            // Escaped soldiers still count as survivors. Their old positions
            // must not keep refreshing enemy intelligence at the map edge.
            if u.withdrawn || u.alive == 0 {
                self.units[id].enemy_visible = false;
                continue;
            }
            let spec = u.dressed(self.specs[u.kind]);
            let class = spec.hiding;
            let mut covered = 0;
            let mut total = 0;
            let mut detection: f32 = 0.;
            for s in &self.soldiers[id * PER_UNIT..(id + 1) * PER_UNIT] {
                if !s.active() {
                    continue;
                }
                total += 1;
                if let Some(kind) = cover_on(self.map, s.p) {
                    if can_hide(class, spec.load, kind, u.motion, u.running) {
                        covered += 1;
                        detection = detection.max(MAP.types[kind].detection);
                    }
                }
            }
            let center_terrain = cover_on(self.map, u.position);
            let concealed = total > 0
                && covered * 10 >= total * 9
                && u.revealed <= 0.
                && !u.routed
                && !u.withdrawn;
            let mut seen = false;
            if !concealed {
                seen = self.units.iter().enumerate().any(|(j, other)| {
                    j / PER_SIDE != id / PER_SIDE
                        && other.alive > 0
                        && !other.withdrawn
                        && other.position.dist(u.position) <= self.sight()
                        && self.line_of_sight(other.position, u.position)
                });
            }
            if concealed {
                detection *= detection_scale(class, spec.load);
                detection = detection.min(self.sight());
                for s in &self.soldiers[id * PER_UNIT..(id + 1) * PER_UNIT] {
                    if !s.active() {
                        continue;
                    }
                    self.grid.near_enemy(s.p, detection, id / PER_SIDE, |j| {
                        let other = self.soldiers[j];
                        if other.unit / PER_SIDE != id / PER_SIDE
                            && other.active()
                            && other.p.dist(s.p) <= detection
                            && self.line_of_sight(other.p, s.p)
                        {
                            seen = true;
                        }
                    });
                    if seen {
                        break;
                    }
                }
            }
            let reason = if u.revealed > 0. || u.routed {
                5
            } else if concealed {
                if seen {
                    7
                } else {
                    6
                }
            } else if class == Hiding::None {
                1
            } else if u.motion {
                if u.running {
                    2
                } else {
                    3
                }
            } else if center_terrain.is_none() {
                0
            } else {
                4
            };
            // A melee attack ordered from concealment must cross the enemy's
            // detection radius. Bind that short rush to its original target.
            let lost = !concealed || seen;
            let rush =
                if lost && u.prepared() && u.target.is_some() && self.active_spec(id).range == 0. {
                    u.target
                        .filter(|&t| u.position.dist(self.units[t].position) <= 40.)
                } else {
                    None
                };
            let u = &mut self.units[id];
            if lost {
                u.ambush_ready = 0;
            }
            if let Some(t) = rush {
                u.rush = Some((t, self.ticks + 150));
            }
            u.concealed = concealed;
            u.enemy_visible = seen;
            u.hide_reason = reason;
            u.terrain = center_terrain.map_or(-1, |k| k as i32);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn hiding_matrix_and_walking_rules() {
        for (class, allowed) in [
            (Hiding::LightInfantry, vec![0, 1, 2, 3, 4]),
            (Hiding::Infantry, vec![0, 1, 3]),
            (Hiding::Cavalry, vec![0, 1]),
            (Hiding::None, vec![]),
        ] {
            for kind in 0..7 {
                assert_eq!(
                    can_hide(class, Load::Light, kind, false, false),
                    allowed.contains(&kind)
                );
                assert_eq!(
                    can_hide(class, Load::Light, kind, true, false),
                    allowed.contains(&kind) && (class == Hiding::LightInfantry || kind == 0)
                );
                assert!(!can_hide(class, Load::Light, kind, true, true));
            }
        }
    }
    #[test]
    fn armor_and_cover_matrix() {
        for (load, standing, walking) in [
            (Load::Light, vec![0, 1, 2, 3, 4], vec![0, 1, 2, 3, 4]),
            (Load::Medium, vec![0, 1, 3], vec![0]),
            (Load::Heavy, vec![0], vec![]),
        ] {
            for k in 0..7 {
                let allowed =
                    |moving, running| can_hide(Hiding::LightInfantry, load, k, moving, running);
                assert_eq!(allowed(false, false), standing.contains(&k));
                assert_eq!(allowed(true, false), walking.contains(&k));
                assert!(!allowed(true, true));
            }
        }
        assert!(!can_hide(Hiding::Cavalry, Load::Light, 3, false, false));
    }
    #[test]
    fn armor_changes_spotting_distance_in_same_forest() {
        let mut w = hidden_world();
        let kind = w.units[0].kind;
        w.specs[kind].hiding = Hiding::Infantry;
        for (load, distance, seen) in [
            (Load::Heavy, 16., true),
            (Load::Medium, 16., false),
            (Load::Medium, 13., true),
            (Load::Light, 13., false),
        ] {
            w.specs[kind].load = load;
            w.soldiers[1000].p.z = -20. + distance;
            w.grid.rebuild(&w.soldiers);
            w.update_concealment();
            assert!(w.units[0].concealed);
            assert_eq!(w.visible_to(0, 1), seen);
        }
    }
    fn hidden_world() -> World {
        let mut w = World::new();
        for s in &mut w.soldiers {
            s.hp = 0.;
        }
        w.soldiers[0].hp = 100.;
        w.soldiers[0].p = Point { x: -85., z: -20. };
        w.units[0].position = w.soldiers[0].p;
        w.soldiers[1000].hp = 100.;
        w.soldiers[1000].p = Point { x: -85., z: 10. };
        w.grid.rebuild(&w.soldiers);
        w.update_concealment();
        w
    }
    #[test]
    fn enemies_reveal_nearby_cover_and_lose_it_at_distance() {
        let mut w = hidden_world();
        assert!(!w.visible_to(0, 1));
        w.soldiers[1000].p.z = -10.;
        w.grid.rebuild(&w.soldiers);
        w.update_concealment();
        assert!(w.visible_to(0, 1));
        w.soldiers[1000].p.z = 10.;
        w.grid.rebuild(&w.soldiers);
        w.update_concealment();
        assert!(!w.visible_to(0, 1));
        w.begin(false);
        w.attack(10, 0);
        assert_eq!(w.units[10].target, None);
        w.reveal_unit(0);
        w.update_concealment();
        assert!(w.visible_to(0, 1));
        assert_eq!(w.units[0].revealed, 8.);
        w.units[0].revealed = 0.;
        w.update_concealment();
        assert!(!w.visible_to(0, 1));
    }
    #[test]
    fn whole_formation_needs_ninety_percent_cover() {
        let mut w = hidden_world();
        for i in 0..10 {
            w.soldiers[i].hp = 100.;
            w.soldiers[i].p = Point { x: -85., z: -20. };
        }
        w.soldiers[9].p = Point { x: 0., z: 0. };
        w.update_concealment();
        assert!(w.units[0].concealed);
        w.soldiers[8].p = Point { x: 0., z: 0. };
        w.update_concealment();
        assert!(!w.units[0].concealed);
    }
    #[test]
    fn cavalry_avoids_swamp_while_infantry_crosses_it() {
        let from = Point { x: -25., z: -48. };
        let to = Point { x: 70., z: -48. };
        let foot = crate::navigation::route_for(from, to, false);
        assert_eq!(foot.len(), 1);
        let mounted = crate::navigation::route_for(from, to, true);
        assert!(mounted.len() > 1);
        let mut start = from;
        for end in mounted {
            for i in 0..101 {
                let p = start.add(end.sub(start).mul(i as f32 / 100.));
                assert!(!forbidden(p, 0.));
            }
            start = end;
        }
        for t in MAP
            .patches
            .iter()
            .filter(|t| MAP.types[t.kind].blocked_cavalry)
        {
            assert!(!forbidden(constrain(Point { x: t.x, z: t.z }, 1.), 1.));
        }
    }
    #[test]
    fn moving_and_routing_cavalry_stay_out_of_forbidden_ground() {
        let mut w = World::new();
        let start = w.units[2].position;
        w.command(2, 80., -45., 0., 10);
        for tick in 0..1400 {
            if tick == 900 {
                w.units[2].routed = true;
                w.units[2].route.clear();
            }
            w.step();
            for s in w.soldiers.iter().filter(|s| {
                s.active() && w.specs[w.units[s.unit].kind].category == Category::Cavalry
            }) {
                assert!(!forbidden(s.p, s.radius));
            }
        }
        assert!(w.units[2].position.dist(start) > 30.);
    }
}
