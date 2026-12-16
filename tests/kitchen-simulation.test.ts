import { describe, expect, it } from 'vitest';
import { Group, Mesh, MeshStandardMaterial, PointLight, Scene } from 'three';
import { resolveWalkMovement } from '../shared/floorplan-geometry.mjs';
import { createSunlightSim } from '../shared/sunlight-sim.mjs';
import { KITCHEN_STOPS, kitchenHit, kitchenMotionBlocked, kitchenObstacle, slidingLeaves } from '../shared/kitchen-simulation.mjs';
import { LIGHT_ROOMS, fixtureRoom, installRoomLights, lightLevels } from '../shared/room-lighting.mjs';

const stowed = { slide: 0, fridge: 0, cabinet: 0, drawer: 0 };

describe('餐厨开合模拟', () => {
  it('三片在独立轨道上向西收叠，关闭覆盖门洞，半开按实际位置阻挡', () => {
    const leaves = slidingLeaves(1);
    expect(new Set(leaves.map((leaf) => leaf.z)).size).toBe(3);
    expect(leaves[0].x).toBeCloseTo(4.22);
    expect(leaves[2].x + leaves[2].width).toBeCloseTo(5.95);
    expect(kitchenObstacle(4.54, 3.42, 0.22, stowed)).toBe('slide');
    expect(kitchenObstacle(5.72, 3.42, 0.22, { ...stowed, slide: 0.5 })).toBeNull();
    expect(kitchenObstacle(4.98, 3.42, 0.22, { ...stowed, slide: 0.5 })).toBe('slide');
  });

  it('从水吧向前可进入中厨，关门、取物和拉出抽屉改变同一条路线', () => {
    const { x, z, yaw } = KITCHEN_STOPS.find((p) => p.id === 'route')!;
    function walk(pose: Partial<typeof stowed>) {
      return resolveWalkMovement({ x, z }, (2.30 - z) * Math.tan(yaw), 2.30 - z, {
        obstacle: (x, z, r) => kitchenObstacle(x, z, r, { ...stowed, ...pose }),
      });
    }
    expect(walk({}).collided).toBe(false);
    expect(walk({ slide: 1 }).z).toBeGreaterThan(3.5);
    expect(walk({ fridge: 1 }).collided).toBe(true);
    expect(walk({ fridge: 1 }).z).toBeGreaterThan(2.39 + 0.22);
    expect(walk({ drawer: 1 }).collided).toBe(true);
    expect(walk({}).z).toBeCloseTo(2.30);
  });

  it('门扇以铰链旋转，转动区有人时拒绝开合，抽屉收回恢复空间', () => {
    for (const stop of KITCHEN_STOPS) {
      expect(kitchenObstacle(stop.x, stop.z, 0.22, stowed), stop.id).toBeNull();
    }
    expect(kitchenObstacle(5.04, 2.61, 0.10, { ...stowed, fridge: 0.5 })).toBe('fridge');
    expect(kitchenObstacle(5.04, 2.61, 0.10, { ...stowed, fridge: 1 })).toBeNull();
    expect(kitchenMotionBlocked('fridge', { x: 5.04, z: 2.61 }, stowed, 1, true)).toBe(true);
    expect(kitchenMotionBlocked('slide', { x: 5.49, z: 3.42 }, stowed, 1, false)).toBe(true);
    expect(kitchenObstacle(5.20, 1.77, 0.1, { ...stowed, cabinet: 1 })).toBe('cabinet');
    expect(kitchenObstacle(5.72, 1.95, 0.22, { ...stowed, drawer: 1 })).toBe('drawer');
    expect(kitchenObstacle(5.72, 1.95, 0.22, stowed)).toBeNull();
    expect(kitchenObstacle(5.72, 1.95, 0.22, { ...stowed, drawer: 1 }, false)).toBeNull();
  });

  it('点选受前景和父节点可见性约束，不穿墙或透过移门触发冰箱', () => {
    const wall = { object: { visible: true, userData: {} } };
    const glass = { object: { visible: true, userData: { kitchen: 'slide' } } };
    const fridge = { object: { visible: true, userData: {}, parent: { visible: true, userData: { kitchen: 'fridge' } } } };
    expect(kitchenHit([wall, fridge])).toBeNull();
    expect(kitchenHit([glass, fridge])).toBe('slide');
    wall.object.visible = false;
    expect(kitchenHit([wall, fridge])).toBe('fridge');
    fridge.object.parent.visible = false;
    expect(kitchenHit([fridge])).toBeNull();
  });
});

describe('分区灯', () => {
  it('同一盏灯的材质按房间分离，嵌套吊灯按世界坐标分组，冰箱内灯独立', () => {
    const scene = new Scene();
    const material = new MeshStandardMaterial();
    const pendant = new Mesh(undefined, material);
    const bar = new Mesh(undefined, material);
    const hall = new Mesh(undefined, material);
    const support = new Group();
    support.position.set(5.1, 0, 4.95);
    support.add(pendant);
    bar.position.set(3.12, 1.53, 4.12);
    hall.position.set(5.3, 2.82, 9.4);
    scene.add(support, bar, hall);
    const lights = installRoomLights(scene, [material]);
    lights.fridgeLamp.intensity = 0.3;
    lights.update(lightLevels(30, { dining: 1 }));
    expect(pendant.material).toBe(bar.material);
    expect(pendant.material.emissiveIntensity).toBeGreaterThan(0);
    expect(hall.material.emissiveIntensity).toBe(0);
    const active = scene.children.filter((o) => o instanceof PointLight && o.intensity > 0 && o !== lights.fridgeLamp);
    expect(active.length).toBeGreaterThan(0);
    expect(active.every((lamp) => fixtureRoom(lamp.position.x, lamp.position.z) === 'dining')).toBe(true);
    lights.update(lightLevels(30, {}));
    expect(pendant.material.emissiveIntensity).toBe(0);
    expect(lights.fridgeLamp.intensity).toBe(0.3);
  });

  it('按太阳高度自动调光，手动状态不受时刻变化干扰，可恢复', () => {
    const sun = createSunlightSim();
    const morning = sun.computeSunPosition('winter-solstice', 10.5).altitudeDeg;
    const dusk = sun.computeSunPosition('winter-solstice', 19).altitudeDeg;
    expect(lightLevels(morning, {}).kitchen).toBe(0);
    expect(lightLevels(dusk, {}).kitchen).toBe(1);
    const only = Object.fromEntries(Object.keys(LIGHT_ROOMS).map(id => [id, Number(['dining', 'kitchen'].includes(id))]));
    for (const h of [morning, dusk]) expect(lightLevels(h, only)).toEqual(only);
    expect(lightLevels(dusk, { living: 0 }).kitchen).toBe(1);
    expect(lightLevels(dusk, {}).living).toBe(1);
    expect(fixtureRoom(5.1, 4.95)).toBe('dining');
    expect(fixtureRoom(4.42, 1.76)).toBe('kitchen');
    expect(fixtureRoom(4.01, 1.76)).toBe('gym');
    expect(fixtureRoom(7.55, 2.95)).toBe('bath');
    expect(fixtureRoom(7.55, 4.25)).toBe('hall');
  });
});
