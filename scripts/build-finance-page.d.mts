import type { FinanceEnvelope } from './render-finance-pages.d.mts';
import type { FinancePlanDocument } from '../shared/finance-plan.d.mts';

export const PBKDF2_ITERATIONS: number;
export function normalizePasscode(s: string): string;
export function isValidFinanceEnvelope(env: unknown): env is FinanceEnvelope;
export function extractFinanceEnvelope(html: string): FinanceEnvelope;
export function rewrapFinanceHtml(existingHtml: string): { envelope: FinanceEnvelope; html: string };
export function encryptFinanceDoc(
  doc: FinancePlanDocument,
  passcode: string,
  opts?: { iterations?: number },
): { envelope: FinanceEnvelope; html: string };
export function decryptFinanceEnvelope(envelope: FinanceEnvelope, passcode: string): string;
