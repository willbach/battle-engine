import * as T from "three";

// Eight deterministic silhouettes share one atlas and one draw call. Use the same
// four projections for each branch skeleton as for the summer canopy sheets.
export function branches() {
  const canvas = document.createElement("canvas"),
    n = 384;
  canvas.width = n * 4;
  canvas.height = n * 2;
  const ctx = canvas.getContext("2d");
  let seed = 341;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    return (seed >>> 0) / 4294967296;
  }
  for (let row = 0; row < 2; row++) {
    const segments = [];
    function branch(x, y, z, angle, tilt, len, w, depth) {
      const vx = Math.sin(tilt) * Math.cos(angle),
        vz = Math.sin(tilt) * Math.sin(angle);
      const end = [x + len * vx, y - len * Math.cos(tilt), z + len * vz];
      segments.push([x, y, z, ...end, w]);
      if (depth === 0) return;
      branch(
        ...end,
        angle + random() * 0.65 - 0.325,
        tilt * 0.81 + random() * 0.27 - 0.13,
        len * 0.8,
        w * 0.74,
        depth - 1,
      );
      branch(
        ...end,
        angle + 1.3 + random() * 3.8,
        0.46 + random() * 0.87,
        len * (0.54 + random() * 0.34),
        w * 0.61,
        depth - 1,
      );
    }
    let x = 0,
      y = 0.98,
      z = 0;
    for (let i = 0; i < 16; i++) {
      const u = x + (random() - 0.5) * 0.021,
        v = y - (i === 0 ? 0.19 : 0.041),
        t = z + (random() - 0.5) * 0.021;
      segments.push([x, y, z, u, v, t, 0.032 - i * 0.0019]);
      x = u;
      y = v;
      z = t;
      const length = (0.135 + random() * 0.039) * (1 - i / 25);
      branch(
        x,
        y,
        z,
        i * 2.39,
        0.94 + random() * 0.56,
        length,
        0.014 - i * 0.0007,
        6,
      );
    }
    branch(x, y, z, 1, 0.08, 0.04, 0.004, 6);
    for (let side = 0; side < 4; side++) {
      const a = (side * Math.PI) / 2;
      ctx.save();
      ctx.translate(n * (side + 0.5), n * row);
      ctx.scale(n, n);
      ctx.beginPath();
      ctx.rect(-0.49, 0.02, 0.98, 0.98);
      ctx.clip();
      ctx.lineCap = "round";
      for (const [x, y, z, u, v, t, w] of segments) {
        const x0 = x * Math.cos(a) + z * Math.sin(a),
          x1 = u * Math.cos(a) + t * Math.sin(a);
        ctx.beginPath();
        ctx.moveTo(x0, y);
        ctx.quadraticCurveTo(
          0.5 * (x0 + x1) + 0.09 * (v - y),
          0.5 * (y + v) + 0.09 * (x0 - x1),
          x1,
          v,
        );
        ctx.strokeStyle = w > 0.012 ? "#504037" : "#68584a";
        ctx.lineWidth = Math.max(0.0023, w);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  return new T.CanvasTexture(canvas);
}
