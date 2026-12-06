export interface FloorPlan3DViewPreset {
  id: string;
  label: string;
  yaw: number;
  pitch: number;
  dist: number;
  tx: number;
  tz: number;
}

export interface FloorPlan3DRoomInfo {
  id: string;
  label: string;
  area: string;
  sub: string;
  cx: number;
  cz: number;
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  note: string;
}

export interface InteriorCameraView {
  id: string;
  code: string;
  label: string;
  shortLabel: string;
  roomId: string;
  renderId: string;
  renderFile: string;
  renderUrl: string;
  cameraPos: readonly [number, number, number];
  targetPos: readonly [number, number, number];
  pinPos: readonly [number, number, number];
  fov: number;
  note: string;
}

export interface FloorPlan3DController {
  setView: (viewId: string, instant?: boolean) => void;
  setInteriorCamera: (camId: string, instant?: boolean) => void;
  exitInteriorCamera: (instant?: boolean) => void;
  setShowPins: (show: boolean) => void;
  setCleanExportMode: (clean: boolean) => void;
  setGlassDoor: (closed: boolean, instant?: boolean) => void;
  zoomBy: (factor: number) => void;
  reset: () => void;
  selectRoom: (roomId: string | null) => void;
  resize: () => void;
  destroy: () => void;
}

export interface FloorPlan3DOptions {
  views: readonly FloorPlan3DViewPreset[];
  rooms: readonly FloorPlan3DRoomInfo[];
  cameras?: readonly InteriorCameraView[];
  initialGlassDoor?: boolean;
  initialShowPins?: boolean;
  cleanExport?: boolean;
  onSelectRoom?: (roomId: string | null) => void;
  onViewChange?: (viewId: string | null) => void;
  onSelectCamera?: (camId: string | null) => void;
}

export const FLOORPLAN_3D_VIEWS: readonly FloorPlan3DViewPreset[];
export const FLOORPLAN_3D_ROOMS: readonly FloorPlan3DRoomInfo[];
export const INTERIOR_CAMERA_VIEWS: readonly InteriorCameraView[];
export function mountFloorPlan3D(canvas: HTMLCanvasElement, options: FloorPlan3DOptions): FloorPlan3DController;
