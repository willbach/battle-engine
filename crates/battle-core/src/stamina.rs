use crate::*;

#[derive(Clone, Copy, Deserialize, Debug, PartialEq)]
#[serde(rename_all = "lowercase")]
pub enum Load {
    Light,
    Medium,
    Heavy,
}

#[derive(Clone, Copy)]
pub(crate) struct Footing {
    wet: bool,
    broken: bool,
    speed_cost: f32,
}
impl Footing {
    pub fn at(map: usize, p: Point, rain: usize) -> Self {
        let code = if scenario::ACTIVE {
            scenario::surface(p)
        } else {
            match terrain::at_on(map, p) {
                Some(5) => b'r',
                Some(6) => b'a',
                _ => b'g',
            }
        };
        // Slower traversal already takes more time. Do not divide by mud speed again.
        let wet_surface = matches!(code, b'm' | b'a' | b'v' | b'e');
        let broken = code == b'r';
        Self {
            wet: scenario::ACTIVE && scenario::wet_field(code, rain),
            broken,
            speed_cost: if wet_surface || broken {
                1.
            } else {
                1. / ground_speed_on(map, p).max(0.1)
            },
        }
    }
    pub fn wet_cost(self, load: Load) -> f32 {
        if !self.wet {
            return 1.;
        }
        match load {
            Load::Light => 1.1,
            Load::Medium => 1.2,
            Load::Heavy => 1.4,
        }
    }
    pub fn travel(self, spec: Spec, running: bool) -> f32 {
        if !running && !self.wet && !self.broken {
            return 0.;
        }
        let rock = if self.broken && spec.load == Load::Heavy && spec.category == Category::Infantry
        {
            1.5
        } else {
            1.
        };
        let rate = if running { 1.2 } else { 0.3 };
        rate * self.wet_cost(spec.load) * rock * if running { self.speed_cost } else { 1. }
    }
}

#[test]
fn movement_effort_by_load_and_surface() {
    let specs: Vec<Spec> =
        serde_json::from_str(include_str!("../../../content/unit-types.json")).unwrap();
    let dry = Footing {
        wet: false,
        broken: false,
        speed_cost: 1.,
    };
    let wet = Footing { wet: true, ..dry };
    let broken = Footing {
        broken: true,
        ..dry
    };
    for (id, load, mult) in [
        (2, Load::Light, 1.1),
        (18, Load::Medium, 1.2),
        (7, Load::Heavy, 1.4),
        (1, Load::Heavy, 1.4),
    ] {
        let s = specs[id];
        assert_eq!(s.load, load);
        assert_eq!(dry.travel(s, false), 0.);
        assert_eq!(dry.travel(s, true), 1.2);
        assert_eq!(wet.travel(s, false), 0.3 * mult);
        assert_eq!(wet.travel(s, true), 1.2 * mult);
        let rock = if id == 7 { 1.5 } else { 1. };
        assert_eq!(broken.travel(s, false), 0.3 * rock);
        assert_eq!(
            Footing {
                wet: true,
                ..broken
            }
            .travel(s, false),
            0.3 * mult * rock
        );
    }
}

#[test]
fn rain_does_not_change_non_farmland_effort() {
    let specs: Vec<Spec> =
        serde_json::from_str(include_str!("../../../content/unit-types.json")).unwrap();
    let mut points = vec![Point { x: 0., z: 0. }];
    points.extend(terrain::patches(0).map(|p| Point { x: p.x, z: p.z }));
    for p in points {
        let dry = Footing::at(0, p, 0);
        for rain in 1..=3 {
            let wet = Footing::at(0, p, rain);
            for s in &specs {
                assert_eq!(wet.travel(*s, false), dry.travel(*s, false));
                assert_eq!(wet.travel(*s, true), dry.travel(*s, true));
                assert_eq!(wet.wet_cost(s.load), 1.);
            }
        }
    }
}
