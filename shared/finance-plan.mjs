// @ts-check
/**
 * 家庭装修资金与还款计划：纯数学测算引擎与空白结构骨架。
 *
 * 安全红线：
 * - 公开仓库严禁写入任何真实家庭财务数字、银行/贷款产品名、公积金/房贷细节或个人时间节点；
 * - 真实家庭财务数据仅存放在仓库外的本地私有 JSON 文件中，构建加密页时通过
 *   FINANCE_PRIVATE_DATA_PATH / --content / --stdin 注入并经 AES-256-GCM 加密；
 * - calculateFinancePlan 会原样内联到加密只读站 finance/index.html，函数体内严禁包含任何私密信息或外部依赖。
 */

/** 通用占位测算参数（不含任何真实家庭财务数字） */
export const DEFAULT_FINANCE_PARAMS = {
  principal: 100000,
  annualRatePct: 3.0,
  termMonths: 60,
  monthlySubsidy: 0,
  prepayMonth: 0,
  prepayAmount: 0,
};

/**
 * 纯函数：等额本息按月测算 + 指定期数提前还本（减少月供、期限不变）。
 * 该函数自包含（不依赖外部闭包），可直接通过 toString() 内联到加密只读页。
 *
 * @param {import('./finance-plan.d.mts').FinanceCalcInput} [input]
 * @returns {import('./finance-plan.d.mts').FinanceCalcResult}
 */
export function calculateFinancePlan(input) {
  function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  function clampNum(v, fallback, min, max) {
    var n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    if (n < min) return min;
    if (n > max) return max;
    return n;
  }

  function calcMonthlyPayment(prin, monthlyRate, months) {
    if (prin <= 0 || months <= 0) return 0;
    if (monthlyRate <= 0) return prin / months;
    var factor = Math.pow(1 + monthlyRate, months);
    return (prin * monthlyRate * factor) / (factor - 1);
  }

  function runSchedule(prin, monthlyRate, term, sub, pMonth, pAmount) {
    var m1 = round2(calcMonthlyPayment(prin, monthlyRate, term));
    var bal = round2(prin);
    var curPayment = m1;
    var totalInterest = 0;
    var totalPayment = 0;
    var totalSubsidyApplied = 0;
    var totalOutOfPocket = 0;
    var actualPrepay = 0;
    var remBeforePrepay = 0;
    var remAfterPrepay = 0;
    var phase2Payment = m1;
    var months = [];

    for (var m = 1; m <= term; m++) {
      if (bal <= 0) {
        months.push({
          month: m,
          payment: 0,
          principal: 0,
          interest: 0,
          subsidy: 0,
          netOutlay: 0,
          prepay: 0,
          remainingPrincipal: 0,
          phase: m <= pMonth ? 1 : 2,
        });
        continue;
      }

      var interest = round2(bal * monthlyRate);
      var payment = curPayment;
      var principalPaid = round2(payment - interest);
      if (m === term || principalPaid >= bal) {
        principalPaid = bal;
        payment = round2(principalPaid + interest);
      }

      bal = round2(bal - principalPaid);
      if (bal < 0) bal = 0;

      var prepayThisMonth = 0;
      if (pAmount > 0 && pMonth > 0 && m === pMonth && bal > 0) {
        remBeforePrepay = bal;
        prepayThisMonth = round2(Math.min(pAmount, bal));
        actualPrepay = prepayThisMonth;
        bal = round2(bal - prepayThisMonth);
        if (bal < 0) bal = 0;
        remAfterPrepay = bal;
        var remainTerms = term - m;
        phase2Payment = bal > 0 && remainTerms > 0 ? round2(calcMonthlyPayment(bal, monthlyRate, remainTerms)) : 0;
        curPayment = phase2Payment;
      }

      var subsidyUsed = round2(Math.min(sub, payment));
      var netOutlay = round2(Math.max(0, payment - sub));

      totalInterest = round2(totalInterest + interest);
      totalPayment = round2(totalPayment + payment + prepayThisMonth);
      totalSubsidyApplied = round2(totalSubsidyApplied + subsidyUsed);
      totalOutOfPocket = round2(totalOutOfPocket + netOutlay);

      months.push({
        month: m,
        payment: payment,
        principal: principalPaid,
        interest: interest,
        subsidy: subsidyUsed,
        netOutlay: netOutlay,
        prepay: prepayThisMonth,
        remainingPrincipal: bal,
        phase: m <= pMonth ? 1 : 2,
      });
    }

    return {
      phase1Payment: m1,
      phase2Payment: pAmount > 0 && pMonth > 0 && pMonth < term ? phase2Payment : m1,
      remBeforePrepay: remBeforePrepay,
      remAfterPrepay: remAfterPrepay,
      actualPrepay: actualPrepay,
      totalInterest: totalInterest,
      totalPayment: totalPayment,
      totalSubsidyApplied: totalSubsidyApplied,
      totalOutOfPocket: totalOutOfPocket,
      months: months,
    };
  }

  var src = input && typeof input === 'object' ? input : {};
  var principal = round2(clampNum(src.principal, 100000, 10000, 10000000));
  var annualRatePct = clampNum(src.annualRatePct, 3.0, 0, 15);
  var termMonths = Math.round(clampNum(src.termMonths, 60, 6, 360));
  var monthlySubsidy = round2(clampNum(src.monthlySubsidy, 0, 0, 50000));
  var prepayMonth = Math.round(clampNum(src.prepayMonth, 0, 0, Math.max(0, termMonths - 1)));
  var prepayAmount = round2(clampNum(src.prepayAmount, 0, 0, principal));
  var monthlyRate = annualRatePct / 100 / 12;

  var baseline = runSchedule(principal, monthlyRate, termMonths, monthlySubsidy, 0, 0);
  var plan = runSchedule(principal, monthlyRate, termMonths, monthlySubsidy, prepayMonth, prepayAmount);

  var phase1Net = round2(Math.max(0, plan.phase1Payment - monthlySubsidy));
  var phase2Net = round2(Math.max(0, plan.phase2Payment - monthlySubsidy));
  var monthlyDrop = round2(Math.max(0, plan.phase1Payment - plan.phase2Payment));
  var interestSaved = round2(Math.max(0, baseline.totalInterest - plan.totalInterest));

  var milestoneIndices = [];
  function pushUnique(m) {
    if (m >= 1 && m <= termMonths && milestoneIndices.indexOf(m) === -1) milestoneIndices.push(m);
  }
  pushUnique(1);
  if (prepayMonth > 0 && prepayMonth < termMonths) {
    pushUnique(prepayMonth);
    pushUnique(prepayMonth + 1);
  }
  pushUnique(Math.round(termMonths * 0.6));
  pushUnique(termMonths);
  milestoneIndices.sort(function (a, b) {
    return a - b;
  });

  var milestones = [];
  for (var i = 0; i < milestoneIndices.length; i++) {
    milestones.push(plan.months[milestoneIndices[i] - 1]);
  }

  return {
    params: {
      principal: principal,
      annualRatePct: annualRatePct,
      termMonths: termMonths,
      monthlySubsidy: monthlySubsidy,
      prepayMonth: prepayMonth,
      prepayAmount: prepayAmount,
    },
    phase1Payment: plan.phase1Payment,
    phase1Net: phase1Net,
    phase2Payment: plan.phase2Payment,
    phase2Net: phase2Net,
    monthlyDrop: monthlyDrop,
    remainingBeforePrepay: plan.remBeforePrepay,
    remainingAfterPrepay: plan.remAfterPrepay,
    actualPrepay: plan.actualPrepay,
    baselineTotalInterest: baseline.totalInterest,
    planTotalInterest: plan.totalInterest,
    interestSaved: interestSaved,
    totalPaid: plan.totalPayment,
    totalSubsidyApplied: plan.totalSubsidyApplied,
    totalOutOfPocket: plan.totalOutOfPocket,
    milestones: milestones,
    schedule: plan.months,
  };
}

