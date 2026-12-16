import { describe, expect, it } from 'vitest';
import {
  COFFEE_BAR_BOX,
  COLLISION_WALLS,
  DOORWAYS,
  FURNITURE_OBSTACLES,
  PLAN_BOUNDS,
  SOFA_BED_OPEN_BOX,
  WALK_WAYPOINTS,
  collidesWithFurniture,
  isPointInsideFloorZones,
  resolveWalkMovement,
} from '../shared/floorplan-geometry.mjs';
import { KITCHEN_FIXTURES, KITCHEN_STOPS, kitchenObstacle } from '../shared/kitchen-simulation.mjs';
import { bathObstacle } from '../shared/trial-layout.mjs';

const STOWED = { slide: 0, fridge: 0, cabinet: 0, drawer: 0 };
const PLAYER_RADIUS = 0.22;

function runtimeObstacle(x: number, z: number, r: number, sofaBedOpen: boolean, west = false) {
  return kitchenObstacle(x, z, r, STOWED, true, west) || bathObstacle(x, z, r, {}) || collidesWithFurniture(x, z, r, { sofaBedOpen });
}

function isWalkableCell(x: number, z: number, sofaBedOpen: boolean, west = false): boolean {
  if (!isPointInsideFloorZones(x, z, 0.02)) return false;
  if (runtimeObstacle(x, z, PLAYER_RADIUS, sofaBedOpen, west)) return false;
  const probe = resolveWalkMovement({ x, z }, 0, 0, {
    radius: PLAYER_RADIUS,
    sofaBedOpen,
    obstacle: (px, pz, pr) => runtimeObstacle(px, pz, pr, sofaBedOpen, west),
  });
  // Verify no wall overlap by testing against COLLISION_WALLS + optional SOFA_BED_OPEN_BOX
  const walls = sofaBedOpen ? [...COLLISION_WALLS, SOFA_BED_OPEN_BOX] : COLLISION_WALLS;
  for (const w of walls) {
    const cx = Math.max(w.x0, Math.min(w.x1, probe.x));
    const cz = Math.max(w.z0, Math.min(w.z1, probe.z));
    if (Math.hypot(probe.x - cx, probe.z - cz) < PLAYER_RADIUS) return false;
  }
  return true;
}

/**
 * 在 0.10m 网格上使用与运行时完全一致的 Walk 碰撞滑墙逻辑从玄关入户点执行 BFS 连通性扫描。
 */
function runWalkReachabilityBfs(startX: number, startZ: number, sofaBedOpen: boolean, step = 0.10, west = false) {
  const cols = Math.ceil(PLAN_BOUNDS.widthM / step) + 1;
  const rows = Math.ceil(PLAN_BOUNDS.depthM / step) + 1;
  const key = (ix: number, iz: number) => iz * cols + ix;
  const visited = new Uint8Array(cols * rows);

  const sx = Math.round(startX / step);
  const sz = Math.round(startZ / step);
  expect(isWalkableCell(sx * step, sz * step, sofaBedOpen, west)).toBe(true);

  const queue: number[] = [sx, sz];
  visited[key(sx, sz)] = 1;

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  let head = 0;
  while (head < queue.length) {
    const cx = queue[head++];
    const cz = queue[head++];
    const wx = +(cx * step).toFixed(3);
    const wz = +(cz * step).toFixed(3);

    for (const [dxCell, dzCell] of dirs) {
      const nx = cx + dxCell;
      const nz = cz + dzCell;
      if (nx < 0 || nx >= cols || nz < 0 || nz >= rows) continue;
      const k = key(nx, nz);
      if (visited[k]) continue;

      const targetX = +(nx * step).toFixed(3);
      const targetZ = +(nz * step).toFixed(3);
      if (!isWalkableCell(targetX, targetZ, sofaBedOpen, west)) continue;

      // Also verify resolveWalkMovement actually steps cleanly from current cell to neighbor cell
      const move = resolveWalkMovement({ x: wx, z: wz }, targetX - wx, targetZ - wz, {
        radius: PLAYER_RADIUS,
        sofaBedOpen,
        obstacle: (px, pz, pr) => runtimeObstacle(px, pz, pr, sofaBedOpen, west),
      });
      if (Math.hypot(move.x - targetX, move.z - targetZ) < 0.015) {
        visited[k] = 1;
        queue.push(nx, nz);
      }
    }
  }

  return {
    isReachable(tx: number, tz: number) {
      const ix = Math.round(tx / step);
      const iz = Math.round(tz / step);
      return visited[key(ix, iz)] === 1;
    },
    visitedCount: queue.length / 2,
  };
}

