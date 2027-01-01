use battle_core::{World, SNAPSHOT_FLOATS};
use std::cell::RefCell;
thread_local! {static WORLD:RefCell<World>=RefCell::new(World::new());static SNAPSHOT:RefCell<Vec<f32>>=RefCell::new(vec![0.;SNAPSHOT_FLOATS]);}
#[no_mangle]
pub extern "C" fn protocol_version() -> u32 {
    8
}
#[no_mangle]
pub extern "C" fn reset() {
    WORLD.with(|w| *w.borrow_mut() = World::new());
}
#[no_mangle]
pub extern "C" fn step() {
    WORLD.with(|w| w.borrow_mut().step());
}
#[no_mangle]
pub extern "C" fn begin(ai: u32) {
    WORLD.with(|w| w.borrow_mut().begin(ai != 0));
}
#[no_mangle]
pub extern "C" fn configure(id: u32, kind: u32) -> u32 {
    WORLD.with(|w| w.borrow_mut().configure(id as usize, kind as usize) as u32)
}
#[no_mangle]
pub extern "C" fn attack(id: u32, target: u32) {
    WORLD.with(|w| w.borrow_mut().attack(id as usize, target as usize));
}
#[no_mangle]
pub extern "C" fn fire_at_will(id: u32, value: u32) {
    WORLD.with(|w| w.borrow_mut().fire_at_will(id as usize, value != 0));
}
#[no_mangle]
pub extern "C" fn rally(side: u32) -> u32 {
    WORLD.with(|w| w.borrow_mut().rally(side as usize) as u32)
}
#[no_mangle]
pub extern "C" fn command(id: u32, x: f32, z: f32, facing: f32, columns: u32) {
    WORLD.with(|w| {
        w.borrow_mut()
            .command(id as usize, x, z, facing, columns as usize)
    });
}
#[no_mangle]
pub extern "C" fn hold(id: u32) {
    WORLD.with(|w| w.borrow_mut().hold(id as usize));
}
#[no_mangle]
pub extern "C" fn snapshot() -> *const f32 {
    SNAPSHOT.with(|s| {
        let mut s = s.borrow_mut();
        WORLD.with(|w| w.borrow().snapshot(&mut s));
        s.as_ptr()
    })
}
#[no_mangle]
pub extern "C" fn snapshot_len() -> u32 {
    SNAPSHOT_FLOATS as u32
}

#[no_mangle]
pub extern "C" fn set_running(id: u32, running: u32) {
    WORLD.with(|w| w.borrow_mut().set_running(id as usize, running != 0));
}

#[no_mangle]
pub extern "C" fn configure_size(id: usize, kind: usize, count: usize) -> u32 {
    WORLD.with(|w| w.borrow_mut().configure_size(id, kind, count) as u32)
}
#[no_mangle]
pub extern "C" fn set_melee_mode(id: usize, enabled: u32) {
    WORLD.with(|w| w.borrow_mut().set_melee_mode(id, enabled != 0));
}
#[no_mangle]
pub extern "C" fn contact_status(id: usize) -> u32 {
    WORLD.with(|w| w.borrow().contact_status(id))
}
#[no_mangle]
pub extern "C" fn melee_mode(id: usize) -> u32 {
    WORLD.with(|w| w.borrow().units.get(id).is_some_and(|u| u.melee_mode) as u32)
}
#[no_mangle]
pub extern "C" fn set_density(id: u32, density: u32) {
    WORLD.with(|w| w.borrow_mut().set_density(id as usize, density as usize));
}

#[no_mangle]
pub extern "C" fn set_weather(rain: u32, wind: u32, fog: u32, snow: u32, direction: u32) {
    WORLD.with(|w| {
        w.borrow_mut().set_weather(
            rain as usize,
            wind as usize,
            fog as usize,
            snow as usize,
            direction as usize,
        )
    });
}

#[no_mangle]
pub extern "C" fn setup(map: u32, difficulty: u32, objective: u32) {
    WORLD.with(|w| {
        w.borrow_mut()
            .setup(map as usize, difficulty as usize, objective as usize)
    });
}
#[no_mangle]
pub extern "C" fn queue_order(id: u32, x: f32, z: f32, facing: f32, columns: u32) {
    WORLD.with(|w| {
        w.borrow_mut()
            .queue_order(id as usize, x, z, facing, columns as usize)
    });
}
#[no_mangle]
pub extern "C" fn search(id: u32) {
    WORLD.with(|w| w.borrow_mut().search(id as usize));
}
#[no_mangle]
pub extern "C" fn ambush(id: u32) {
    WORLD.with(|w| w.borrow_mut().ambush(id as usize));
}

