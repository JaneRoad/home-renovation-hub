export interface FinanceCalcInput {
  principal?: number;
  annualRatePct?: number;
  termMonths?: number;
  monthlySubsidy?: number;
  prepayMonth?: number;
  prepayAmount?: number;
}

export interface FinanceParams {
  principal: number;
  annualRatePct: number;
  termMonths: number;
  monthlySubsidy: number;
  prepayMonth: number;
  prepayAmount: number;
}

export interface FinanceMonthRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  subsidy: number;
  netOutlay: number;
  prepay: number;
  remainingPrincipal: number;
  phase: 1 | 2;
}

export interface FinanceCalcResult {
  params: FinanceParams;
  phase1Payment: number;
  phase1Net: number;
  phase2Payment: number;
  phase2Net: number;
  monthlyDrop: number;
  remainingBeforePrepay: number;
  remainingAfterPrepay: number;
  actualPrepay: number;
  baselineTotalInterest: number;
  planTotalInterest: number;
  interestSaved: number;
  totalPaid: number;
  totalSubsidyApplied: number;
  totalOutOfPocket: number;
  milestones: FinanceMonthRow[];
  schedule: FinanceMonthRow[];
}

export interface FinanceOperationRow {
  id: string;
  item: string;
  practice: string;
  amountNote: string;
  frequency: string;
}

export interface FinanceTimelineStep {
  id: string;
  when: string;
  title: string;
  points: string[];
  key?: boolean;
}

export interface FinanceRuleItem {
  id: string;
  topic: string;
  detail: string;
  warn?: boolean;
}

export interface FinancePostWay {
  id: string;
  title: string;
  detail: string;
}

export interface FinancePlanDocument {
  eyebrow: string;
  title: string;
  lead: string;
  loanLabel: string;
  prepaySourceNote: string;
  opsHeading?: string;
  timelineHeading: string;
  policyHeading: string;
  waysHeading: string;
  outOfPocketLabel?: string;
  calcHeading?: string;
  footerNote: string;
  mortgageNote: {
    label: string;
    detail: string;
  };
  operations: FinanceOperationRow[];
  timeline: FinanceTimelineStep[];
  policyDocTitle: string;
  policyNoticeDate: string;
  rules: FinanceRuleItem[];
  postExtractionWays: FinancePostWay[];
  defaultParams: FinanceParams;
}

export const DEFAULT_FINANCE_PARAMS: FinanceParams;
export function calculateFinancePlan(input?: FinanceCalcInput): FinanceCalcResult;
export function createFinancePlanSkeleton(): FinancePlanDocument;
export function createDefaultFinancePlan(): FinancePlanDocument;
export function hasFinancePlanContent(doc: unknown): boolean;
