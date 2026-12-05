import { useMemo } from 'react';
import type { TimelinePhase, TimelinePhaseStatus, TimelinePlan } from '../../shared/types';
import {
  computeTimelineSchedule,
  createDefaultTimeline,
  DEFAULT_CONSTRUCTION_START_DATE,
  DEFAULT_KEY_HANDOVER_DATE,
  TIMELINE_STATUS_LABELS,
} from '../../shared/timeline.mjs';
import { Icon, Segmented, SubSection } from '../components/ui';

const STATUS_OPTIONS: { value: TimelinePhaseStatus; label: string }[] = [
  { value: 'todo', label: TIMELINE_STATUS_LABELS.todo },
  { value: 'doing', label: TIMELINE_STATUS_LABELS.doing },
  { value: 'done', label: TIMELINE_STATUS_LABELS.done },
  { value: 'verify', label: TIMELINE_STATUS_LABELS.verify },
];

function StatusPill({ status }: { status: TimelinePhaseStatus }) {
  const cls =
    status === 'doing'
      ? 'bg-walnut text-white border-walnut'
      : status === 'done'
        ? 'bg-moss/15 text-moss border-transparent'
        : status === 'verify'
          ? 'bg-avoid-bg text-avoid-ink border-avoid-border'
          : 'bg-white text-ink-mute border-sand';
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11.5px] font-medium ${cls}`}>
      {status === 'done' && <Icon name="check" className="mr-1 h-3 w-3" />}
      {TIMELINE_STATUS_LABELS[status]}
    </span>
  );
}

const ALERT_TINTS = [
  'border-sand bg-tint-warm/80',
  'border-sand bg-tint-stone/80',
  'border-sand bg-tint-clay/80',
  'border-avoid-border bg-avoid-bg/75',
];

export function TimelineSection({
  timeline,
  edit,
  onChange,
}: {
  timeline?: TimelinePlan;
  edit?: boolean;
  onChange?: (next: TimelinePlan) => void;
}) {
  const plan = useMemo(() => (timeline && timeline.phases.length > 0 ? timeline : createDefaultTimeline()), [timeline]);
  const computed = useMemo(() => computeTimelineSchedule(plan), [plan]);

  const canEdit = !!(edit && onChange);
  const datesModified =
    plan.keyHandoverDate !== DEFAULT_KEY_HANDOVER_DATE || plan.constructionStartDate !== DEFAULT_CONSTRUCTION_START_DATE;

  const updatePlan = (patch: Partial<TimelinePlan>) => {
    if (!onChange) return;
    onChange({ ...plan, ...patch });
  };

  const updatePhase = (phaseId: string, patch: Partial<TimelinePhase>) => {
    if (!onChange) return;
    onChange({
      ...plan,
      phases: plan.phases.map((p) => (p.id === phaseId ? { ...p, ...patch } : p)),
    });
  };

  const toggleChecklistItem = (phaseId: string, itemId: string) => {
    if (!onChange) return;
    onChange({
      ...plan,
      phases: plan.phases.map((p) =>
        p.id === phaseId
          ? {
              ...p,
              checklist: p.checklist.map((item) => (item.id === itemId ? { ...item, done: !item.done } : item)),
            }
          : p,
      ),
    });
  };

  return (
    <div className="space-y-7">
      {/* 16. 进度总览与前置卡点 */}
      <SubSection
        id="sec-timeline-overview"
        num="16"
        title="进度总览与前置卡点"
        aside={
          <span className="text-xs tabular-nums text-ink-mute">
            已完成 {computed.doneItems} / {computed.totalItems} 项（{computed.progressPercent}%）
          </span>
        }
      >
        <div className="space-y-4">
          {/* 全周期总览卡 */}
          <div className="rounded-xl border border-sand bg-white p-4 shadow-card sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] font-medium uppercase tracking-label text-walnut">当前推进阶段</div>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span className="text-[16px] font-semibold tracking-tight text-ink">{computed.currentPhaseTitle}</span>
                  <StatusPill status={computed.currentPhaseStatus} />
                </div>
              </div>
              <div className="text-left sm:text-right">
                <div className="text-[13px] font-semibold tabular-nums text-walnut-deep">
                  已完成 {computed.doneItems} / {computed.totalItems} 项
                </div>
                <div className="mt-0.5 text-[12px] tabular-nums text-ink-mute">
                  总进度 {computed.progressPercent}% · 完结阶段 {computed.completedPhases} / {computed.totalPhases}
                </div>
              </div>
            </div>

            {/* 细线进度条 */}
            <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-linen" role="progressbar" aria-valuenow={computed.progressPercent} aria-valuemin={0} aria-valuemax={100}>
              <div
                className="h-full rounded-full bg-walnut transition-all duration-300"
                style={{ width: `${Math.max(computed.progressPercent, computed.doneItems > 0 ? 3 : 0)}%` }}
              />
            </div>

            {/* 基准日期与预计入住联动栏 */}
            <div className="mt-4 grid gap-px overflow-hidden rounded-xl border border-sand bg-sand sm:grid-cols-3">
              <div className="bg-paper/75 px-3.5 py-3">
                <div className="text-[11.5px] font-medium text-ink-mute">预计拿钥匙日期</div>
                {canEdit ? (
                  <input
                    type="date"
                    aria-label="预计拿钥匙日期"
                    className="field mt-1.5 py-1 text-[13.5px] font-medium tabular-nums"
                    value={plan.keyHandoverDate}
                    onChange={(e) => {
                      if (e.target.value) updatePlan({ keyHandoverDate: e.target.value });
                    }}
                  />
                ) : (
                  <div className="mt-1 text-[16px] font-semibold tabular-nums text-ink">{computed.keyHandoverLabel}</div>
                )}
                <p className="mt-1 text-[11.5px] leading-snug text-ink-mute">{plan.keyHandoverNote}</p>
              </div>

              <div className="bg-paper/75 px-3.5 py-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-medium text-ink-mute">计划正式开工日期</span>
                  {canEdit && datesModified && (
                    <button
                      type="button"
                      className="text-[11px] font-medium text-walnut hover:underline"
                      onClick={() =>
                        updatePlan({
                          keyHandoverDate: DEFAULT_KEY_HANDOVER_DATE,
                          constructionStartDate: DEFAULT_CONSTRUCTION_START_DATE,
                        })
                      }
                    >
                      恢复默认
                    </button>
                  )}
                </div>
                {canEdit ? (
                  <input
                    type="date"
                    aria-label="计划正式开工日期"
                    className="field mt-1.5 py-1 text-[13.5px] font-medium tabular-nums"
                    value={plan.constructionStartDate}
                    onChange={(e) => {
                      if (e.target.value) updatePlan({ constructionStartDate: e.target.value });
                    }}
                  />
                ) : (
                  <div className="mt-1 text-[16px] font-semibold tabular-nums text-walnut-deep">{computed.constructionStartLabel}</div>
                )}
                <p className="mt-1 text-[11.5px] leading-snug text-ink-mute">{plan.constructionStartNote}</p>
              </div>

              <div className="bg-tint-warm/80 px-3.5 py-3">
                <div className="text-[11.5px] font-medium text-ink-mute">预计入住目标</div>
                <div className="mt-1 text-[16px] font-semibold tabular-nums text-ink">{computed.estimatedMoveInLabel}</div>
                <p className="mt-1 text-[11.5px] leading-snug tabular-nums text-ink-mute">
                  顺推收官约 {computed.estimatedMoveInDate.replace(/-/g, '.')}
                  {computed.rainAlertPhaseIds.length > 0 && (
                    <span className="ml-1.5 text-avoid-ink">· {computed.rainAlertPhaseIds.length} 阶段跨梅雨期</span>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* 4 条前置卡点预警 */}
          <div className="grid gap-3 sm:grid-cols-2">
            {plan.leadAlerts.map((alert, idx) => {
              const isRainCard = idx === 3 || alert.id === 'alert-rain';
              return (
                <article
                  key={alert.id}
                  className={`rounded-xl border px-4 py-3.5 ${ALERT_TINTS[idx % ALERT_TINTS.length]}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex h-5 min-w-[22px] items-center justify-center rounded border px-1 text-[11px] font-semibold tabular-nums ${
                          isRainCard
                            ? 'border-avoid-border bg-white text-avoid-ink'
                            : 'border-sand bg-white text-walnut'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      <h4 className={`text-[13.5px] font-semibold ${isRainCard ? 'text-avoid-ink' : 'text-ink'}`}>
                        {alert.title}
                      </h4>
                    </div>
                    {alert.tag && (
                      <span
                        className={`shrink-0 rounded border px-1.5 py-0.5 text-[10.5px] font-medium tabular-nums ${
                          isRainCard
                            ? 'border-avoid-border bg-white text-avoid-ink'
                            : 'border-sand bg-white/90 text-walnut'
                        }`}
                      >
                        {alert.tag}
                      </span>
                    )}
                  </div>
                  <p className={`mt-2 text-[12.5px] leading-relaxed ${isRainCard ? 'text-avoid-ink/90' : 'text-ink-soft'}`}>
                    {alert.detail}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </SubSection>

      {/* 17. 八阶段执行时间轴 */}
      <SubSection
        id="sec-timeline-phases"
        num="17"
        title="八阶段执行时间轴"
        aside={
          <span className="text-xs text-ink-mute">
            {canEdit ? '修改状态、勾选清单或填写备注后自动保存' : '按开工基准日自动顺推，梅雨期（06.08–07.08）自动预警'}
          </span>
        }
      >
        <div className="relative space-y-4 sm:pl-7">
          <div className="pointer-events-none absolute bottom-4 left-[9px] top-4 hidden w-px bg-sand sm:block" aria-hidden />

          {computed.phases.map((phase, idx) => {
            const showHolidayBefore =
              phase.anchor === 'post-start' &&
              (idx === 0 || computed.phases[idx - 1].anchor !== 'post-start');
            const isDoing = phase.status === 'doing';
            const isDone = phase.status === 'done';
            const isVerify = phase.status === 'verify';
            const allChecked = phase.checklistTotal > 0 && phase.checklistDone === phase.checklistTotal;

            return (
              <div key={phase.id} className="space-y-4">
                {showHolidayBefore && (
                  <div className="relative rounded-xl border border-dashed border-walnut/45 bg-walnut-wash/55 px-4 py-2.5">
                    <span
                      className="hidden sm:block absolute -left-[24px] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full border border-walnut bg-walnut-wash"
                      aria-hidden
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-walnut/15 px-2 py-0.5 text-[11.5px] font-semibold text-walnut-deep">
                          {plan.holidayBreak.label}
                        </span>
                        <span className="text-[13px] font-semibold tabular-nums text-walnut-deep">
                          {computed.holidayBreakRangeLabel}
                        </span>
                      </div>
                      <span className="text-[12.5px] text-ink-soft">{plan.holidayBreak.note}</span>
                    </div>
                  </div>
                )}

                <div className="relative">
                  {/* 左侧时间轴圆点 */}
                  <span
                    className={`hidden sm:flex absolute -left-[28px] top-3.5 z-10 h-5 w-5 items-center justify-center rounded-full border text-[10.5px] font-semibold tabular-nums ${
                      isDone
                        ? 'border-moss bg-moss text-white'
                        : isDoing
                          ? 'border-walnut bg-walnut text-white ring-4 ring-walnut/15'
                          : isVerify
                            ? 'border-avoid-ink bg-avoid-bg text-avoid-ink'
                            : 'border-sand bg-paper text-ink-mute'
                    }`}
                    aria-hidden
                  >
                    {isDone ? '✓' : isVerify ? '!' : phase.order}
                  </span>

                  <article
                    data-phase-id={phase.id}
                    className={`overflow-hidden rounded-xl border bg-white shadow-card ${
                      isDoing ? 'border-walnut/50' : 'border-sand'
                    }`}
                  >

                  {/* 阶段卡片头部 */}
                  <header
                    className={`flex flex-wrap items-center justify-between gap-2.5 border-b border-sand/80 px-4 py-3 ${
                      isDoing ? 'bg-walnut-wash/45' : 'bg-linen/50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                        <span className="text-[11.5px] font-semibold tabular-nums text-walnut">阶段 {phase.order}</span>
                        <h4 className="text-[14.5px] font-semibold text-ink">{phase.title}</h4>
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-ink-mute">
                        <span className="font-medium tabular-nums text-walnut-deep">{phase.dateRangeLabel}</span>
                        {phase.durationLabel && <span>· {phase.durationLabel}</span>}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {phase.overlapsPlumRain && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-avoid-border bg-avoid-bg px-2 py-0.5 text-[11px] font-medium text-avoid-ink">
                          <Icon name="alert" className="h-3 w-3 shrink-0" />
                          江南梅雨高湿控湿提醒（{phase.plumRainWindow}）
                        </span>
                      )}
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-medium tabular-nums ${
                          allChecked
                            ? 'border-moss/30 bg-moss/10 text-moss'
                            : 'border-sand bg-white text-ink-mute'
                        }`}
                      >
                        清单 {phase.checklistDone} / {phase.checklistTotal}
                      </span>
                      {canEdit ? (
                        <Segmented
                          size="sm"
                          ariaLabel={`阶段 ${phase.order} 状态`}
                          value={phase.status}
                          onChange={(status) => updatePhase(phase.id, { status })}
                          options={STATUS_OPTIONS}
                        />
                      ) : (
                        <StatusPill status={phase.status} />
                      )}
                    </div>
                  </header>

                  {/* 阶段卡片主体 */}
                  <div className="space-y-3 px-4 py-3.5">
                    {/* 核心目标 / 关注点 / 交付节点 */}
                    <div className="grid gap-2.5 rounded-lg border border-sand/75 bg-tint-warm/55 px-3 py-2.5 text-[12.5px] sm:grid-cols-3">
                      <div>
                        <div className="text-[11px] font-medium text-ink-mute">核心目标</div>
                        <div className="mt-0.5 leading-snug text-ink">{phase.goal}</div>
                      </div>
                      <div className="sm:border-l sm:border-sand/70 sm:pl-2.5">
                        <div className="text-[11px] font-medium text-ink-mute">关注重点</div>
                        <div className="mt-0.5 leading-snug text-ink-soft">{phase.focus}</div>
                      </div>
                      <div className="sm:border-l sm:border-sand/70 sm:pl-2.5">
                        <div className="text-[11px] font-medium text-ink-mute">交付节点</div>
                        <div className="mt-0.5 leading-snug font-medium text-walnut-deep">{phase.deliverable}</div>
                      </div>
                    </div>

                    {/* 必做事项清单 */}
                    <div>
                      <div className="mb-1.5 text-[11.5px] font-medium text-ink-mute">必做事项</div>
                      <ul className="space-y-1.5">
                        {phase.checklist.map((item) => (
                          <li key={item.id}>
                            {canEdit ? (
                              <button
                                type="button"
                                role="checkbox"
                                aria-checked={item.done}
                                onClick={() => toggleChecklistItem(phase.id, item.id)}
                                className="group flex w-full items-start gap-2.5 rounded-lg px-2 py-1.5 text-left transition hover:bg-linen/75"
                              >
                                <span
                                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition ${
                                    item.done
                                      ? 'border-moss bg-moss text-white'
                                      : 'border-stone-400 bg-white group-hover:border-walnut'
                                  }`}
                                >
                                  {item.done && <Icon name="check" className="h-2.5 w-2.5" />}
                                </span>
                                <span
                                  className={`text-[13px] leading-relaxed ${
                                    item.done ? 'text-ink-mute line-through' : 'text-ink-soft group-hover:text-ink'
                                  }`}
                                >
                                  {item.text}
                                </span>
                              </button>
                            ) : (
                              <div className="flex items-start gap-2.5 py-0.5">
                                <span
                                  className={`mt-1 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border ${
                                    item.done ? 'border-moss bg-moss text-white' : 'border-sand bg-white'
                                  }`}
                                >
                                  {item.done && <Icon name="check" className="h-2.5 w-2.5" />}
                                </span>
                                <span
                                  className={`text-[13px] leading-relaxed ${
                                    item.done ? 'text-ink-mute line-through' : 'text-ink-soft'
                                  }`}
                                >
                                  {item.text}
                                </span>
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* 阶段备注 */}
                    {canEdit ? (
                      <label className="block border-t border-sand/70 pt-2.5">
                        <span className="field-label">阶段备注</span>
                        <textarea
                          className="field resize-y text-[12.5px]"
                          rows={2}
                          value={phase.note}
                          placeholder="记录本阶段推进情况、复尺偏差或待跟进事项…"
                          onChange={(e) => updatePhase(phase.id, { note: e.target.value })}
                        />
                      </label>
                    ) : (
                      phase.note.trim() && (
                        <div className="rounded-lg border-l-2 border-walnut/45 bg-paper px-3 py-2 text-[12.5px] leading-relaxed text-ink-soft">
                          <span className="font-medium text-walnut-deep">阶段备注：</span>
                          {phase.note}
                        </div>
                      )
                    )}
                  </div>
                </article>
                </div>
              </div>
            );
          })}
        </div>
      </SubSection>
    </div>
  );
}