thread_local! { static CONTROLS: RefCell<Vec<f32>> = RefCell::new(vec![0.;battle_core::FORMATIONS*12]); }
#[no_mangle]
pub extern "C" fn directive(id: u32, mode: u32, x: f32, z: f32) {
    WORLD.with(|w| w.borrow_mut().directive(id as usize, mode, x, z));
}
#[no_mangle]
pub extern "C" fn pace_limit(id: u32, speed: f32) {
    WORLD.with(|w| w.borrow_mut().pace_limit(id as usize, speed));
}
#[no_mangle]
pub extern "C" fn set_seed(seed: u32) {
    WORLD.with(|w| w.borrow_mut().set_seed(seed));
}
#[no_mangle]
pub extern "C" fn control_snapshot() -> *const f32 {
    CONTROLS.with(|c| {
        let mut c = c.borrow_mut();
        WORLD.with(|w| w.borrow().control_snapshot(&mut c));
        c.as_ptr()
    })
}
thread_local! { static PREVIEW: RefCell<Vec<f32>> = RefCell::new(vec![0.;129]); }
#[no_mangle]
pub extern "C" fn route_preview(id: u32, x: f32, z: f32) -> *const f32 {
    PREVIEW.with(|p| {
        let mut p = p.borrow_mut();
        p.fill(0.);
        WORLD.with(|w| {
            let route = w.borrow().preview_route(id as usize, x, z);
            p[0] = route.len().min(64) as f32;
            for (i, point) in route.iter().take(64).enumerate() {
                p[1 + i * 2] = point.x;
                p[2 + i * 2] = point.z;
            }
        });
        p.as_ptr()
    })
}

#[no_mangle]
pub extern "C" fn set_shield(id: u32, size: u32) -> u32 {
    WORLD.with(|w| w.borrow_mut().set_shield(id as usize, size as usize) as u32)
}
#[no_mangle]
pub extern "C" fn shield_size(id: u32) -> u32 {
    WORLD.with(|w| w.borrow().shield_size(id as usize) as u32)
}

#[no_mangle]
pub extern "C" fn automate_player(enabled: u32) {
    WORLD.with(|w| {
        let mut w = w.borrow_mut();
        w.player_ai = enabled != 0;
        for u in &mut w.units {
            u.control.manual = false;
        }
    });
}
#[no_mangle]
pub extern "C" fn manual_control(id: usize) {
    WORLD.with(|w| {
        if let Some(u) = w.borrow_mut().units.get_mut(id) {
            if !u.routed && !u.withdrawn {
                u.control.manual = true;
            }
        }
    });
}

thread_local! { static MORALE:RefCell<Vec<f32>>=RefCell::new(vec![0.;battle_core::FORMATIONS*8]); }
#[no_mangle]
pub extern "C" fn morale_snapshot() -> *const f32 {
    MORALE.with(|m| {
        let mut m = m.borrow_mut();
        WORLD.with(|w| {
            let w = w.borrow();
            for id in 0..battle_core::FORMATIONS {
                m[id * 8..id * 8 + 8].copy_from_slice(&w.morale_factors(id));
            }
        });
        m.as_ptr()
    })
}
thread_local! {static INPUT:RefCell<Vec<u8>>=RefCell::new(Vec::new());}
#[no_mangle]
pub extern "C" fn scenario_buffer(len: usize) -> *mut u8 {
    INPUT.with(|b| {
        let mut b = b.borrow_mut();
        b.resize(len, 0);
        b.as_mut_ptr()
    })
}
#[no_mangle]
pub extern "C" fn load_scenario() -> u32 {
    INPUT.with(|b| battle_core::scenario::load(&b.take()) as u32)
}

