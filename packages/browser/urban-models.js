import { profiles, transform } from "./district.js";
import { cottage } from "./village.js";

function local(part, s, base) {
  return (
    tile,
    u,
    h,
    v,
    l,
    H,
    w,
    yaw = 0,
    pitch = 0,
    roll = 0,
    color,
    shape,
  ) => {
    const [x, z] = transform(s, u, v);
    part(
      tile,
      x,
      base + h,
      z,
      l,
      H,
      w,
      yaw - s.angle,
      pitch,
      roll,
      color,
      shape,
    );
  };
}
function church(p) {
  const stone = 0xe6d4ad,
    wood = 0x5d4434;
  p(16, 0, 2.7, 0, 18, 10.6, 9, 0, 0, 0, stone);
  for (const side of [-1, 1]) {
    p(13, 0, 10.2, side * 2.48, 19.1, 0.36, 7.15, 0, side * 0.77);
    p(18, 0, 7.83, side * 4.54, 18.3, 0.42, 0.4);
    for (let i = 0; i < 22; i++)
      p(16, side * 8.95, 8 + i * 0.212, 0, 0.26, 0.23, 9.5 - i * 0.43);
    for (const u of [-7, -3, 1, 5]) {
      p(18, u, 3, side * 4.55, 0.56, 7, 0.85);
      p(14, u + 1.6, 4.7, side * 4.52, 1.3, 3.8, 0.12, 0, 0, 0, 0x211d19);
      p(16, u + 1.6, 4.7, side * 4.63, 0.12, 3.8, 0.14);
      p(16, u + 1.6, 5.3, side * 4.63, 1.34, 0.14, 0.15);
    }
    p(14, side * 9.04, 1.7, 0, 0.15, 3.5, 2.4, 0, 0, 0, wood);
  }
  p(16, 6.1, 8, 0, 5.8, 20, 5.8);
  for (let i = 0; i < 4; i++) {
    const yaw = (i * Math.PI) / 2;
    for (const a of [-0.7, 0.7])
      p(
        14,
        6.1 + Math.cos(yaw) * 2.92 + Math.sin(yaw) * a,
        15.4,
        -Math.sin(yaw) * 2.92 + Math.cos(yaw) * a,
        0.14,
        2.7,
        0.82,
        yaw,
        0,
        0,
        0x211d19,
      );
  }
  for (const h of [12.4, 17.8]) p(18, 6.1, h, 0, 6.3, 0.44, 6.3);
  p(13, 6.1, 22.4, 0, 4.85, 9.4, 4.85, Math.PI / 4, 0, 0, 0x684d40, "cap");
  p(14, 6.1, 27.3, 0, 0.14, 2.8, 0.14);
  p(14, 6.1, 28, 0, 1.3, 0.13, 0.14);
}
function bridge(p, s) {
  const length = s.length,
    width = s.width + 0.8;
  // Four arcade openings. The ruined and repaired fabric is a visual approximation.
  for (let i = 0; i < 4; i++) {
    const center = (i - 1.5) * 9;
    for (let j = 0; j < 28; j++) {
      const u = ((j + 0.5) / 28) * 7 - 3.5,
        high = 3.12 * Math.sqrt(1 - (u / 3.5) ** 2);
      p(16, center + u, (high + 4) / 2, 0, 0.26, 4 - high, width);
    }
    for (const side of [-1, 1])
      for (let j = 0; j < 17; j++) {
        const a = ((j + 0.5) * Math.PI) / 17;
        p(
          18,
          center + 3.68 * Math.cos(a),
          3.29 * Math.sin(a),
          (side * width) / 2,
          0.45,
          0.72,
          0.24,
          0,
          0,
          a,
        );
      }
  }
  for (const x of [-9, 0, 9]) {
    p(16, x, 1.5, 0, 2, 5, width);
    for (const side of [-1, 1])
      p(18, x, 1.16, (side * width) / 2, 1.4, 4.3, 1.4, 0.785);
  }
  for (const side of [-1, 1]) {
    p(16, side * 19.75, 1, 0, 5.5, 6, width);
    p(16, 0, 4.38, (side * (width - 0.4)) / 2, length, 0.8, 0.42);
    p(18, 0, 4.81, (side * (width - 0.4)) / 2, length, 0.14, 0.53);
  }
  p(4, 0, 4, 0, length, 0.08, s.width);
}
export function urbanModels(data, part, height, shadow) {
  for (const s of data.urban?.structures || []) {
    const base = height(s.x, s.z);
    if (s.kind === "bridge") {
      bridge(local(part, s, data.urban.water), s);
      continue;
    }
    const p = local(part, s, base);
    if (s.kind === "townhouse") continue;
    if (s.kind === "church") {
      const k=s.outline?Math.min(s.scale,1.3):s.scale??1;
      const longitudinal=s.outline?s.length/19.6:k;
      church((tile,u,h,v,l,y,w,...rest)=>p(tile,u*longitudinal,h*k,v*k,l*longitudinal,y*k,w*k,...rest));
    }
    else if (s.kind === "barn" || s.kind === "barracks") {
      const barracks=s.kind==="barracks", h=barracks?3.9:3, span=s.length;
      p(barracks?16:14,0,h/2-.4,0,span,h+.8,s.width);
      for(const side of [-1,1]){
        p(13,0,h+.84,side*s.width/4,span+.65,.28,s.width*.66,0,side*.54);
        for(let u=-span/2+1;u<span/2;u+=2.5)p(14,u,h/2,side*s.width/2,.22,h,.24);
      }
      p(14,0,1.3,s.width/2+.1,barracks?1.6:3.1,2.7,.18,0,0,0,0x423629);
    }
    else {
      p(16, 0, -0.8, 0, s.length, 2, s.width);
      cottage(
        (tile, x, y, z, ...rest) => p(tile, x - s.x, y, z - s.z, ...rest),
        s.x,
        0,
        s.z,
      );
    }
    shadow(s.x, s.z, s.width * 0.7, s.length * 0.55);
  }
  for (const f of data.fortifications || []) {
    if (f.owner) continue;
    if (f.open) continue;
    const type = { ...profiles[f.kind], ...f };
    const [x, z] = f.a,
      dx = f.b[0] - x,
      dz = f.b[1] - z,
      len = Math.hypot(dx, dz);
    const s = { x, z, angle: Math.atan2(dz, dx) };
    const n = Math.max(1, Math.round(len / (type.pitch || 1.2))),
      step = len / n;
    const tile =
      type.material === "timber" ? 14 : type.material === "earth" ? 9 : 16;
    const w = f.thickness ?? type.width,
      H = f.height ?? type.height;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * step,
        [X, Z] = transform(s, u, 0);
      const p = local(part, s, height(X, Z));
      if (type.boundary && type.material === "timber") {
        const post = (offset) =>
          p(14, offset, H / 2 - 0.12, 0, 0.14, H + 0.24, w, 0, 0, 0, 0x76583b);
        post(i * step);
        if (i === n - 1) post(len);
        const rails =
          f.kind === "railFence" ? Math.max(2, Math.round(H / 0.42)) : 2;
        for (let j = 0; j < rails; j++) {
          p(
            14,
            u,
            H * (0.24 + (0.65 * j) / (rails - 1)),
            0,
            step + 0.01,
            Math.min(0.11, H * 0.15),
            0.085,
            0,
            0,
            0,
            0xb29062,
          );
        }
        if (f.kind !== "railFence") {
          const picket = f.kind === "picketFence";
          const count = Math.ceil(step / 0.19),
            pitch = step / count;
          for (let j = 0; j < count; j++) {
            const h = H * (0.96 + 0.035 * Math.sin((i * count + j) * 3.7));
            p(
              14,
              i * step + (j + 0.5) * pitch,
              h / 2,
              0.055,
              pitch * (picket ? 0.69 : 0.98),
              h,
              0.055,
              0,
              0,
              0,
              j % 2 ? 0xa58058 : 0xb28d65,
            );
          }
        }
        shadow(X, Z, w, 0.65);
        continue;
      }
      const sill = type.pitch ? 1.18 : H;
      p(tile, u, sill / 2 - 0.23, 0, step + 0.02, sill + 0.46, w);
      if (type.pitch) {
        for (const sign of [-1, 1])
          p(
            tile,
            u + sign * step * 0.365,
            (sill + H) / 2,
            0,
            step * 0.27 + 0.01,
            H - sill,
            w,
          );
        if (H > 2.7) p(tile, u, (H + 2.35) / 2, 0, step + 0.01, H - 2.35, w);
      }
      if (tile === 14) {
        p(
          14,
          u - step * 0.45,
          H / 2,
          0,
          0.19,
          H + 0.32,
          w + 0.09,
          0,
          0,
          0,
          0x694832,
        );
      } else if (tile === 16)
        p(
          18,
          u,
          type.boundary ? sill - 0.07 : sill,
          0,
          step + 0.02,
          0.14,
          w + 0.16,
        );
      else
        for (let j = 0; j < 3; j++)
          p(14, u, 0.29 + j * 0.35, w * 0.52, step + 0.02, 0.28, 0.13);
      shadow(X, Z, w, 0.75);
    }
  }
}
