import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  calculateFinancePlan,
  createDefaultFinancePlan,
  createFinancePlanSkeleton,
  DEFAULT_FINANCE_PARAMS,
  hasFinancePlanContent,
} from '../shared/finance-plan.mjs';
import type { FinancePlanDocument } from '../shared/finance-plan.d.mts';
import {
  decryptFinanceEnvelope,
  encryptFinanceDoc,
  extractFinanceEnvelope,
  rewrapFinanceHtml,
} from '../scripts/build-finance-page.mjs';
import { makeHub, ROOT } from './helpers';

/** 纯虚构测试样本（不含任何真实家庭财务数字或机构名称） */
const SYNTHETIC_PARAMS = {
  principal: 240000,
  annualRatePct: 3.6,
  termMonths: 48,
  monthlySubsidy: 1000,
  prepayMonth: 12,
  prepayAmount: 60000,
};

function makeSyntheticFinanceDoc(): FinancePlanDocument {
  return {
    ...createFinancePlanSkeleton(),
    eyebrow: '测试样本 · 2028–2032',
    title: '测试装修资金与还款安排',
    lead: '这是一份仅用于单元测试的虚构资金安排样本，用于校验加解密闭环与前端渲染结构。',
    loanLabel: '示例分期方案',
    prepaySourceNote: '示例专项资金冲本',
    opsHeading: '示例操作清单',
    timelineHeading: '示例办理节点',
    policyHeading: '示例提取规则',
    waysHeading: '示例后续安排',
    outOfPocketLabel: '示例账户累计实付',
    calcHeading: '48 期月供与提前还本测算',
    footerNote: '仅用于自动化测试验证。',
    mortgageNote: {
      label: '示例补充说明',
      detail: '这是一段虚构的测试说明文字，绝不代表任何真实个人财务状况。',
    },
    operations: [
      {
        id: 'op-1',
        item: '示例扣款项',
        practice: '按月自动扣款并核对账单',
        amountNote: '按期扣款',
        frequency: '每月 1 次',
      },
    ],
    timeline: [
      {
        id: 'tl-1',
        when: '第 1 阶段',
        title: '完成授信与合同签署',
        points: ['核验施工方资质', '确认分笔提款条款'],
      },
      {
        id: 'tl-2',
        when: '第 12 期',
        title: '办理一次提前还本',
        points: ['按约定提前还本以降低后续月供'],
        key: true,
      },
    ],
    policyDocTitle: '《示例地方提取管理试行办法》',
    policyNoticeDate: '示例生效口径',
    rules: [
      {
        id: 'rule-channel',
        topic: '办理渠道要求',
        detail: '按当地办事指南提前准备材料并预约办理。',
        warn: true,
      },
    ],
    postExtractionWays: [
      {
        id: 'way-1',
        title: '常规冲抵本金',
        detail: '按规定周期办理线上或线下冲抵。',
      },
    ],
    defaultParams: { ...SYNTHETIC_PARAMS },
  };
}

