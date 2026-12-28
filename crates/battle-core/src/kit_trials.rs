// Fixed terrain and positions. Swap army indices to expose update-order bias.
use super::*;
use std::f32::consts::PI;
#[derive(Clone, Copy)]
struct Team {
    weapon: &'static str,
    armor: &'static str,
    shield: &'static str,
    density: usize,
    files: usize,
    barded: bool,
}
impl Team {
    fn new(weapon: &'static str) -> Self {
        Self {
            weapon,
            armor: "gambeson",
            shield: "-",
            density: 1,
            files: 10,
            barded: false,
        }
    }
    fn kind(self) -> usize {
        match self.weapon {
            "spear" | "halberd" => 0,
            "lance" => 1,
            "english-longbow" => 2,
            "matchlock-gun" => 3,
            "pike" => 6,
            "mace" | "war-hammer" | "axe" => 8,
            "crossbow" => 10,
            _ => 7,
        }
    }
    fn install(self, w: &mut World, id: usize, z: f32, angle: f32, n: usize) {
        let k = self.kind();
        let u = &mut w.units[id];
        u.withdrawn = false;
        u.position = Point { x: -120., z };
        u.angle = angle;
        u.facing = angle;
        let key = arsenal::weapon_id(self.weapon, k, false).unwrap();
        assert!(w.configure_kit(id, k, n, key, 0));
        w.set_shield(id, 0);
        let mut names = [Some(self.armor), None, None, None, None];
        if self.armor == "harness" {
            names = [
                Some("white-armor"),
                Some("visored-bascinet"),
                Some("articulated-plate-arm-and-leg-harness"),
                None,
                None,
            ]
        }
        if self.shield != "-" {
            names[3] = Some(self.shield)
        }
        if self.barded {
            names[4] = Some("full-plate-barding")
        }
        let gear = Protection::named(&names.map(|s| s.map(String::from))).unwrap();
        let u = &mut w.units[id];
        u.protection = gear;
        u.control.shield_size = gear.size().unwrap_or(0);
        u.columns = self.files;
        u.density = self.density;
        u.cohesion = 1.;
        u.running = false;
        u.reload = 0.;
        for rank in 0..n {
            let s = &mut w.soldiers[id * PER_UNIT + rank];
            s.p = slot(u, w.specs[k], rank);
            s.cooldown = (rank % 11) as f32 * 0.04;
        }
    }
}
#[derive(Clone, Copy)]
struct Trial {
    group: &'static str,
    a: Team,
    b: Team,
    range: f32,
    n: usize,
}
fn run(t: Trial, seed: u32, flip: usize) -> String {
    let mut w = World::new();
    for s in &mut w.soldiers {
        s.hp = 0.
    }
    for u in &mut w.units {
        u.alive = 0;
        u.withdrawn = true;
    }
    let (i, j) = (flip * PER_SIDE, (1 - flip) * PER_SIDE);
    t.a.install(&mut w, i, t.range / 2., 0., t.n);
    t.b.install(&mut w, j, -t.range / 2., PI, t.n);
    w.leaders = [0, PER_SIDE];
    w.grid.rebuild(&w.soldiers);
    w.set_seed(seed);
    w.begin(false);
    if t.a.density != 2 {
        w.set_running(i, true);
    }
    w.attack(i, j);
    assert_eq!(w.units[i].target, Some(j));
    w.hold(j);
    let trace = std::env::var_os("TRACE_VOLLEY").is_some() && flip == 0;
    for _ in 0..1800 {
        let shots = w.fired[3];
        w.step();
        if trace && (shots != w.fired[3] || w.ticks % 60 == 0 || w.phase == 2) {
            let a = &w.units[i];
            let b = &w.units[j];
            println!(
                "{} {:.2}s dist {:.2} reload {:.2} volleys {} shots {} alive {}:{} fatigue {:.2}",
                t.a.shield,
                w.ticks as f32 / 30.,
                a.position.dist(b.position),
                b.reload,
                b.shots,
                w.fired[3],
                a.alive,
                b.alive,
                a.fatigue
            );
        }
        if w.phase == 2 {
            break;
        }
    }
    let result = if w.phase != 2 {
        "timeout"
    } else if w.winner == 2 {
        "draw"
    } else if w.winner as usize == flip {
        "a"
    } else {
        "b"
    };
    let (a, b) = (&w.units[i], &w.units[j]);
    format!(
        "{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{:.1},{:.1},{:.1},{:.1},{},{},{},{}",
        t.group,
        t.a.weapon,
        t.a.armor,
        t.a.shield,
        t.a.density,
        t.b.weapon,
        t.b.armor,
        t.b.shield,
        t.b.density,
        t.range,
        t.n,
        seed,
        flip,
        result,
        w.ticks,
        t.n - a.alive,
        t.n - b.alive,
        a.fatigue,
        b.fatigue,
        a.control.damage,
        b.control.damage,
        a.routed,
        b.routed,
        t.b.files,
        t.a.barded
    )
}
fn cases() -> Vec<Trial> {
    let new = Team::new;
    let mut v = vec![];
    let mut add = |group, a, b, range| {
        v.push(Trial {
            group,
            a,
            b,
            range,
            n: 20,
        })
    };
    for weapon in ["sword", "spear", "axe", "war-hammer"] {
        for armor in [
            "unarmored",
            "gambeson",
            "riveted-mail",
            "steel-cuirass",
            "harness",
        ] {
            add(
                "armor",
                new(weapon),
                Team {
                    armor,
                    ..new("sword")
                },
                32.,
            );
        }
    }
    for weapon in ["lance", "sword", "spear"] {
        for defense in ["sword", "spear", "pike"] {
            for density in 0..3 {
                add(
                    "line",
                    new(weapon),
                    Team {
                        density,
                        ..new(defense)
                    },
                    36.,
                );
            }
        }
    }
    for weapon in ["sword", "axe", "mace"] {
        for shield in ["-", "buckler", "scutum", "pavise"] {
            for density in [1, 2] {
                add(
                    "shield",
                    new(weapon),
                    Team {
                        shield,
                        density,
                        ..new("sword")
                    },
                    32.,
                );
            }
        }
    }
    for bow in ["english-longbow", "crossbow", "matchlock-gun"] {
        for shield in ["-", "scutum", "pavise"] {
            for density in 0..3 {
                add(
                    "approach",
                    Team {
                        shield,
                        density,
                        ..new("sword")
                    },
                    new(bow),
                    84.,
                );
            }
        }
        for armor in ["unarmored", "riveted-mail", "harness"] {
            add(
                "missile",
                Team {
                    armor,
                    ..new("sword")
                },
                new(bow),
                84.,
            );
        }
    }
    for weapon in [
        "sword",
        "spear",
        "mace",
        "war-hammer",
        "axe",
        "halberd",
        "pike",
        "rapier",
    ] {
        for density in [1, 2] {
            add(
                "plate",
                Team {
                    armor: "harness",
                    density,
                    ..new(weapon)
                },
                Team {
                    armor: "harness",
                    ..new("sword")
                },
                24.,
            );
        }
    }
    v
}
#[test]
#[ignore = "release-mode equipment balance audit"]
fn equipment_matrix() {
    let repeats = std::env::var("TRIALS")
        .unwrap_or("4".into())
        .parse::<u32>()
        .unwrap();
    let first = std::env::var("FIRST")
        .unwrap_or("1".into())
        .parse::<u32>()
        .unwrap();
    let mut cases = cases();
    if std::env::var_os("EXTRA").is_some() {
        cases.clear();
        // Equal numbers do not imply equal frontage. Widen the receiving line.
        for defense in ["sword", "spear", "pike"] {
            for files in [10, 14, 20] {
                for barded in [false, true] {
                    cases.push(Trial {
                        group: "frontage",
                        n: 40,
                        range: 36.,
                        a: Team {
                            barded,
                            ..Team::new("lance")
                        },
                        b: Team {
                            files,
                            density: 2,
                            ..Team::new(defense)
                        },
                    });
                }
            }
        }
        for n in [10, 40] {
            for density in 0..3 {
                for shield in ["-", "scutum"] {
                    for armor in ["gambeson", "riveted-mail"] {
                        for bow in ["matchlock-gun", "english-longbow"] {
                            for range in [54., 92.] {
                                cases.push(Trial {
                                    group: "range",
                                    n,
                                    range,
                                    a: Team {
                                        density,
                                        shield,
                                        armor,
                                        ..Team::new("sword")
                                    },
                                    b: Team::new(bow),
                                });
                            }
                        }
                    }
                }
                for defense in ["sword", "spear", "pike"] {
                    cases.push(Trial {
                        group: "charge",
                        n,
                        range: 36.,
                        a: Team::new("lance"),
                        b: Team {
                            density,
                            ..Team::new(defense)
                        },
                    });
                }
            }
        }
    }
    if std::env::var_os("VOLLEY").is_some() {
        cases.clear();
        for range in (64..=104).step_by(2) {
            for shield in ["-", "scutum", "pavise"] {
                cases.push(Trial {
                    group: "volley",
                    n: 20,
                    range: range as f32,
                    a: Team {
                        shield,
                        ..Team::new("sword")
                    },
                    b: Team::new("matchlock-gun"),
                });
            }
        }
        if std::env::var_os("TRACE_VOLLEY").is_some() {
            cases.retain(|t| t.range == 84.);
        }
    }
    let workers = std::thread::available_parallelism().unwrap().get().min(7);
    let mut report=String::from("group,attacker,armorA,shieldA,densityA,defender,armorB,shieldB,densityB,range,n,seed,flip,result,ticks,lossA,lossB,fatigueA,fatigueB,damageA,damageB,routA,routB,filesB,bardedA\n");
    std::thread::scope(|scope| {
        let mut jobs = vec![];
        for chunk in cases.chunks(cases.len().div_ceil(workers)) {
            jobs.push(scope.spawn(move || {
                let mut out = String::new();
                for &t in chunk {
                    for seed in first..first + repeats {
                        let seed = seed.wrapping_mul(73939);
                        let a = run(t, seed, 0);
                        let b = run(t, seed, 1);
                        // Only the army index may change across these paired trials.
                        assert!(
                            a.split(',').skip(13).eq(b.split(',').skip(13)),
                            "{a} vs {b}"
                        );
                        for row in [a, b] {
                            out.push_str(&row);
                            out.push('\n');
                        }
                    }
                }
                out
            }));
        }
        for j in jobs {
            report.push_str(&j.join().unwrap())
        }
    });
    println!("{} cases, {} runs", cases.len(), report.lines().count() - 1);
    if let Some(path) = std::env::var_os("REPORT") {
        std::fs::write(path, report).unwrap();
    }
}

