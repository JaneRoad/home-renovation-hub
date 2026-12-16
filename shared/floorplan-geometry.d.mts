export interface PlanBounds {
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
  readonly widthM: number;
  readonly depthM: number;
}

export interface FloorZone {
  readonly id: string;
  readonly roomId?: string;
  readonly x0: number;
  readonly z0: number;
  readonly x1: number;
  readonly z1: number;
  readonly material: 'gymRubber' | 'tileBath' | 'tileLight' | 'walnutPlank';
}

export interface WalkWaypoint {
  readonly id: string;
  readonly label: string;
  readonly x: number;
  readonly z: number;
  readonly yaw: number;
  readonly pitch: number;
}

export interface CollisionWall {
  readonly id: string;
  readonly x0: number;
  readonly z0: number;
  readonly x1: number;
  readonly z1: number;
}

export interface WalkMoveResult {
  x: number;
  z: number;
  hitX: boolean;
  hitZ: boolean;
  collided: boolean;
}

export interface LightingProfile {
  hour: number;
  phase: 'dawn' | 'day' | 'dusk' | 'night';
  altitudeDeg: number;
  lampFactor: number;
  emissiveBoost: number;
  pointLightIntensity: number;
  skyZenith: string;
  skyHorizon: string;
  skyGlow: string;
  sunColor: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  ambientIntensity: number;
  fillIntensity: number;
  exposure: number;
  useStudioBackdrop: boolean;
}

export interface BlueprintOptions {
  west?: boolean;
  original?: boolean;
  pose?: Record<string, number>;
  showFurniture?: boolean;
  showDimensions?: boolean;
  glassDoor?: boolean;
  sofaBedOpen?: boolean;
}

export interface DoorwaySpec {
  readonly id: string;
  readonly label: string;
  readonly axis: 'x' | 'z';
  readonly x0: number;
  readonly z0: number;
  readonly x1: number;
  readonly z1: number;
  readonly netWidthM: number;
  readonly approach: {
    readonly x0: number;
    readonly z0: number;
    readonly x1: number;
    readonly z1: number;
  };
}

export interface FurnitureObstacle extends CollisionWall {
  readonly foldedOnly?: boolean;
  readonly trialOnly?: boolean;
}

export const PLAN_BOUNDS: PlanBounds;
export const FLOOR_ZONES: readonly FloorZone[];
export const WALK_WAYPOINTS: readonly WalkWaypoint[];
export const DOORWAYS: readonly DoorwaySpec[];
export const COFFEE_BAR_BOX: CollisionWall;
export const COLLISION_WALLS: readonly CollisionWall[];
export const SOFA_BED_OPEN_BOX: CollisionWall;
export const GUEST_CHAIRS: readonly { x: number; z: number; radius: number }[];
export const FURNITURE_OBSTACLES: readonly FurnitureObstacle[];
export const BLUEPRINT_SPEC: {
  readonly viewBoxW: number;
  readonly viewBoxH: number;
  readonly scale: number;
  readonly originX: number;
  readonly originY: number;
};

export function isPointInsideFloorZones(x: number, z: number, margin?: number): boolean;
export function collidesWithFurniture(
  x: number,
  z: number,
  radius?: number,
  opts?: { sofaBedOpen?: boolean; original?: boolean; pose?: Record<string, number> },
): string | null;
export function resolveWalkMovement(
  pos: { x: number; z: number },
  dx: number,
  dz: number,
  opts?: { radius?: number; glassDoorClosed?: boolean; sofaBedOpen?: boolean; obstacle?: (x: number, z: number, radius: number) => unknown },
): WalkMoveResult;
export function computeLightingProfile(
  hour: number,
  mode?: '3d' | 'interior' | 'walk' | 'sunlight',
  sunAltDeg?: number | null,
): LightingProfile;
export function createBlueprintSvgElement(doc: Document, opts?: BlueprintOptions): SVGSVGElement;
