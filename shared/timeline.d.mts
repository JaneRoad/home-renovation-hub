import type { TimelinePhase, TimelinePhaseStatus, TimelinePlan } from './types';

export declare const DEFAULT_KEY_HANDOVER_DATE: string;
export declare const DEFAULT_CONSTRUCTION_START_DATE: string;
export declare const PLUM_RAIN_START_MD: string;
export declare const PLUM_RAIN_END_MD: string;
export declare const TIMELINE_STATUS_LABELS: Record<TimelinePhaseStatus, string>;

export interface ComputedTimelinePhase extends TimelinePhase {
  startDate: string;
  endDate: string;
  dateRangeLabel: string;
  overlapsPlumRain: boolean;
  plumRainDays: number;
  plumRainWindow: string | null;
  checklistTotal: number;
  checklistDone: number;
}

export interface ComputedTimelineSchedule {
  keyHandoverDate: string;
  keyHandoverLabel: string;
  constructionStartDate: string;
  constructionStartLabel: string;
  holidayBreakRangeLabel: string;
  estimatedMoveInDate: string;
  estimatedMoveInLabel: string;
  currentPhaseId: string | null;
  currentPhaseTitle: string;
  currentPhaseStatus: TimelinePhaseStatus;
  completedPhases: number;
  totalPhases: number;
  doneItems: number;
  totalItems: number;
  progressPercent: number;
  rainAlertPhaseIds: string[];
  phases: ComputedTimelinePhase[];
}

export declare function computeTimelineSchedule(plan: TimelinePlan): ComputedTimelineSchedule;
export declare function createDefaultTimeline(): TimelinePlan;
