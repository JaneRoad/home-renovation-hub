import { FLOOR_ZONES } from './floorplan-geometry.mjs';

// The dining area shares a continuous floor with the living room. Use the same
// boundary for picking and walking, independent of the last teleport destination.
export function roomAt(x, z) {
  const zone = FLOOR_ZONES.find(b => x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1);
  if (!zone) return null;
  if (zone.id === 'living' && z < 7.8) return 'kitchen';
  if (zone.id === 'hall-ne') return null;
  return zone.roomId || zone.id;
}

const roomViews = {
  living: 'great-hall', 'bedroom-d': 'esports', kitchen: 'dining-kitchen',
  'bedroom-b': 'study', 'bedroom-a': 'gym', master: 'master',
};

export function roomView(room, views) {
  if (!room) return views[0];
  if (room.id === 'kitchen') return { id: 'dining-kitchen', yaw: 0.04, pitch: 1.16, dist: 4.8, tx: 5.38, tz: 2.96 };
  if (room.id === 'ensuite') return { id: room.id, yaw: -0.08, pitch: 1.23, dist: 4.4, tx: room.cx, tz: room.cz };
  const preset = views.find(v => v.id === roomViews[room.id]);
  return {
    id: preset?.id || room.id, yaw: preset?.yaw ?? -0.18, pitch: 1.02,
    dist: preset?.dist ?? 4.6,
    tx: preset?.tx ?? room.cx, tz: preset?.tz ?? room.cz,
  };
}

// Project the actual stepped footprint into camera coordinates. A bounding
// rectangle around the entire lot leaves large empty corners when rotated.
export function frameOrbit(view, aspect, room) {
  const { yaw, pitch, tx, tz } = view;
  const boxes = !room ? FLOOR_ZONES
    : room.id === 'living' ? [{ x0: 0, z0: 7.58, x1: 6.68, z1: 13.22 }]
    : room.id === 'kitchen' ? [{ x0: 3.71, z0: 0.72, x1: 6.95, z1: 5.22 }]
    : [room];
  const distance = view.dist * 1.65;
  const sin = Math.sin(yaw), cos = Math.cos(yaw);
  const up = Math.sin(pitch), flat = Math.cos(pitch);
  let left = Infinity, right = -Infinity, bottom = Infinity, top = -Infinity;
  for (const box of boxes) {
    for (const x of [box.x0 - 0.18, box.x1 + 0.18]) {
      for (const z of [box.z0 - 0.18, box.z1 + 0.18]) {
        const along = (x - tx) * sin + (z - tz) * cos;
        for (const y of [-0.23, 1.96]) {
          const depth = distance - along * flat - (y - 0.65) * up;
          const u = ((x - tx) * cos - (z - tz) * sin) / depth;
          const v = ((y - 0.65) * flat - along * up) / depth;
          left = Math.min(left, u);
          right = Math.max(right, u);
          bottom = Math.min(bottom, v);
          top = Math.max(top, v);
        }
      }
    }
  }
  const halfHeight = Math.max((right - left) / aspect, top - bottom) / 1.91;
  return { distance, halfHeight, offsetX: (left + right) / (2 * halfHeight * aspect), offsetY: (top + bottom) / (2 * halfHeight) };
}
