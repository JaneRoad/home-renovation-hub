// Metres from the plan origin. Keep the shell, windows and door returns fixed.
// Only the freestanding kitchen modules swap sides in the west comparison.
export const K = {
  west: 4.19, east: 6.62, north: 0.92, south: 3.36,
  front: 4.79, cold: 4.84, hot: 6.02, sink: 5.22,
  corner: 1.52, step: 2.26, hob: 2.44, plate: 3.04,
  burners: [2.57, 2.91], washer: 1.58, fridge: 2.38,
};
export function sideX(x, west) {
  return west ? K.east + K.west - x : x;
}
export function kitchenBoxes(west) {
  return [
    [K.west, K.north, K.east, K.corner],
    [K.west, K.corner, K.front, K.fridge],
    [K.west, K.fridge, K.cold, 3.18],
    [K.hot, K.corner, K.east, K.step],
    [K.hot, K.step, K.east, K.south],
  ].map(([a, z0, b, z1]) => ({
    x0: sideX(west ? b : a, west), z0, x1: sideX(west ? a : b, west), z1,
  }));
}
export function slidingLeaves(closed = 0) {
  return [0, 1, 2].map(i => ({
    x: 4.22 + i * (0.026 + 0.544 * closed), z: 3.388 + i * 0.035, width: 0.59,
  }));
}
export function fridgeLeaves(open = 0) {
  const angle = open * Math.PI / 2;
  return [1, -1].map(sign => {
    const z = sign === 1 ? 2.39 : 3.17;
    return { z, sign, angle: sign * angle, tipX: 4.82 + 0.387 * Math.sin(angle), tipZ: z + sign * 0.387 * Math.cos(angle) };
  });
}
export function washerPose(open) {
  // Lower the door completely before pulling the loaded rack over it.
  const angle = Math.min(1, open * 1.6) * Math.PI / 2;
  return { angle, reach: 0.68 * Math.sin(angle), rack: Math.max(0, (open - 0.625) / 0.375) * 0.48 };
}
export const BATH = {
  basin: { x0: 7.73, z0: 5.2, x1: 9.33, z1: 5.69 },
  wc: { x0: 7.03, z0: 5.2, x1: 7.41, z1: 5.88 },
  screen: { x0: 9.33, z0: 5.2, x1: 9.35, z1: 6.12 },
  feet: { x0: 6.93, z0: 5.88, x1: 7.51, z1: 6.43 },
  people: [8.13, 8.93].map(x => ({ x0: x - 0.3, z0: 5.69, x1: x + 0.3, z1: 6.24 })),
};
export function bathDoor(closed = 0) {
  const angle = (1 - closed) * Math.PI / 2;
  return { angle, x: 7.30 + 0.82 * Math.cos(angle), z: 6.95 - 0.82 * Math.sin(angle) };
}
export function nearSegment(x, z, r, a, b, u, v) {
  const dx = u - a, dz = v - b;
  const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(x - a - t * dx, z - b - t * dz) < r;
}
export function nearBox(x, z, r, box) {
  return Math.hypot(x - Math.max(box.x0, Math.min(x, box.x1)), z - Math.max(box.z0, Math.min(z, box.z1))) < r;
}
export const BATH_ACTIONS = {
  bathDoor: '入门扇', screen: '淋浴移屏', hand: '手持试温', rain: '独立顶喷',
  window: '东窗内倒', night: '起夜灯', pair: '双人洗漱', seat: '坐姿脚位',
};
export function bathObstacle(x, z, r, pose) {
  const door = bathDoor(pose.bathDoor);
  if (nearSegment(x, z, r + 0.022, 7.30, 6.95, door.x, door.z)) return 'bathDoor';
  if (nearSegment(x, z, r + 0.01, 9.36, 5.3 + (pose.screen || 0) * 0.8, 9.36, 6.1 + (pose.screen || 0) * 0.8)) return 'screen';
  if (pose.seat && nearBox(x, z, r, BATH.feet)) return 'seat';
  if (pose.pair && BATH.people.some(b => nearBox(x, z, r, b))) return 'pair';
  return null;
}

export const HOME_ACTIONS = { gym: '训练器材', laundry: '洗衣机门', cat: '猫房清洁门', chairs: '电竞椅后退', storage: '西柜滑门' };
export function ovenPose(open = 0) {
  const angle = open * Math.PI / 2;
  return { angle, z: 4.50 - 0.48 * Math.sin(angle) - 0.015 * Math.cos(angle) };
}
export function laundryDoor(open) {
  const angle = open * Math.PI / 2;
  return { angle, x: 0.86 + 0.42 * Math.sin(angle), z: 11.73 + 0.42 * Math.cos(angle) };
}
export function homeObstacle(x, z, r, pose) {
  if (z < 3.5 && x < 4.2) {
    const g = gymPose(pose.gym);
    if (nearBox(x, z, r, g.bounds) || nearBox(x, z, r, { x0: 1.81, z0: 1.93, x1: g.roll + 0.06, z1: 2.53 })) return 'gym';
  }
  if (z < 8) return null;
  const door = laundryDoor(pose.laundry || 0);
  if (nearSegment(x, z, r + 0.023, 0.86, 11.73, door.x, door.z)) return 'laundry';
  if (nearSegment(x, z, r + 0.014, 5.34, 11.59 + 0.65 * (pose.cat || 0), 5.34, 12.22 + 0.65 * (pose.cat || 0))) return 'cat';
  for (const cz of [8.91, 10.03]) {
    if (Math.hypot(x - (1.76 - (pose.chairs || 0) * 0.35), z - cz) < r + 0.22) return 'chairs';
  }
  return null;
}

// Swept paths use the fixed doorway centre even when equipment swaps sides.
export const PASSING = [5.13, 5.73];
function along(points, t) {
  const u = t * (points.length - 1);
  const i = Math.min(Math.floor(u), points.length - 2);
  return points[i].map((a, j) => a + (points[i + 1][j] - a) * (u - i));
}
export function prepPosition(t = 0) {
  return along([[4.53, 0.946, 2.16], [5.20, 1.05, 1.53], [5.22, 0.932, 1.24],
    [5.78, 0.97, 1.26], [6.28, 0.98, 1.78]], t);
}
export function dishPosition(p, west) {
  const island = [5.19, 0.887, 4.68];
  const door = [5.41, 1.12, 3.20];
  return p.clear
    ? along([island, door, [5.41, 1.12, 1.88], [sideX(4.53, west), 0.958, 1.77]], p.clear)
    : along([[sideX(6.27, west), 0.862, 3.20], door, island], p.serve || 0);
}

// One signed track makes a change of activity pass through storage.
// Roll the bench clear of the south wall before turning it under the bar.
export function gymPose(value = 0) {
  const bench = Math.max(0, value), mat = Math.max(0, -value);
  const turn = Math.min(1, Math.max(0, (bench - 0.28) / 0.34));
  const angle = (1 - turn) * Math.PI / 2;
  const x = 2.51 + 0.17 * turn;
  const z = 3.02 - Math.min(1, bench / 0.28) * 0.59 - Math.max(0, bench - 0.62) / 0.38 * 0.97;
  const dx = 0.55 * Math.sin(angle) + 0.19 * Math.cos(angle);
  const dz = 0.55 * Math.cos(angle) + 0.19 * Math.sin(angle);
  return { x, z, angle, mat, roll: 1.87 + 1.68 * mat, swivel: -0.55 - mat * 0.64,
    bounds: { x0: x - dx, z0: z - dz, x1: x + dx, z1: z + dz } };
}
