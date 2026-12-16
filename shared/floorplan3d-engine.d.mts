import type { SolarTermId, SunlightSimEngine } from './sunlight-sim.mjs';

export type FloorPlan3DMode = '3d' | 'interior' | 'walk' | 'sunlight';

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
  documentRoomId?: string;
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

export interface FloorPlan3DSunlightState {
  enabled?: boolean;
  termId?: SolarTermId;
  hour?: number;
  showSurroundings?: boolean;
}

export interface FloorPlan3DController {
  controlTour(action: 'start' | 'stop' | 'previous' | 'next' | 'toggle'): void;
  setGym(goal: -1 | 0 | 1): void;
  light: (id: string) => void;
  setTrial: (key: 'west' | 'original', value: boolean) => boolean;
  toggleKitchen: (id: string) => void;
  stowKitchen: () => void;
  setMode: (mode: FloorPlan3DMode, opts?: { cameraId?: string; waypointId?: string; instant?: boolean }) => void;
  setView: (viewId: string, instant?: boolean) => void;
  setInteriorCamera: (camId: string, instant?: boolean) => void;
  exitInteriorCamera: (instant?: boolean) => void;
  setShowPins: (show: boolean) => void;
  setShowLabels: (show: boolean) => void;
  setShowFurniture: (show: boolean) => void;
  setTimeOfDay: (hour: number) => void;
  setWalkInput: (vx: number, vz: number) => void;
  teleportWalk: (waypointId: string) => void;
  setCleanExportMode: (clean: boolean) => void;
  setGlassDoor: (closed: boolean, instant?: boolean) => void;
  setSofaBedOpen: (open: boolean) => void;
  setSunlight: (patch: FloorPlan3DSunlightState) => void;
  zoomBy: (factor: number) => void;
  getZoomPercent: () => number;
  reset: () => void;
  selectRoom: (roomId: string | null) => void;
  resize: () => void;
  destroy: () => void;
}

export interface FloorPlan3DOptions {
  views: readonly FloorPlan3DViewPreset[];
  rooms: readonly FloorPlan3DRoomInfo[];
  cameras?: readonly InteriorCameraView[];
  sunlightSim?: SunlightSimEngine;
  keyboardHost?: HTMLElement;
  roomNames?: Readonly<Record<string, string>>;
  onControlsChange?: (devices: Record<string, number>, levels: Record<string, number>, overrides: Record<string, number>) => void;
  onTour?: (state: {
    status: 'playing' | 'paused' | 'manual' | 'ended'; time: number; duration: number;
    index: number; count: number; room: string; caption: string;
  }) => void;
  onFeedback?: (message: string) => void;
  onObjectToggle?: (key: 'bed' | 'glass') => void;
  initialMode?: FloorPlan3DMode;
  initialTimeOfDay?: number;
  initialSunlight?: FloorPlan3DSunlightState;
  initialGlassDoor?: boolean;
  initialSofaBedOpen?: boolean;
  initialShowPins?: boolean;
  initialShowLabels?: boolean;
  initialShowFurniture?: boolean;
  cleanExport?: boolean;
  onSelectRoom?: (roomId: string | null) => void;
  onViewChange?: (viewId: string | null) => void;
  onSelectCamera?: (camId: string | null) => void;
  onZoomChange?: (percent: number) => void;
  onWalkExit?: () => void;
}

export const FLOORPLAN_3D_VIEWS: readonly FloorPlan3DViewPreset[];
export const FLOORPLAN_3D_ROOMS: readonly FloorPlan3DRoomInfo[];
export const INTERIOR_CAMERA_VIEWS: readonly InteriorCameraView[];
export function mountFloorPlan3D(canvas: HTMLCanvasElement, options: FloorPlan3DOptions): FloorPlan3DController;
