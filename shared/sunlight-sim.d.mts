export type SolarTermId = 'spring-equinox' | 'summer-solstice' | 'autumn-equinox' | 'winter-solstice';

export interface SunlightLocation {
  readonly lat: number;
  readonly lon: number;
  readonly tzMeridian: number;
  readonly label: string;
}

export interface SolarTermInfo {
  readonly id: SolarTermId;
  readonly label: string;
  readonly dateLabel: string;
  readonly shortLabel: string;
  readonly declinationDeg: number;
  readonly note: string;
}

export interface QuickHourPreset {
  readonly hour: number;
  readonly label: string;
}

export interface SurroundingBuilding {
  readonly id: string;
  readonly label: string;
  readonly shortLabel: string;
  readonly kind: 'self-base' | 'lowrise' | 'highrise' | 'far-highrise';
  readonly occludes: boolean;
  readonly occludeLabel?: string;
  readonly x0: number;
  readonly y0: number;
  readonly z0: number;
  readonly x1: number;
  readonly y1: number;
  readonly z1: number;
  readonly color: string;
  readonly topColor: string;
  readonly alpha: number;
}

export interface WindowProbeFace {
  readonly pos: readonly [number, number, number];
  readonly normal: readonly [number, number, number];
}

export interface WindowProbe {
  readonly id: string;
  readonly label: string;
  readonly shortLabel: string;
  readonly faces: readonly WindowProbeFace[];
}

export interface SunPosition {
  termId: SolarTermId;
  termLabel: string;
  hour: number;
  timeLabel: string;
  altitudeDeg: number;
  azimuthDeg: number;
  isDaylight: boolean;
  dirX: number;
  dirY: number;
  dirZ: number;
  compassLabel: string;
}

export type WindowSunlightStatus = 'direct' | 'occluded' | 'diffuse' | 'night';

export interface WindowEvaluation {
  id: string;
  label: string;
  shortLabel: string;
  status: WindowSunlightStatus;
  statusLabel: string;
  blockerId: string | null;
  blockerLabel: string | null;
}

export interface SunlightEvaluation {
  sun: SunPosition;
  windows: WindowEvaluation[];
  westSunAlert: boolean;
  disclaimer: string;
}

export interface DirectInterval {
  start: number;
  end: number;
  label: string;
}

export interface WindowDaySummary {
  id: string;
  label: string;
  shortLabel: string;
  intervals: DirectInterval[];
  rangeText: string;
  totalHours: number;
}

export interface DaySunlightSummary {
  termId: SolarTermId;
  termLabel: string;
  dateLabel: string;
  noonAltitudeDeg: number;
  sunriseLabel: string;
  sunsetLabel: string;
  windows: WindowDaySummary[];
}

export interface SunlightSimEngine {
  readonly DEFAULT_LOCATION: SunlightLocation;
  readonly SOLAR_TERMS: readonly SolarTermInfo[];
  readonly QUICK_HOURS: readonly QuickHourPreset[];
  readonly GROUND_Y: number;
  readonly SURROUNDING_BUILDINGS: readonly SurroundingBuilding[];
  readonly WINDOW_PROBES: readonly WindowProbe[];
  getTerm: (termId: string) => SolarTermInfo;
  formatHour: (hour: number) => string;
  computeSunPosition: (termId: string, hour: number, location?: SunlightLocation) => SunPosition;
  computeSunPath: (termId: string, location?: SunlightLocation) => SunPosition[];
  rayIntersectsAABB: (
    origin: readonly [number, number, number],
    dir: readonly [number, number, number],
    box: { x0: number; y0: number; z0: number; x1: number; y1: number; z1: number },
  ) => number | null;
  findOccludingBuilding: (
    origin: readonly [number, number, number],
    sunDir: readonly [number, number, number],
    buildings?: readonly SurroundingBuilding[],
  ) => SurroundingBuilding | null;
  evaluateSunlight: (termId: string, hour: number, location?: SunlightLocation) => SunlightEvaluation;
  computeDaySummary: (termId: string, location?: SunlightLocation) => DaySunlightSummary;
}

export function createSunlightSim(): SunlightSimEngine;
export const DEFAULT_LOCATION: SunlightLocation;
export const SOLAR_TERMS: readonly SolarTermInfo[];
export const QUICK_HOURS: readonly QuickHourPreset[];
export const GROUND_Y: number;
export const SURROUNDING_BUILDINGS: readonly SurroundingBuilding[];
export const WINDOW_PROBES: readonly WindowProbe[];
export function getTerm(termId: string): SolarTermInfo;
export function formatHour(hour: number): string;
export function computeSunPosition(termId: string, hour: number, location?: SunlightLocation): SunPosition;
export function computeSunPath(termId: string, location?: SunlightLocation): SunPosition[];
export function rayIntersectsAABB(
  origin: readonly [number, number, number],
  dir: readonly [number, number, number],
  box: { x0: number; y0: number; z0: number; x1: number; y1: number; z1: number },
): number | null;
export function findOccludingBuilding(
  origin: readonly [number, number, number],
  sunDir: readonly [number, number, number],
  buildings?: readonly SurroundingBuilding[],
): SurroundingBuilding | null;
export function evaluateSunlight(termId: string, hour: number, location?: SunlightLocation): SunlightEvaluation;
export function computeDaySummary(termId: string, location?: SunlightLocation): DaySunlightSummary;
