import { describe, expect, it } from 'vitest';
import { Box3, BoxGeometry, Group, Mesh, Object3D } from 'three';
import { buildKitchen } from '../shared/kitchen-model.mjs';
import { ACTIONS, clearanceWarning, kitchenMotionBlocked, kitchenObstacle, slidingLeaves } from '../shared/kitchen-simulation.mjs';
import { BATH, K, PASSING, bathDoor, bathObstacle, dishPosition, fridgeLeaves, ovenPose, sideX, washerPose } from '../shared/trial-layout.mjs';
import { collidesWithFurniture, FURNITURE_OBSTACLES, GUEST_CHAIRS, SOFA_BED_OPEN_BOX } from '../shared/floorplan-geometry.mjs';

const stowed = { slide: 0, fridge: 0, drawer: 0, cabinet: 0 };
const mm = (m: number) => Math.round(m * 1000);
const fixture = (id: string) => FURNITURE_OBSTACLES.find(b => b.id === 'furn-' + id)!;

describe('按模型完成面验算试排', () => {
  it('高台只扣一次转角，双锅、砧板和料碗独占各段', () => {
    const divisions = [K.north, K.corner, K.step, K.hob, K.plate, K.south];
    expect(divisions.slice(1).map((v, i) => mm(v - divisions[i]))).toEqual([600, 740, 180, 600, 320]);
    expect(mm(K.step - K.corner)).toBe(480 + 210 + 50);
    expect(mm(K.burners[1] - K.burners[0]) - 300).toBe(40);
    expect(mm(K.hot - K.cold) - PASSING.length * 550).toBe(80);
    expect(mm(K.hot - K.front - washerPose(1).reach)).toBe(550);
    expect(washerPose(0.62).rack).toBe(0);
    expect(ovenPose(1).z - 3.47).toBeCloseTo(0.55);
    expect(kitchenMotionBlocked('oven', { x: 5.1, z: 4.19 }, { ...stowed, oven: 0 }, 1, true)).toBe(true);
  });

  it.each([false, true])('三维铰点、门洞与传菜按同一坐标，西灶 %s', west => {
    const furniture = new Group();
    // Run the actual model transforms without a GPU. Only hinge panels are measured.
    function box(parent: Object3D, a: number, b: number, c: number, d: number, e: number, f: number) {
      const mesh = new Mesh(new BoxGeometry(Math.abs(d - a), Math.abs(e - b), Math.abs(f - c)));
      mesh.position.set((a + d) / 2, (b + e) / 2, (c + f) / 2);
      parent.add(mesh);
      return mesh;
    }
    const scene = buildKitchen({ walls: new Group(), furniture, box, cut: box, cyl: () => new Mesh(), mats: {}, upper: [] });
    const pose = Object.fromEntries(Object.keys(ACTIONS).map(k => [k, 0]));
    scene.apply({ ...pose, fridge: 1, washer: 1 }, west);
    furniture.updateMatrixWorld(true);
    const hinges: Object3D[] = [];
    furniture.traverse(m => { if (m.rotation.y || m.rotation.z) hinges.push(m); });
    expect(hinges).toHaveLength(3);
    const flap = new Box3().setFromObject(hinges.find(m => m.rotation.z)!);
    expect(flap.min.z).toBeCloseTo(1.58);
    expect(flap.max.z).toBeCloseTo(2.18);
    expect(sideX(west ? flap.min.x : flap.max.x, west)).toBeCloseTo(5.446);
    const leaves = hinges.filter(m => m.rotation.y);
    for (const [i, l] of fridgeLeaves(1).entries()) {
      const box = new Box3().setFromObject(leaves[i]);
      expect(sideX(west ? box.min.x : box.max.x, west)).toBeCloseTo(l.tipX);
      expect((box.min.z + box.max.z) / 2).toBeCloseTo(l.z);
      expect(box.max.z).toBeLessThan(slidingLeaves(0)[0].z - 0.012);
      expect(kitchenObstacle(sideX(l.tipX, west), l.z, 0.02, { ...stowed, fridge: 1 }, true, west)).toBe('fridge');
    }
    for (let i = 0; i <= 100; i++) {
      for (const p of [{ serve: i / 100, clear: 0 }, { serve: 1, clear: i / 100 }]) {
        const [x, , z] = dishPosition(p, west);
        if (Math.abs(z - 3.42) < 0.18) {
          expect(x - 0.13).toBeGreaterThan(4.862);
          expect(x + 0.13).toBeLessThan(5.95);
        }
      }
    }
    scene.dispose();
  });

  it('目标态和运动中均阻止重叠，门关好才允许坐下', () => {
    for (const [key, other] of [['washer', 'drawer'], ['cabinet', 'washer'], ['freezer', 'hob'],
      ['passing', 'fridge'], ['serve', 'slide'], ['serve', 'oven']]) {
      expect(clearanceWarning(key, 1, { [other]: 0.1 }, { [other]: 0 })).toBeTruthy();
      expect(clearanceWarning(key, 1, { [other]: 0 }, { [other]: 1 })).toBeTruthy();
    }
    expect(clearanceWarning('seat', 1, { bathDoor: 0.99 }, { bathDoor: 1 })).toBeTruthy();
    expect(clearanceWarning('seat', 1, { bathDoor: 1 }, { bathDoor: 1 })).toBe('');
    expect(clearanceWarning('bathDoor', 0, { seat: 1 }, {})).toBeTruthy();
  });

  it('主卫门扫过脚位，避开双盆站位，两人身后能通行；原模型可切回', () => {
    const cx = (BATH.wc.x0 + BATH.wc.x1) / 2;
    expect([cx - 6.74, BATH.basin.x0 - cx, 6.92 - BATH.wc.z1, 6.92 - BATH.people[0].z1].map(mm))
      .toEqual([480, 510, 1040, 680]);
    expect(bathObstacle(7.30, 6.22, 0.02, {})).toBe('bathDoor');
    expect(bathObstacle(7.30, 6.22, 0.02, { bathDoor: 1, seat: 1 })).toBe('seat');
    for (let i = 0; i <= 100; i++) {
      const { x, z } = bathDoor(i / 100);
      expect(Math.hypot(Math.max(0, BATH.people[0].x0 - x), z - BATH.people[0].z1)).toBeGreaterThan(0.05);
      expect(bathObstacle(7.7 + 1.8 * i / 100, 6.58, 0.22, { pair: 1 })).toBeNull();
    }
    expect(bathObstacle(9.36, 6.60, 0.22, { screen: 1 })).toBe('screen');
    expect(collidesWithFurniture(8.95, 6.66)).toBeNull();
    expect(collidesWithFurniture(8.95, 6.66, 0.22, { original: true })).toBe('furn-mbath-toilet');
  });

  it('展床移走两椅，滑开猫房才能走入；取衣和电竞退椅都要留人位', () => {
    expect(mm(fixture('study-wardrobe').z0 - SOFA_BED_OPEN_BOX.z1)).toBe(40);
    for (const id of ['study-chair-n', 'study-chair-w']) {
      const c = fixture(id);
      expect(c.x1).toBeGreaterThan(SOFA_BED_OPEN_BOX.x0);
      expect(c.z1).toBeGreaterThan(SOFA_BED_OPEN_BOX.z0);
      expect(c.foldedOnly).toBe(true);
    }
    for (const c of GUEST_CHAIRS) {
      expect(c.z - c.radius).toBeGreaterThan(4.46);
      expect(c.z + c.radius).toBeLessThan(5.06);
      expect(collidesWithFurniture(c.x, c.z, 0.22, { sofaBedOpen: true })).toBe('guest-chair');
      expect(collidesWithFurniture(c.x, c.z)).toBeNull();
    }
    expect(collidesWithFurniture(5.35, 11.9)).toBe('cat');
    expect(collidesWithFurniture(5.35, 11.9, 0.22, { pose: { cat: 1 } })).toBeNull();
    expect(collidesWithFurniture(1.24, 11.73, 0.22, { pose: { laundry: 1 } })).toBe('laundry');
    expect(collidesWithFurniture(1.2, 8.91, 0.22, { pose: { chairs: 1 } })).toBe('chairs');
    expect(mm(fixture('treadmill').x0 - fixture('balcony-utility').x1)).toBe(1290);
  });
});