#[test]
fn standard_pike_second_rank_requires_a_set_line() {
    let mut w = World::new();
    Team::new("pike").install(&mut w, 0, 10., 0., 30);
    w.hold(0);
    let target = w.soldiers[5].p.add(front(0.).mul(2.4));
    assert!(w.pike_attack(15, target));
    assert!(!w.pike_attack(25, target));
    w.units[0].hold = false;
    assert!(!w.pike_attack(15, target));
    w.units[0].hold = true;
    w.units[0].density = 0;
    assert!(!w.pike_attack(15, target));
}
#[test]
fn pike_prefers_a_valid_forward_target_to_a_closer_sidearm_target() {
    let mut w = World::new();
    for s in &mut w.soldiers {
        s.hp = 0.
    }
    Team::new("pike").install(&mut w, 0, 0., 0., 1);
    Team::new("sword").install(&mut w, PER_SIDE, -3., PI, 2);
    let j = PER_SIDE * PER_UNIT;
    let origin = w.soldiers[0].p;
    w.soldiers[j].p = origin.add(Point { x: 1.55, z: 0. });
    w.soldiers[j + 1].p = origin.add(front(0.).mul(3.));
    w.grid.rebuild(&w.soldiers);
    let mut hits = 0;
    for seed in 1..=24 {
        // Each thrust can push its target out of reach. Restore the test geometry.
        w.soldiers[j + 1].p = origin.add(front(0.).mul(3.));
        w.grid.rebuild(&w.soldiers);
        w.set_seed(seed * 73939);
        w.soldiers[0].cooldown = 0.;
        w.melee();
        assert_eq!(w.damage[j], 0.);
        if w.damage[j + 1] > 0. {
            hits += 1
        }
    }
    assert!(hits > 0);
}

