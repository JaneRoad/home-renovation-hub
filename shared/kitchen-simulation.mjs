import { COFFEE_BAR_BOX } from './floorplan-geometry.mjs';

// Metres, +X east / +Z south. The housings follow the model. Hardware travel is illustrative.
export const KITCHEN_STOPS = [
  { id: 'bar', label: '水吧入口', x: 4.79, z: 4.12, yaw: 2.82, pitch: -0.25 },
  { id: 'route', label: '水吧起步', x: 4.12, z: 4.88, yaw: 2.61, pitch: -0.28 },
  { id: 'prep', label: '洗切灶台', x: 5.55, z: 2.98, yaw: -2.52, pitch: -0.53 },
  { id: 'cold', label: '冰箱前', x: 5.47, z: 1.80, yaw: 0.51, pitch: -0.34 },
];

export const ACTIONS = {
  slide: '三联移门', fridge: '冰箱', cabinet: '地柜', drawer: '抽屉', tap: '龙头', hob: '灶火',
};

export const HINGES = {
  fridge: { x: 5.98, z: 3.20, width: 0.86, angle: Math.PI / 2 },
  cabinet: { x: 6.53, z: 1.50, width: 0.72, angle: Math.PI / 2 },
};
export const DRAWER_TRAVEL = 0.41;

export function slidingLeaves(closed) {
  // Three overlapping leaves stack against the east return on separate rails.
  return [0, 1, 2].map(i => ({
    x: 5.36 - i * (0.026 + 0.544 * closed), z: 3.388 + i * 0.035, width: 0.59,
  }));
}

export const KITCHEN_FIXTURES = [
  { x0: COFFEE_BAR_BOX.x0, z0: COFFEE_BAR_BOX.z0, x1: COFFEE_BAR_BOX.x1, z1: COFFEE_BAR_BOX.z1 },
  ...[
    [4.66, 4.50, 5.55, 6.82],
    [4.24, 5.58, 4.63, 6.62], [5.58, 5.58, 5.97, 6.62],
    [4.21, 0.92, 6.59, 1.53], [4.21, 1.53, 4.85, 3.06], [5.96, 2.32, 6.58, 3.22],
  ].map(([x0, z0, x1, z1]) => ({ x0, z0, x1, z1 })),
];
const fixtures = KITCHEN_FIXTURES;

// A rotated leaf is a thick line segment, not its entire swept rectangle.
export function kitchenObstacle(x, z, radius, progress, furniture = true) {
  function near(x0, z0, x1, z1) {
    return Math.hypot(x - Math.max(x0, Math.min(x, x1)), z - Math.max(z0, Math.min(z, z1))) < radius;
  }
  for (const leaf of slidingLeaves(progress.slide)) {
    if (near(leaf.x, leaf.z - 0.012, leaf.x + leaf.width, leaf.z + 0.012)) return 'slide';
  }
  if (!furniture) return null;
  if (near(4.81, 1.99, 4.84 + progress.drawer * DRAWER_TRAVEL, 2.75)) return 'drawer';
  for (const [key, hinge] of Object.entries(HINGES)) {
    const angle = progress[key] * hinge.angle;
    const dx = key === 'fridge' ? -Math.sin(angle) : -Math.cos(angle);
    const dz = key === 'fridge' ? -Math.cos(angle) : Math.sin(angle);
    const px = x - hinge.x, pz = z - hinge.z;
    const t = Math.max(0, Math.min(hinge.width, px * dx + pz * dz));
    if (Math.hypot(px - t * dx, pz - t * dz) < radius + 0.028) return key;
  }
  return fixtures.some(b => near(b.x0, b.z0, b.x1, b.z1)) ? 'fixture' : null;
}

export function kitchenMotionBlocked(key, pos, progress, goal, furniture) {
  if (key === 'tap' || key === 'hob') return false;
  const pose = { ...progress };
  for (let i = 1; i <= 24; i++) {
    pose[key] = progress[key] + (goal - progress[key]) * i / 24;
    if (kitchenObstacle(pos.x, pos.z, 0.22, pose, furniture) === key) return true;
  }
  return false;
}

export function kitchenHit(hits) {
  for (const { object } of hits) {
    let node = object, key;
    while (node && node.visible && !node.userData.passThrough) {
      key ||= node.userData.kitchen;
      node = node.parent;
    }
    if (!node) return key || null; // First visible surface also occludes anything behind it.
  }
  return null;
}
