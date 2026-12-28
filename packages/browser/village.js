// Local coordinates are in metres. Walls rise from the same sampled ground
// as the surrounding field. All components end up in the shared material batches.
export function cottage(part, x, y, z) {
  const variant = Math.abs(Math.round(x * 11 + z * 13)) % 3;
  const h = [3.35, 4.35, 3.8][variant],
    timber = 0x9b785b;
  const box = (tile, X, Y, Z, w, H, d, color = 0xffffff, pitch = 0, roll = 0) =>
    part(tile, x + X, y + Y, z + Z, w, H, d, 0, pitch, roll, color);
  const beam = (...args) => box(14, ...args, timber);
  box(16, 0, 0.24, 0, 6.21, 1.52, 5.79);
  box(
    6,
    0,
    h / 2 + 0.39,
    0,
    6,
    h - 0.78,
    5.6,
    [0xffedcc, 0xeccca1, 0xe4d9b4][variant],
  );
  const roof = variant === 1 ? 14 : 13;
  for (const side of [-1, 1]) {
    const front = side * 2.85;
    const end = side * 3.06;
    for (const a of [-1, 1]) {
      const tall = h - 1.13;
      box(
        14,
        end,
        1 + tall / 2,
        a * 1.79,
        0.16,
        Math.hypot(1.62, tall),
        0.15,
        timber,
        a * Math.atan2(1.62, tall),
      );
    }
    box(14, end, h - 1.32, 0, 0.16, 1.09, 1.13, 0x151515);
    for (const a of [-1, 0, 1])
      box(14, end * 1.018, h - 1.32, 0.56 * a, 0.18, 1.19, 0.065, 0xc0ad8e);
    for (const a of [-1, 1])
      box(14, end * 1.024, h - 1.32 + 0.54 * a, 0, 0.22, 0.11, 1.32, 0xd1bb93);
    box(14, end, h + 0.72, 0, 0.21, 0.94, 0.62, 0x171616);
    for (const a of [-2.93, -1.09, 1.09, 2.93])
      beam(a, h / 2, front, 0.17, h, 0.19);
    for (const b of [1, h - 0.14]) beam(0, b, front, 6.15, 0.17, 0.22);
    for (const b of [-2.71, -0.92, 0.92, 2.71])
      beam(side * 3, h / 2, b, 0.18, h, 0.18);
    for (const b of [1, h - 0.14]) beam(side * 3, b, 0, 0.19, 0.16, 5.7);
    for (const a of [-2, 2]) {
      const sill = h - 2.1;
      box(14, a, sill + 0.6, front, 1.14, 1.26, 0.19, 0x231e19);
      for (const u of [-0.54, 0, 0.54])
        beam(a + u, sill + 0.6, front * 1.04, 0.068, 1.27, 0.096);
      for (const v of [0, 0.62, 1.2])
        beam(a, sill + v, front * 1.04, 1.25, 0.085, 0.12);
      for (const u of [-0.77, 0.77])
        box(
          14,
          a + u,
          sill + 0.6,
          front * 1.032,
          0.4,
          1.22,
          0.082,
          variant === 2 ? 0xa2ada0 : 0xc2a188,
        );
    }
    box(14, 0, 1.12, front, 1.4, 2.35, 0.17, 0x564738);
    beam(0, 2.31, front, 1.7, 0.21, 0.33);
    for (const u of [-0.71, 0.71]) beam(u, 1.15, front, 0.12, 2.3, 0.22);
    box(16, 0, 0.09, front * 1.12, 1.7, 0.24, 0.68);
    for (let i = 0; i < 8; i++)
      beam(i * 0.8 - 2.8, h - 0.12, front * 1.08, 0.12, 0.19, 0.55);
    // A filled triangular gable and an overhanging pitched roof.
    for (let i = 0; i < 14; i++)
      box(
        14,
        side * 2.95,
        h + i * 0.16,
        0,
        0.17,
        0.17,
        5.64 - i * 0.4,
        0xb98d66,
      );
    box(
      roof,
      0,
      h + 1.01,
      side * 1.7,
      6.95,
      0.22,
      4.41,
      variant === 1 ? 0xb19478 : 0xbeafa1,
      side * 0.667,
    );
    beam(0, h - 0.3, side * 3.4, 7, 0.16, 0.17);
  }
  beam(0, h + 2.42, 0, 7, 0.21, 0.27);
  const chimney = variant === 2 ? 1.86 : -1.73;
  box(16, chimney, h + 2.1, 0.99, 0.73, 2.26, 0.72);
  box(18, chimney, h + 3.22, 0.99, 0.88, 0.22, 0.87);
}