describe('装修资金测算引擎（纯数学通用模型）', () => {
  const result = calculateFinancePlan(SYNTHETIC_PARAMS);

  it('等额本息首阶段月供、净支出与提前还本后次阶段月供计算精确闭合', () => {
    // 240,000 元 / 年化 3.6%（月利率 0.003）/ 48 期：
    // M1 = 240000 * 0.003 * 1.003^48 / (1.003^48 - 1) = 5376.12
    expect(result.phase1Payment).toBe(5376.12);
    expect(result.phase1Net).toBe(4376.12);
    expect(result.schedule[0].payment).toBe(5376.12);
    expect(result.schedule[0].netOutlay).toBe(4376.12);
    expect(result.schedule[11].payment).toBe(5376.12);

    expect(result.actualPrepay).toBe(60000);
    expect(result.remainingAfterPrepay).toBe(Math.round((result.remainingBeforePrepay - 60000) * 100) / 100);
    expect(result.phase2Payment).toBeLessThan(result.phase1Payment);
    expect(result.monthlyDrop).toBe(Math.round((result.phase1Payment - result.phase2Payment) * 100) / 100);
    expect(result.phase2Net).toBe(Math.round((result.phase2Payment - SYNTHETIC_PARAMS.monthlySubsidy) * 100) / 100);
    expect(result.schedule[12].payment).toBe(result.phase2Payment);
    expect(result.schedule[12].netOutlay).toBe(result.phase2Net);
  });

  it('总利息、省息金额与期末本金清零精确闭合', () => {
    expect(result.interestSaved).toBeGreaterThan(0);
    expect(result.interestSaved).toBe(Math.round((result.baselineTotalInterest - result.planTotalInterest) * 100) / 100);
    expect(result.totalSubsidyApplied).toBe(48000);
    expect(result.schedule).toHaveLength(48);
    expect(result.schedule[47].remainingPrincipal).toBe(0);

    const sumPrincipal =
      Math.round(result.schedule.reduce((acc, r) => acc + r.principal + r.prepay, 0) * 100) / 100;
    expect(sumPrincipal).toBe(SYNTHETIC_PARAMS.principal);
  });

  it('关键节点包含首期、冲本期、冲本后首期、中段与末期', () => {
    expect(result.milestones.map((m) => m.month)).toEqual([1, 12, 13, 29, 48]);
  });

  it('支持零利率、零提前还本、超额补贴与一次性还清等边界场景', () => {
    const zeroRate = calculateFinancePlan({
      principal: 120000,
      annualRatePct: 0,
      termMonths: 24,
      monthlySubsidy: 0,
      prepayMonth: 0,
      prepayAmount: 0,
    });
    expect(zeroRate.phase1Payment).toBe(5000);
    expect(zeroRate.planTotalInterest).toBe(0);

    const noPrepay = calculateFinancePlan({ ...SYNTHETIC_PARAMS, prepayAmount: 0 });
    expect(noPrepay.phase2Payment).toBe(result.phase1Payment);
    expect(noPrepay.interestSaved).toBe(0);

    const highSub = calculateFinancePlan({ ...SYNTHETIC_PARAMS, monthlySubsidy: 12000 });
    expect(highSub.phase1Net).toBe(0);
    expect(highSub.phase2Net).toBe(0);

    const fullPayoff = calculateFinancePlan({ ...SYNTHETIC_PARAMS, prepayAmount: SYNTHETIC_PARAMS.principal });
    expect(fullPayoff.actualPrepay).toBe(result.remainingBeforePrepay);
    expect(fullPayoff.remainingAfterPrepay).toBe(0);
    expect(fullPayoff.phase2Payment).toBe(0);
    expect(fullPayoff.schedule[12].payment).toBe(0);
  });
});

describe('公开源码仅保留空白结构骨架（零家庭财务明文）', () => {
  it('createDefaultFinancePlan 返回空骨架且 hasFinancePlanContent 为 false', () => {
    const doc = createDefaultFinancePlan();
    expect(hasFinancePlanContent(doc)).toBe(false);
    expect(doc.lead).toBe('');
    expect(doc.loanLabel).toBe('');
    expect(doc.policyDocTitle).toBe('');
    expect(doc.policyNoticeDate).toBe('');
    expect(doc.mortgageNote).toEqual({ label: '', detail: '' });
    expect(doc.operations).toEqual([]);
    expect(doc.timeline).toEqual([]);
    expect(doc.rules).toEqual([]);
    expect(doc.postExtractionWays).toEqual([]);
    expect(doc.defaultParams).toEqual(DEFAULT_FINANCE_PARAMS);
    expect(DEFAULT_FINANCE_PARAMS).toEqual({
      principal: 100000,
      annualRatePct: 3.0,
      termMonths: 60,
      monthlySubsidy: 0,
      prepayMonth: 0,
      prepayAmount: 0,
    });
  });

  it('encryptFinanceDoc 拒绝加密空白骨架，CLI 拒绝无外部私有数据源的构建', () => {
    expect(() => encryptFinanceDoc(createDefaultFinancePlan(), 'unit-test-finance-pass-2028', { iterations: 1000 })).toThrow();

    const script = path.join(ROOT, 'scripts', 'build-finance-page.mjs');
    const outFile = path.join(os.tmpdir(), `finance-empty-test-${Date.now()}.html`);
    const res = spawnSync(process.execPath, [script, '--out', outFile], {
      encoding: 'utf8',
      env: { ...process.env, FINANCE_PASSCODE: 'unit-test-finance-pass-2028', FINANCE_PRIVATE_DATA_PATH: '' },
    });
    expect(res.status).not.toBe(0);
    expect(fs.existsSync(outFile)).toBe(false);
  });
});

