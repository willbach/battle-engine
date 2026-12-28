use crate::*;
#[derive(Clone, Copy, Debug)]
pub struct Weather {
    pub rain: usize,
    pub wind: usize,
    pub fog: usize,
    pub snow: usize,
    pub direction: usize,
}
impl Default for Weather {
    fn default() -> Self {
        Self {
            rain: 0,
            wind: 0,
            fog: 0,
            snow: 0,
            direction: 1,
        }
    }
}
#[derive(Clone, Copy, Deserialize)]
pub struct WeatherRules {
    pub rain_slow: [f32; 4],
    pub snow_slow: [f32; 4],
    pub snow_drain: [f32; 4],
    pub snow_rest: [f32; 4],
    pub rain_charge: [f32; 4],
    pub snow_charge: [f32; 4],
    pub rain_reload: [f32; 4],
    pub snow_reload: [f32; 4],
    pub rain_spread: [f32; 4],
    pub snow_spread: [f32; 4],
    pub wind_spread: [f32; 4],
    pub wind_force: [f32; 4],
    pub fog_sight: [f32; 4],
    pub rain_sight: [f32; 4],
    pub snow_sight: [f32; 4],
    pub rain_melee: [f32; 4],
    pub snow_melee: [f32; 4],
}
impl World {
    pub fn set_weather(
        &mut self,
        rain: usize,
        wind: usize,
        fog: usize,
        snow: usize,
        direction: usize,
    ) {
        if self.phase == 2 || [rain, wind, fog, snow, direction].iter().any(|&n| n > 3) {
            return;
        }
        self.weather = Weather {
            rain,
            wind,
            fog,
            snow,
            direction,
        };
    }
    pub(crate) fn sight(&self) -> f32 {
        let w = self.weather;
        let r = self.weather_rules;
        r.fog_sight[w.fog]
            .min(r.rain_sight[w.rain])
            .min(r.snow_sight[w.snow])
    }
    #[cfg(test)]
    pub(crate) fn weather_speed(&self, spec: Spec) -> f32 {
        self.weather
            .speed(self.weather_rules, spec, Point::default())
    }
    pub(crate) fn weather_reload(&self, kind: usize) -> f32 {
        let kind = self.specs[kind].base_kind;
        let sensitivity = if kind == 3 {
            1.
        } else if kind == 4 {
            0.48
        } else {
            0.
        };
        (1. + self.weather_rules.rain_reload[self.weather.rain] * sensitivity)
            * self.weather_rules.snow_reload[self.weather.snow]
    }
    pub(crate) fn wind_acceleration(&self, kind: usize) -> Point {
        let kind = self.specs[kind].base_kind;
        let sensitivity = match kind {
            2 => 0.65,
            10 => 0.35,
            3 => 0.02,
            4 => 0.04,
            5 => 0.08,
            _ => 0.,
        };
        let magnitude = self.weather_rules.wind_force[self.weather.wind] * sensitivity;
        [
            Point { x: 0., z: -1. },
            Point { x: 1., z: 0. },
            Point { x: 0., z: 1. },
            Point { x: -1., z: 0. },
        ][self.weather.direction]
            .mul(magnitude)
    }
}
impl Weather {
    pub fn speed(self, r: WeatherRules, s: Spec, p: Point) -> f32 {
        // Mud already has its own travel speed. Rain slows exposed crops only.
        let rain = if self.rain > 0 && scenario::ACTIVE && scenario::surface(p) == b'c' {
            self.rain
        } else {
            0
        };
        let weight = match s.category {
            Category::Infantry => 1.,
            Category::Cavalry => 1.5,
            Category::Siege => 2.,
        };
        (1. - weight * (r.rain_slow[rain] + r.snow_slow[self.snow])).max(0.4)
    }
    pub fn drain(self, r: WeatherRules) -> f32 {
        r.snow_drain[self.snow]
    }
    pub fn charge(self, r: WeatherRules) -> f32 {
        r.rain_charge[self.rain] * r.snow_charge[self.snow]
    }
}
