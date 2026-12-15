import { describe, expect, it } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { FLOOR_ZONES, WALK_WAYPOINTS } from '../shared/floorplan-geometry.mjs';
import { FLOORPLAN_3D_ROOMS, FLOORPLAN_3D_VIEWS } from '../shared/floorplan3d-engine.mjs';
import { frameOrbit, roomAt, roomView } from '../shared/viewer-framing.mjs';
import { KITCHEN_STOPS } from '../shared/kitchen-simulation.mjs';

describe('看房取景与房间识别', () => {
  it('横竖屏旋转后，整个楼板和剖面墙顶仍居中可见', () => {
    for (const aspect of [0.42, 0.85, 1.5, 2.35]) {
      for (const yaw of [-2.9, -1.57, -0.29, 0, 0.9, 2.6]) {
        const view = { ...FLOORPLAN_3D_VIEWS[0], yaw };
        const { distance, halfHeight, offsetX, offsetY } = frameOrbit(view, aspect, null);
        const camera = new PerspectiveCamera(2 * Math.atan(halfHeight) * 180 / Math.PI, aspect, 0.1, 600);
        const center = new Vector3(view.tx, 0.65, view.tz);
        camera.position.setFromSphericalCoords(distance, Math.PI / 2 - view.pitch, yaw).add(center);
        camera.lookAt(center);
        camera.updateMatrixWorld();
        camera.projectionMatrix.elements[8] = offsetX;
        camera.projectionMatrix.elements[9] = offsetY;
        const points = [];
        for (const b of FLOOR_ZONES) {
          for (const x of [b.x0 - 0.18, b.x1 + 0.18]) {
            for (const z of [b.z0 - 0.18, b.z1 + 0.18]) {
              for (const y of [-0.23, 1.96]) points.push(new Vector3(x, y, z).project(camera));
            }
          }
        }
        for (const axis of ['x', 'y'] as const) {
          const values = points.map(p => p[axis]);
          expect(Math.max(...values)).toBeLessThan(0.97);
          expect(Math.min(...values)).toBeCloseTo(-Math.max(...values), 5);
        }
        expect(Math.max(...points.map(p => Math.max(p.x, p.y)))).toBeGreaterThan(0.94);
      }
    }
  });

  it('所有房间都能定位，餐岛与横厅共享地面但操作不同', () => {
    for (const room of FLOORPLAN_3D_ROOMS) {
      expect(roomAt(room.cx, room.cz)).toBe(room.id);
      const view = roomView(room, FLOORPLAN_3D_VIEWS);
      expect(view.dist).toBeLessThan(FLOORPLAN_3D_VIEWS[0].dist);
      expect(roomAt(view.tx, view.tz)).toBe(room.id);
    }
    for (const wp of [...KITCHEN_STOPS, ...WALK_WAYPOINTS.filter(w => w.id === 'dining')]) {
      expect(roomAt(wp.x, wp.z)).toBe('kitchen');
    }
    expect(roomAt(4.8, 8.5)).toBe('living');
    expect(roomAt(7.5, 4)).toBeNull();
    expect(roomAt(-1, 6)).toBeNull();
  });
});