describe('独立加密账本页与动态站路由安全检查', () => {
  it('encryptFinanceDoc 加解密闭环通过且输出零明文、严格 SHA-256 CSP 的单页 HTML', () => {
    const testPass = 'unit-test-finance-pass-2028';
    const doc = makeSyntheticFinanceDoc();
    expect(hasFinancePlanContent(doc)).toBe(true);
    const { envelope, html } = encryptFinanceDoc(doc, testPass, { iterations: 1000 });
    expect(envelope).toMatchObject({ v: 1, alg: 'AES-256-GCM', kdf: 'PBKDF2-SHA256', iter: 1000 });

    const decoded = JSON.parse(decryptFinanceEnvelope(envelope, testPass));
    expect(decoded.format).toBe('renovation-finance');
    expect(decoded.defaultParams).toEqual(SYNTHETIC_PARAMS);
    expect(decoded.lead).toBe(doc.lead);
    expect(() => decryptFinanceEnvelope(envelope, 'wrong-passcode-0000')).toThrow();

    const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? '';
    const hash = crypto.createHash('sha256').update(script, 'utf8').digest('base64');
    expect(html).toContain(`script-src 'sha256-${hash}'`);
    expect(html).toContain("default-src 'none'");
    expect(html).not.toMatch(/innerHTML|outerHTML|insertAdjacentHTML|document\.write|DOMParser/);
    expect(html).not.toMatch(/<script[^>]+src=/i);
    expect(html).not.toMatch(/<link[^>]+href=/i);

    for (const leaked of [
      doc.lead,
      doc.loanLabel,
      doc.policyDocTitle,
      doc.mortgageNote.detail,
      '240000',
      '60000',
      testPass,
    ]) {
      expect(html, `未加密壳页不应泄露：${leaked}`).not.toContain(leaked);
    }
  });

  it('rewrapFinanceHtml 保留原密文信封不变并重算有效 CSP 哈希', () => {
    const testPass = 'unit-test-finance-pass-2028';
    const doc = makeSyntheticFinanceDoc();
    const { envelope, html } = encryptFinanceDoc(doc, testPass, { iterations: 310_000 });
    const rewrapped = rewrapFinanceHtml(html);
    expect(rewrapped.envelope).toEqual(envelope);
    expect(JSON.parse(decryptFinanceEnvelope(rewrapped.envelope, testPass)).title).toBe(doc.title);
  });

  it('仓库内 public-pages/finance/index.html 与动态站 /finance、/finance/ 路由一致且为严格密文壳', async () => {
    const fileHtml = fs.readFileSync(path.join(ROOT, 'public-pages', 'finance', 'index.html'), 'utf8');
    const envelope = extractFinanceEnvelope(fileHtml);
    expect(envelope.alg).toBe('AES-256-GCM');
    expect(envelope.kdf).toBe('PBKDF2-SHA256');
    expect(envelope.iter).toBeGreaterThanOrEqual(310_000);

    const script = fileHtml.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? '';
    const hash = crypto.createHash('sha256').update(script, 'utf8').digest('base64');
    expect(fileHtml).toContain(`script-src 'sha256-${hash}'`);
    expect(fileHtml).toContain("default-src 'none'");
    expect(fileHtml).not.toMatch(/"(operations|timeline|policyDocTitle|mortgageNote|postExtractionWays)"\s*:/);

    const ctx = await makeHub();
    try {
      for (const route of ['/finance', '/finance/']) {
        const res = await ctx.app.request(route);
        expect(res.status, route).toBe(200);
        expect(res.headers.get('content-type')).toContain('text/html');
        expect(res.headers.get('x-robots-tag')).toContain('noindex');
        expect(await res.text()).toBe(fileHtml);
      }
    } finally {
      await ctx.cleanup();
    }
  });
});