function rectsOverlap(
  a: { x0: number; z0: number; x1: number; z1: number },
  b: { x0: number; z0: number; x1: number; z1: number },
  eps = 1e-4,
): boolean {
  return a.x0 < b.x1 - eps && a.x1 > b.x0 + eps && a.z0 < b.z1 - eps && a.z1 > b.z0 + eps;
}

describe('全屋 10 空间 Walk 可达性、门洞净宽与防穿模自动化体检', () => {
  it('从玄关入户点出发，0.10m 网格 BFS 证明全屋 10 大空间全部核心点位 100% 可达（含卧室 A 直入与餐岛 360° 洄游）', () => {
    const bfs = runWalkReachabilityBfs(2.05, 6.30, false, 0.10);
    expect(bfs.visitedCount).toBeGreaterThan(2500);

    const targets: Array<{ name: string; x: number; z: number }> = [
      { name: '客厅大横厅中央', x: 4.50, z: 10.60 },
      { name: '电竞桌北侧绕行通道', x: 2.60, z: 7.90 },
      { name: '电竞桌南侧绕行通道', x: 2.60, z: 11.20 },
      { name: '沙发背后电竞桌后（西墙柜前）', x: 1.10, z: 9.50 },
      { name: '餐厅餐岛西侧通道（水吧前）', x: 4.00, z: 5.00 },
      { name: '餐厅餐岛北侧通道', x: 4.90, z: 4.00 },
      { name: '餐厅餐岛东侧通道', x: 6.30, z: 6.00 },
      { name: '卧室 A 门洞正前方净空区', x: 3.60, z: 3.80 },
      { name: '卧室 A 力量健身房内部入口', x: 3.50, z: 2.80 },
      { name: '卧室 A 力量健身房中央训练区', x: 2.60, z: 2.30 },
      { name: '中厨内部（洗切区前）', x: 5.30, z: 2.30 },
      { name: '中厨内部（冰箱前）', x: 5.50, z: 1.80 },
      { name: '公卫干区洗手台前', x: 7.80, z: 3.00 },
      { name: '公卫湿区内部（马桶旁）', x: 7.80, z: 2.10 },
      { name: '公卫湿区淋浴区', x: 7.90, z: 1.40 },
      { name: '北次卧 B 入口净空', x: 8.90, z: 4.00 },
      { name: '北次卧 B 室内中央（收起态）', x: 9.80, z: 3.80 },
      { name: '主卧北侧更衣区', x: 7.60, z: 8.20 },
      { name: '主卧北侧梳妆台前', x: 8.90, z: 8.20 },
      { name: '主卫东端移屏内', x: 9.80, z: 6.50 },
      { name: '主卫内部双台盆前', x: 7.70, z: 6.20 },
      { name: '主卧柔性隔断东侧开口', x: 9.10, z: 8.90 },
      { name: '主卧南侧睡眠区（床尾留白东墙）', x: 9.40, z: 10.40 },
      { name: '主卧南侧飘窗旁', x: 9.40, z: 11.10 },
      { name: '封后南阳台西端家政区前', x: 1.30, z: 12.20 },
      { name: '封后南阳台跑步机东侧', x: 4.20, z: 12.20 },
      { name: '封后南阳台玻璃猫房门外', x: 4.90, z: 12.20 },
    ];

    for (const t of targets) {
      expect(bfs.isReachable(t.x, t.z), `应可从玄关步行直达：${t.name} (${t.x}, ${t.z})`).toBe(true);
    }

    // 专项回归：站在餐厅卧室 A 门洞正前方笔直向北走入卧室 A 健身房，全程零碰撞卡死
    const straightIntoGym = resolveWalkMovement({ x: 3.56, z: 4.00 }, 0, -1.40, {
      radius: PLAYER_RADIUS,
      obstacle: (px, pz, pr) => runtimeObstacle(px, pz, pr, false),
    });
    expect(straightIntoGym.collided).toBe(false);
    expect(straightIntoGym.z).toBeCloseTo(2.60, 2);
  });

  it('西灶对照也能从玄关穿过同一扇门到达北槽、灶前及主卫', () => {
    const west = runWalkReachabilityBfs(2.05, 6.30, false, 0.10, true);
    for (const [x, z] of [[5.5, 1.9], [5.1, 2.8], [5.6, 2.8], [9.8, 6.5]]) {
      expect(west.isReachable(x, z)).toBe(true);
    }
  });

  it('北次卧 B 折叠沙发床展开成 1.50×2.00m 客床后，全屋仍 100% 可达（可步入北次卧西南净区且不穿床）', () => {
    const bfsOpen = runWalkReachabilityBfs(2.05, 6.30, true, 0.10);
    expect(bfsOpen.isReachable(8.90, 4.00)).toBe(true);
    expect(bfsOpen.isReachable(7.80, 3.00)).toBe(true);
    expect(bfsOpen.isReachable(7.10, 4.80)).toBe(false);
    expect(bfsOpen.isReachable(3.50, 2.80)).toBe(true);
    expect(bfsOpen.isReachable(9.40, 10.40)).toBe(true);
    // 床体内部不可穿入
    expect(bfsOpen.isReachable(10.20, 3.70)).toBe(false);
  });

  it('全屋所有门洞净宽 ≥ 0.80m（主门 ≥ 0.85m），门洞前方净空区零家具碰撞盒侵占（水吧绝不挡卧室 A 门）', () => {
    const allFurniture = [
      ...FURNITURE_OBSTACLES.filter((b) => !b.foldedOnly),
      ...KITCHEN_FIXTURES,
    ];

    for (const door of DOORWAYS) {
      expect(door.netWidthM, `${door.label} 净宽应 ≥ 0.80m`).toBeGreaterThanOrEqual(0.80);
      if (['door-bedroom-a', 'door-bedroom-b', 'door-master-entry', 'door-master-bath'].includes(door.id)) {
        expect(door.netWidthM, `${door.label} 主房门净宽应 ≥ 0.85m`).toBeGreaterThanOrEqual(0.85);
      }

      for (const box of allFurniture) {
        expect(
          rectsOverlap(door.approach, box),
          `${door.label} 前方净空区 (${JSON.stringify(door.approach)}) 不应被家具 ${JSON.stringify(box)} 侵占`,
        ).toBe(false);
      }
    }

    // 专项核验卧室 A 门洞前咖啡水吧北端退让与对角通行净宽 ≥ 0.85m
    const bedADoor = DOORWAYS.find((d) => d.id === 'door-bedroom-a')!;
    expect(COFFEE_BAR_BOX.z0 - bedADoor.z1).toBeGreaterThanOrEqual(0.799);
    const diagClearance = Math.hypot(bedADoor.x1 - COFFEE_BAR_BOX.x1, COFFEE_BAR_BOX.z0 - bedADoor.z1);
    expect(diagClearance).toBeGreaterThanOrEqual(0.85);
  });

  it('全部 10 个直达房间锚点与 4 个餐厨试走锚点均无墙体或家具碰撞，实体家具均正常防穿模', () => {
    for (const wp of [...WALK_WAYPOINTS, ...KITCHEN_STOPS]) {
      expect(isPointInsideFloorZones(wp.x, wp.z), wp.id).toBe(true);
      expect(isWalkableCell(wp.x, wp.z, false), `${wp.id} (收起态)`).toBe(true);
      expect(isWalkableCell(wp.x, wp.z, true), `${wp.id} (展开态)`).toBe(true);
    }

    // 实体家具防穿模（不可穿入沙发、主卧床、猫房、健身深蹲架、主卧柔性隔断玻璃段）
    expect(collidesWithFurniture(3.55, 9.50, PLAYER_RADIUS)).toBe('furn-sofa');
    expect(collidesWithFurniture(7.80, 10.30, PLAYER_RADIUS)).toBe('furn-master-bed');
    expect(collidesWithFurniture(5.95, 12.25, PLAYER_RADIUS)).toBe('furn-cat-room');
    expect(collidesWithFurniture(2.00, 0.95, PLAYER_RADIUS)).toBe('furn-gym-rack');
    expect(collidesWithFurniture(7.70, 8.89, PLAYER_RADIUS)).toBe('furn-master-flex-partition');
    expect(kitchenObstacle(3.20, 4.90, PLAYER_RADIUS, STOWED, true)).toBe('fixture');
  });
});
