import { describe, expect, it } from 'vitest';
import { duration, stations, tourFrame, tourSeat } from '../shared/home-tour.mjs';
import { COLLISION_WALLS, FURNITURE_OBSTACLES, collidesWithFurniture, resolveWalkMovement } from '../shared/floorplan-geometry.mjs';
import { bathObstacle, gymPose, nearBox } from '../shared/trial-layout.mjs';
import { kitchenObstacle } from '../shared/kitchen-simulation.mjs';

describe('一键看全屋', () => {
  it.each([10, 60])('按 %i fps 逐帧检查门洞、动态碰撞和转向', fps => {
    let prev = tourFrame(0);
    let distance = 0, speed = 0, turn = 0;
    const visited = new Set<number>();
    for (let n = 1; n <= duration * fps; n++) {
      const t = n / fps;
      const f = tourFrame(t);
      const pose = { slide: 0, fridge: 0, drawer: 0, cabinet: 0, ...f.pose };
      const sofaBedOpen = f.bed > 0;
      const obstacle = (x: number, z: number, r: number) => kitchenObstacle(x, z, r, pose)
        || bathObstacle(x, z, r, pose) || collidesWithFurniture(x, z, r, { pose, sofaBedOpen });
      const dx = f.x - prev.x, dz = f.z - prev.z;
      const result = resolveWalkMovement(prev, dx, dz, { radius: 0.24, obstacle, sofaBedOpen });
      if (result.collided || obstacle(f.x, f.z, 0.24)) throw new Error('受阻 ' + t + 's ' + f.room);
      if (f.seats) {
        for (const i of [0, 1]) {
          const { x, z } = tourSeat(i, f.seats);
          const fixed = FURNITURE_OBSTACLES.filter(b => !b.id.startsWith('furn-study-chair'));
          const hit = [...COLLISION_WALLS, ...fixed].find(b => nearBox(x, z, 0.22, b));
          if (hit || Math.hypot(f.x - x, f.z - z) < 0.44) throw new Error('椅子受阻 ' + t + 's ' + hit?.id);
        }
      }
      if (sofaBedOpen && f.seats !== 1) throw new Error('展床前未移椅');
      if (pose.fridge && f.pose.hob) throw new Error('冰箱门未收');
      distance += Math.hypot(dx, dz);
      speed = Math.max(speed, fps * Math.hypot(dx, dz));
      turn = Math.max(turn, fps * Math.abs(f.yaw - prev.yaw));
      visited.add(f.index);
      prev = f;
    }
    expect(distance).toBeGreaterThan(35);
    expect(speed).toBeLessThan(1.3);
    expect(turn).toBeLessThan(1.25);
    expect(visited.size).toBe(stations.length);
  });

  it('按时间重建演示，跳站和重播不沿用上一站状态', () => {
    for (const [id, time] of Object.entries({ gym: 15, fridge: 33, tap: 39, prep: 41, hob: 44, pair: 82, hand: 86, rain: 89 })) {
      expect(tourFrame(time).pose[id]).toBe(1);
    }
    expect(tourFrame(22).pose.gym).toBe(-1);
    expect(tourFrame(64).bed).toBe(1);
    expect(tourFrame(70)).toMatchObject({ bed: 0, seats: 0 });
    expect(tourFrame(duration).lamps).toMatchObject({ dining: 1, living: 1, desk: 1 });
    for (const [time] of stations) expect(Object.values(tourFrame(time).pose).every(v => !v)).toBe(true);
  });

  it('移动凳和拉伸垫避开门口、哑铃架、杠架两侧立柱和屏座', () => {
    for (let n = -100; n <= 100; n++) {
      const pose = { gym: n / 100 };
      const { bounds: b, roll, mat } = gymPose(pose.gym);
      expect(b.z1).toBeLessThan(3.28);
      expect(b.x0).toBeGreaterThan(1.78);
      expect(b.x1).toBeLessThan(3.69);
      if (b.z0 < 1.55) {
        expect(b.x0).toBeGreaterThan(2.22);
        expect(b.x1).toBeLessThan(3.14);
      }
      if (mat) expect(b.z0).toBeGreaterThan(2.53);
      expect(roll + 0.06).toBeLessThan(3.69);
      for (const z of [2.84, 3, 3.2, 3.4]) expect(collidesWithFurniture(3.55, z, 0.22, { pose })).toBeNull();
    }
  });
});