fn firing_line() -> World {
    let mut w = World::new();
    for s in &mut w.soldiers {
        s.hp = 0.;
    }
    Team::new("matchlock-gun").install(&mut w, 0, 35., 0., 20);
    Team::new("sword").install(&mut w, PER_SIDE, -35., PI, 20);
    w.refresh_counts();
    w.grid.rebuild(&w.soldiers);
    w.begin(false);
    w.units[0].target = Some(PER_SIDE);
    w.units[0].ammo = 2;
    w
}

#[test]
fn staggered_fire_charges_once_and_finishes_the_last_round() {
    let mut w = firing_line();
    w.shoot();
    assert_eq!(w.fired[3], 20);
    let mut releases = vec![];
    for tick in 1..=400 {
        w.ticks = tick;
        let old = w.fired[3];
        w.shoot();
        if old != w.fired[3] {
            releases.push(tick);
        }
    }
    assert!(releases.len() > 1 && releases[0] > 120 && *releases.last().unwrap() < 250);
    assert_eq!((w.units[0].ammo, w.units[0].shots, w.fired[3]), (0, 2, 40));
}

#[test]
fn scheduled_shots_require_a_live_shooter_and_a_valid_target() {
    let mut w = firing_line();
    for tick in 0..=200 {
        w.ticks = tick;
        w.shoot();
        if let Some(&(due, shooter, _)) = w.units[0].gun_fire.front() {
            w.soldiers[shooter].hp = 0.;
            let before = w.fired[3];
            w.ticks = due;
            w.shoot();
            assert_eq!(w.fired[3], before + 1);
            w.units[0].target = None;
            for t in due + 1..400 {
                w.ticks = t;
                w.shoot();
            }
            assert_eq!(w.fired[3], before + 1);
            assert!(w.units[0].gun_fire.is_empty());
            return;
        }
    }
    panic!("No second volley");
}
