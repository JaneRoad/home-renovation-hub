import type { CollisionWall, WalkWaypoint } from './floorplan-geometry.mjs';

type Position = { x: number; z: number };
type Pose = Record<'slide' | 'fridge' | 'drawer' | 'cabinet', number> & Partial<Record<'oven' | 'washer' | 'freezer' | 'serve' | 'clear' | 'passing' | 'prep', number>>;
type Action = keyof Pose | 'tap' | 'hob';
interface HitNode {
  visible: boolean;
  userData: { kitchen?: string; passThrough?: boolean };
  parent?: HitNode | null;
}

export const KITCHEN_STOPS: readonly WalkWaypoint[];
export const KITCHEN_FIXTURES: readonly Pick<CollisionWall, 'x0' | 'z0' | 'x1' | 'z1'>[];
export const ACTIONS: Readonly<Record<Action, string>>;
export function clearanceWarning(key: string, goal: number, p: Record<string, number>, target: Record<string, number>): string;
export function slidingLeaves(closed: number): (Position & { width: number })[];
export function kitchenObstacle(x: number, z: number, radius: number, pose: Pose, furniture?: boolean, west?: boolean): keyof Pose | 'fixture' | null;
export function kitchenMotionBlocked(key: Action, pos: Position, pose: Pose, goal: number, furniture: boolean, west?: boolean): boolean;
export function kitchenHit(hits: { object: HitNode }[]): Action | null;
