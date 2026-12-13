import type { CollisionWall, WalkWaypoint } from './floorplan-geometry.mjs';

type Position = { x: number; z: number };
type Pose = Record<'slide' | 'fridge' | 'drawer' | 'cabinet', number>;
type Action = keyof Pose | 'tap' | 'hob';
interface HitNode {
  visible: boolean;
  userData: { kitchen?: string; passThrough?: boolean };
  parent?: HitNode | null;
}

export const KITCHEN_STOPS: readonly WalkWaypoint[];
export const KITCHEN_FIXTURES: readonly Pick<CollisionWall, 'x0' | 'z0' | 'x1' | 'z1'>[];
export const ACTIONS: Readonly<Record<Action, string>>;
export const DRAWER_TRAVEL: number;
export const HINGES: Readonly<Record<'fridge' | 'cabinet', Position & { width: number; angle: number }>>;
export function slidingLeaves(closed: number): (Position & { width: number })[];
export function kitchenObstacle(x: number, z: number, radius: number, pose: Pose, furniture?: boolean): keyof Pose | 'fixture' | null;
export function kitchenMotionBlocked(key: Action, pos: Position, pose: Pose, goal: number, furniture: boolean): boolean;
export function kitchenHit(hits: { object: HitNode }[]): Action | null;
