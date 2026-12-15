export interface FinanceEnvelope {
  v: number;
  alg: string;
  kdf: string;
  iter: number;
  salt: string;
  iv: string;
  ct: string;
}

export const FINANCE_PAGE_TITLE: string;
export function renderFinanceStandaloneHtml(envelope: FinanceEnvelope): string;
