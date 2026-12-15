import type { FloorPlan3DRoomInfo, FloorPlan3DViewPreset } from './floorplan3d-engine.mjs';

export function roomAt(x: number, z: number): string | null;
export function roomView(room: FloorPlan3DRoomInfo | null, views: readonly FloorPlan3DViewPreset[]): Omit<FloorPlan3DViewPreset, 'label'>;
export function frameOrbit(view: Omit<FloorPlan3DViewPreset, 'label'>, aspect: number, room: FloorPlan3DRoomInfo | null): {
  distance: number; halfHeight: number; offsetX: number; offsetY: number;
};
