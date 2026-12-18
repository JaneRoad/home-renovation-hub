export const FLOOR_ZONES: Array<{ id: string; roomId: string; x0: number; z0: number; x1: number; z1: number; mat: string }>;
export const WALLS: Array<{ x0: number; z0: number; x1: number; z1: number }>;
export const FLOORPLAN_DATA: {
  minimap: Record<string, number>;
  plan2d: Record<string, number>;
  floorZones: typeof FLOOR_ZONES;
  walls: typeof WALLS;
  minimapGuides: Array<{ x1: number; z1: number; x2: number; z2: number }>;
  furniture: unknown[];
  sofaFolded: unknown[];
  overlays: unknown[];
  windowsH: number[][];
  windowsV: number[][];
  slidingDoor: Record<string, number>;
  entryDoor: Record<string, number>;
  roomLabels: Array<{ name: string; area: string; x: number; z: number; lightText?: boolean }>;
  dimsH: Array<Record<string, unknown>>;
  dimsV: Array<Record<string, unknown>>;
};