#[no_mangle]
pub extern "C" fn leader(side: usize) -> usize {
    WORLD.with(|w| w.borrow().leaders.get(side).copied().unwrap_or(usize::MAX))
}
#[no_mangle]
pub extern "C" fn rally_seconds(side: usize) -> f32 {
    if side > 1 {
        return 0.;
    }
    WORLD.with(|w| w.borrow().rally_seconds(side))
}
thread_local! { static RESOLVE:RefCell<Vec<u8>>=RefCell::new(vec![0;2*battle_core::FORMATIONS]); }
#[no_mangle]
pub extern "C" fn resolve_snapshot() -> *const u8 {
    RESOLVE.with(|r| {
        let mut r = r.borrow_mut();
        WORLD.with(|w| {
            let w = w.borrow();
            for i in 0..battle_core::FORMATIONS {
                r[i] = w.resolve(i);
                r[i + battle_core::FORMATIONS] = w.rally_condition(i);
            }
        });
        r.as_ptr()
    })
}

#[no_mangle]
pub extern "C" fn configure_kit(
    id: usize,
    kind: usize,
    count: usize,
    key: u32,
    secondary: u32,
) -> u32 {
    WORLD.with(|w| {
        w.borrow_mut()
            .configure_kit(id, kind, count, key, secondary) as u32
    })
}
#[no_mangle]
pub extern "C" fn weapon_key(id: usize, slot: usize) -> u32 {
    WORLD.with(|w| w.borrow().weapon_key(id, slot))
}

#[no_mangle]
pub extern "C" fn set_protection(
    id: usize,
    body: u32,
    head: u32,
    limbs: u32,
    shield: u32,
    mount: u32,
) -> u32 {
    WORLD.with(|w| {
        w.borrow_mut()
            .set_protection(id, [body, head, limbs, shield, mount]) as u32
    })
}
#[no_mangle]
pub extern "C" fn defense_key(id: usize, slot: usize) -> u32 {
    WORLD.with(|w| w.borrow().defense_key(id, slot))
}

#[no_mangle]
pub extern "C" fn item_reduction(key: u32, weapon: u32, distance: f32, rear: u32) -> f32 {
    battle_core::item_reduction(key, weapon, distance, rear != 0)
}

#[no_mangle]
pub extern "C" fn fort_state(id: u32, field: u32) -> u32 {
    WORLD.with(|w| w.borrow().fort_state(id as usize, field))
}
#[no_mangle]
pub extern "C" fn gate(side: u32, id: u32, open: u32) -> u32 {
    WORLD.with(|w| w.borrow().gate(side as usize, id as usize, open != 0) as u32)
}
#[no_mangle]
pub extern "C" fn siege_order(unit: u32, id: u32) -> u32 {
    WORLD.with(|w| w.borrow_mut().siege_order(unit as usize, id as usize) as u32)
}
#[no_mangle]
pub extern "C" fn siege_state(unit: u32, field: u32) -> u32 {
    WORLD.with(|w| w.borrow().siege_state(unit as usize, field))
}
#[no_mangle]
pub extern "C" fn wall_order(unit: u32, id: u32, mode: u32) -> u32 {
    WORLD.with(|w| w.borrow_mut().wall_order(unit as usize, id as usize, mode) as u32)
}
#[no_mangle]
pub extern "C" fn wall_state(unit: u32, field: u32) -> u32 {
    WORLD.with(|w| w.borrow().wall_state(unit as usize, field))
}
#[no_mangle]
pub extern "C" fn wall_height(i: u32) -> f32 {
    WORLD.with(|w| w.borrow().wall_height(i as usize))
}
#[no_mangle]
pub extern "C" fn siege_ai(unit: u32, foot: u32) -> u32 {
    WORLD.with(|w| w.borrow_mut().siege_ai(unit as usize, foot as usize) as u32)
}
#[no_mangle]
pub extern "C" fn siege_ring(id: u32) -> u32 {
    WORLD.with(|w| w.borrow().siege_ring(id as usize))
}

#[no_mangle]
pub extern "C" fn reaction_count(id: usize) -> u32 {
    WORLD.with(|w| w.borrow().reaction_count(id))
}
#[no_mangle]
pub extern "C" fn reaction_kind(id: usize) -> usize {
    WORLD.with(|w| w.borrow().reaction_kind(id))
}

#[no_mangle]
pub extern "C" fn formations_per_side() -> usize {
    battle_core::PER_SIDE
}
