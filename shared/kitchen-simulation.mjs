import { K, PASSING, ovenPose, sideX, kitchenBoxes, fridgeLeaves, slidingLeaves, washerPose, nearBox, nearSegment } from './trial-layout.mjs';
import { COFFEE_BAR_BOX } from './floorplan-geometry.mjs';
export { slidingLeaves };

// Metres, +X east / +Z south. The housings follow the model. Hardware travel is illustrative.
export const KITCHEN_STOPS = [
  { id: 'bar', label: '水吧入口', x: 4.49, z: 4.12, yaw: 2.53, pitch: -0.25 },
  { id: 'route', label: '水吧起步', x: 4.85, z: 4.22, yaw: Math.atan2(0.83, -1.92), pitch: -0.28 },
  { id: 'prep', label: '洗切灶台', x: 5.43, z: 2.89, yaw: 2.38, pitch: -0.53 },
  { id: 'cold', label: '冰箱前', x: 5.58, z: 2.13, yaw: -0.87, pitch: -0.34 },
];

export const ACTIONS = {
  slide: '三联移门', fridge: '对开冰箱', freezer: '冷冻抽', cabinet: '厨余桶', drawer: '碗抽',
  washer: '洗碗机与碗篮', oven: '餐岛烤箱', tap: '龙头', prep: '洗沥上板', hob: '双灶', serve: '端上餐岛', clear: '收餐回台', passing: '双人错身',
};

const dining = [COFFEE_BAR_BOX,
  ...[[4.66, 4.50, 5.55, 6.82], [4.24, 5.58, 4.63, 6.62], [5.58, 5.58, 5.97, 6.62]]
    .map(([x0, z0, x1, z1]) => ({ x0, z0, x1, z1 })),
];
const kitchen = kitchenBoxes(false);
export const KITCHEN_FIXTURES = [...dining, ...kitchen];

export function kitchenObstacle(x, z, radius, p, furniture = true, west = false) {
  for (const leaf of slidingLeaves(p.slide)) {
    if (nearSegment(x, z, radius + 0.012, leaf.x, leaf.z, leaf.x + leaf.width, leaf.z)) return 'slide';
  }
  if (!furniture) return null;
  if (nearBox(x, z, radius, { x0: 4.84, z0: ovenPose(p.oven).z, x1: 5.37, z1: 4.52 })) return 'oven';
  if (dining.some(b => nearBox(x, z, radius, b))) return 'fixture';
  if (z > 3.36 + radius || x < 4.19 - radius || x > 6.62 + radius) return null;
  x = sideX(x, west);
  function near(x0, z0, x1, z1) { return nearBox(x, z, radius, { x0, z0, x1, z1 }); }
  if (p.passing && PASSING.some(cx => Math.hypot(x - cx, z - 2.82) < radius + 0.275)) return 'passing';
  if (p.drawer && near(K.hot - p.drawer * 0.43, 1.58, K.hot, 2.2)) return 'drawer';
  if (p.cabinet && near(4.99, 1.52, 5.37, 1.52 + p.cabinet * 0.36)) return 'cabinet';
  if (p.freezer && near(K.cold, 2.39, K.cold + p.freezer * 0.48, 3.17)) return 'freezer';
  if (p.washer && near(4.76, 1.58, 4.79 + washerPose(p.washer).reach, 2.18)) return 'washer';
  for (const leaf of fridgeLeaves(p.fridge)) {
    if (nearSegment(x, z, radius + 0.02, 4.82, leaf.z, leaf.tipX, leaf.tipZ)) return 'fridge';
  }
  return kitchen.some(b => nearBox(x, z, radius, b)) ? 'fixture' : null;
}

// Includes moving parts even when the other control has just been released.
export function clearanceWarning(key, goal, p, target) {
  const active = id => target[id] || p[id];
  if (key === 'bathDoor' && !goal && active('seat')) return '先收回坐姿脚位，再开门';
  if (['clear', 'serve'].includes(key) && active('oven') && p[key] !== goal) return '请先关烤箱，腾出传菜通道';
  if (key === 'oven' && goal && (p.serve !== target.serve || p.clear !== target.clear)) return '先等传菜完成再开烤箱';
  if (['clear', 'serve'].includes(key) && p[key] !== goal) {
    if (active('passing')) return '请先让出双人站位，留出端盘通道';
    if (active('fridge') || active('freezer')) return '请先收好冰箱门和冷冻抽';
  }
  if (['passing', 'fridge', 'freezer'].includes(key) && goal && (p.serve !== target.serve || p.clear !== target.clear)) return '请等端盘完成';
  if (key === 'serve' && active('clear')) return '先结束收餐演示';
  if (['clear', 'serve'].includes(key) && active('slide') && p[key] !== goal) return '先打开移门再传菜';
  if (key === 'clear' && goal && (!target.serve || p.serve !== 1)) return '先把菜端上餐岛';
  if (!goal) return '';
  if (key === 'seat' && (p.bathDoor !== 1 || !target.bathDoor)) return '门扇扫过脚位，请先关上入门扇';
  const groups = [['washer', 'cabinet', 'drawer'], ['fridge', 'freezer', 'hob', 'passing']];
  for (const group of groups) {
    if (!group.includes(key)) continue;
    const conflict = group.find(id => id !== key && active(id));
    if (conflict) return '请先关闭' + ACTIONS[conflict] + '，留出操作空间';
  }
  if (key === 'slide' && (p.serve !== target.serve || p.clear !== target.clear)) return '先等传菜完成再关门';
  return '';
}

export function kitchenMotionBlocked(key, pos, progress, goal, furniture, west = false) {
  if (key === 'tap' || key === 'hob') return false;
  const pose = { ...progress };
  for (let i = 1; i <= 24; i++) {
    pose[key] = progress[key] + (goal - progress[key]) * i / 24;
    if (kitchenObstacle(pos.x, pos.z, 0.22, pose, furniture, west) === key) return true;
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