/**
 * 空白结构骨架（不含任何真实家庭财务数字或业务明细）。
 * 真实内容仅从外部私有 JSON 文件读取，绝不写入公开源码。
 *
 * @returns {import('./finance-plan.d.mts').FinancePlanDocument}
 */
export function createFinancePlanSkeleton() {
  return {
    eyebrow: '',
    title: '装修资金与还款安排',
    lead: '',
    loanLabel: '',
    prepaySourceNote: '',
    opsHeading: '操作清单',
    timelineHeading: '办理节点与签约注意',
    policyHeading: '提取规则与盘活途径',
    waysHeading: '后续新进账盘活途径',
    outOfPocketLabel: '累计实付净支出',
    calcHeading: '',
    footerNote: '',
    mortgageNote: {
      label: '',
      detail: '',
    },
    operations: [],
    timeline: [],
    policyDocTitle: '',
    policyNoticeDate: '',
    rules: [],
    postExtractionWays: [],
    defaultParams: { ...DEFAULT_FINANCE_PARAMS },
  };
}

/** 兼容导出：始终返回不含真实数据的空白结构骨架 */
export function createDefaultFinancePlan() {
  return createFinancePlanSkeleton();
}

/**
 * 判断资金方案文档是否包含有效业务内容（防止把公开空骨架误发布成线上账本）。
 *
 * @param {unknown} doc
 * @returns {boolean}
 */
export function hasFinancePlanContent(doc) {
  if (!doc || typeof doc !== 'object') return false;
  const d = /** @type {Record<string, unknown>} */ (doc);
  if (typeof d.lead === 'string' && d.lead.trim().length > 0) return true;
  for (const key of ['operations', 'timeline', 'rules', 'postExtractionWays']) {
    if (Array.isArray(d[key]) && d[key].length > 0) return true;
  }
  return false;
}
