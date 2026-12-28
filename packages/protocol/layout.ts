import {
  FORMATIONS,
  UNIT_TYPES,
  UNIT_OFFSET as U,
  UNIT_STRIDE as S,
} from "./index";
export function formationDestinations(
  state: Float32Array,
  order: {
    ids: number[];
    x: number;
    z: number;
    facing: number;
    columns: number;
    preserve?: boolean;
  },
) {
  const ids = order.ids.filter(
    (id) =>
      Number.isInteger(id) &&
      id >= 0 &&
      id < FORMATIONS &&
      state[U + id * S + 6] > 0 &&
      state[U + id * S + 10] < 6,
  );
  const center = ids.reduce(
    (p, id) => [
      p[0] + state[U + id * S] / ids.length,
      p[1] + state[U + id * S + 1] / ids.length,
    ],
    [0, 0],
  );
  const widths = ids.map(
    (id) =>
      order.columns *
      UNIT_TYPES[state[U + id * S + 5]].spacing *
      [1.5, 1, 0.76][state[U + id * S + 17]],
  );
  const rows: number[][] = [[]];
  let rowWidth = 0;
  for (let i = 0; i < ids.length; i++) {
    if (rowWidth && rowWidth + widths[i] + 5 > 240) {
      rows.push([]);
      rowWidth = 0;
    }
    rows.at(-1)!.push(i);
    rowWidth += widths[i] + 5;
  }
  const slots = new Map<number, { x: number; z: number }>();
  let rowZ = 0;
  for (const row of rows) {
    let left =
      -(row.reduce((sum, i) => sum + widths[i], 0) + (row.length - 1) * 5) / 2;
    let depth = 0;
    for (const i of row) {
      slots.set(i, { x: left + widths[i] / 2, z: rowZ });
      left += widths[i] + 5;
      const b = U + ids[i] * S;
      depth = Math.max(
        depth,
        Math.ceil(state[b + 6] / order.columns) *
          UNIT_TYPES[state[b + 5]].spacing *
          [1.5, 1, 0.76][state[b + 17]],
      );
    }
    rowZ += depth + 8;
  }
  const result = ids.map((id, i) => {
    const slot = slots.get(i)!;
    return {
      id,
      x: order.preserve
        ? order.x + state[U + id * S] - center[0]
        : order.x +
          slot.x * Math.cos(order.facing) +
          slot.z * Math.sin(order.facing),
      z: order.preserve
        ? order.z + state[U + id * S + 1] - center[1]
        : order.z -
          slot.x * Math.sin(order.facing) +
          slot.z * Math.cos(order.facing),
      facing: order.preserve ? state[U + id * S + 2] : order.facing,
      columns: order.preserve ? state[U + id * S + 3] : order.columns,
    };
  });
  // Shift the group together at field edges. Individual clamping would merge ranks.
  if (result.length)
    for (const axis of ["x", "z"] as const) {
      const lo = Math.min(...result.map((p) => p[axis])),
        hi = Math.max(...result.map((p) => p[axis]));
      const shift = hi > 130 ? 130 - hi : lo < -130 ? -130 - lo : 0;
      for (const p of result) p[axis] += shift;
    }
  return result;
}
