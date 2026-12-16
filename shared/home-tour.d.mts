export const duration: number;
export const stations: readonly [number, string, string][];
export function tourFrame(time: number): {
  x: number; z: number; yaw: number; pitch: number; widen: number;
  index: number; room: string; caption: string;
  pose: Record<string, number>; seats: number; bed: number;
  hour: number; lamps: Record<string, number>;
};
export function tourSeat(i: number, seats: number): { x: number; z: number; yaw: number };
