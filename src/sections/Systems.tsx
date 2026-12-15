import type { Budget, ComfortSystem, Milestone, RenovationBasics } from '../../shared/types';
import { ChipCheckList, Icon, LinesField, PrivateBadge, Segmented, TextField, Toggle } from '../components/ui';
import { uid } from '../lib/format';

export const DEFAULT_BASICS: RenovationBasics = {
  propertyTypes: {
    id: 'prop-type',
    label: '房屋属性',
    options: ['毛坯新房', '精装新房', '二手房'],
    selected: ['毛坯新房'],
  },
  usageTypes: {
    id: 'usage-type',
    label: '装修用途',
    options: ['长期自住', '短期过渡', '家人居住'],
    selected: ['长期自住'],
  },
  renovationRules: [
    '确认封南阳台（11.6㎡）纳入客厅公区，与完全敞开的沙发背后卧室 D 电竞区形成 63.0㎡ 南向大横厅',
    '报价核查四原则：合并综合单价、按实核量、明列不含项、合同书面锁定增项上浮上限，守住 40 万全包与 5 万机动金红线',
    '不依据营销图判断承重墙，拆改前核对原竣工图；力量房与次卧不做不可逆固定木作',
  ],
  budgetPriorities: [
    '环保与隐蔽工程（水电、防水、基层用料）',
    '机电舒适系统与系统封窗（地暖、中央空调、新风、双开间南阳台封窗）',
    '空间布局与动线合理性',
    '高频储物与家务自动化',
    '色彩、灯光与表面材质质感',
    '品牌溢价（达标前提下重实用性价比）',
  ],
};

export function SystemList({ systems, edit, onChange }: { systems: ComfortSystem[]; edit?: boolean; onChange?: (s: ComfortSystem[]) => void }) {
  if (edit && onChange) {
    const set = (i: number, patch: Partial<ComfortSystem>) => onChange(systems.map((s, j) => (j === i ? { ...s, ...patch } : s)));
    return (
      <div className="space-y-2.5">
        {systems.map((s, i) => (
          <div key={s.id} className="rounded-lg border border-sand bg-white p-2.5 space-y-2">
            <div className="flex items-center gap-2">
              <Toggle checked={s.included} onChange={(v) => set(i, { included: v })} />
              <input className="field flex-1 font-medium" value={s.label} placeholder="系统项" onChange={(e) => set(i, { label: e.target.value })} />
              <button type="button" className="btn-danger shrink-0" onClick={() => onChange(systems.filter((_, j) => j !== i))}>
                <Icon name="trash" className="h-3.5 w-3.5" />
              </button>
            </div>
            <input className="field text-xs" value={s.note} placeholder="口径与排布说明" onChange={(e) => set(i, { note: e.target.value })} />
          </div>
        ))}
        <button type="button" className="btn" onClick={() => onChange([...systems, { id: uid('s'), label: '', included: true, note: '' }])}>
          <Icon name="plus" className="h-3.5 w-3.5" /> 加一项设备
        </button>
      </div>
    );
  }
  return (
    <ul className="space-y-2">
      {systems.map((s) => (
        <li key={s.id} className="flex items-start gap-2.5 text-[13.5px]">
          <span
            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border text-[10px] ${
              s.included ? 'border-walnut bg-walnut text-white' : 'border-sand bg-white text-stone-400'
            }`}
            aria-label={s.included ? '要做' : '暂不做'}
          >
            {s.included ? '✓' : '—'}
          </span>
          <div className="min-w-0 leading-snug">
            <span className={`font-medium ${s.included ? 'text-ink' : 'text-ink-mute line-through'}`}>{s.label}</span>
            {s.note && <span className="ml-1.5 text-[12.5px] text-ink-mute">{s.note}</span>}
          </div>
        </li>
      ))}
    </ul>
  );
}

const STATUS_LABEL = { done: '已完成', doing: '当前阶段', todo: '待推进' } as const;

export function ScheduleCard({
  items,
  edit,
  onChange,
}: {
  items: Milestone[];
  edit?: boolean;
  onChange?: (m: Milestone[]) => void;
}) {
  const activeIdx = items.findIndex((m) => m.status === 'doing');
  const currentIdx = activeIdx >= 0 ? activeIdx : items.findIndex((m) => m.status === 'todo');

  if (edit && onChange) {
    const set = (i: number, patch: Partial<Milestone>) => onChange(items.map((m, j) => (j === i ? { ...m, ...patch } : m)));
    return (
      <div className="space-y-2.5">
        {items.map((m, i) => (
          <div key={m.id} className="rounded-lg border border-sand bg-white p-3 space-y-2">
            <div className="grid gap-2 sm:grid-cols-[1fr_130px]">
              <input className="field font-medium" value={m.label} placeholder="阶段名称" onChange={(e) => set(i, { label: e.target.value })} />
              <input className="field" value={m.when} placeholder="时间" onChange={(e) => set(i, { when: e.target.value })} />
            </div>
            <input className="field text-xs" value={m.note} placeholder="备注（可选）" onChange={(e) => set(i, { note: e.target.value })} />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Segmented
                size="sm"
                value={m.status}
                onChange={(v) => set(i, { status: v })}
                options={[
                  { value: 'todo', label: '待推进' },
                  { value: 'doing', label: '当前阶段' },
                  { value: 'done', label: '已完成' },
                ]}
              />
              <button type="button" className="btn-danger" onClick={() => onChange(items.filter((_, j) => j !== i))}>
                <Icon name="trash" className="h-3.5 w-3.5" /> 删除
              </button>
            </div>
          </div>
        ))}
        <button type="button" className="btn" onClick={() => onChange([...items, { id: uid('m'), label: '', when: '待定', status: 'todo', note: '' }])}>
          <Icon name="plus" className="h-3.5 w-3.5" /> 加一节点
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {/* 紧凑横向进度条 */}
      {items.length > 0 && (
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {items.map((m, i) => {
            const isCurrent = i === currentIdx;
            const isDone = m.status === 'done';
            return (
              <div key={m.id} className="flex items-center gap-1">
                <span
                  className={`whitespace-nowrap rounded-md px-2 py-0.5 text-[11.5px] font-medium ${
                    isCurrent
                      ? 'bg-walnut text-white'
                      : isDone
                        ? 'bg-moss/15 text-moss'
                        : 'border border-sand bg-white text-ink-mute'
                  }`}
                >
                  {isDone ? '✓ ' : ''}
                  {m.label}
                </span>
                {i < items.length - 1 && <span className="text-[10px] text-stone-400">→</span>}
              </div>
            );
          })}
        </div>
      )}

      <ol className="space-y-2 border-t border-sand/70 pt-2.5">
        {items.map((m, i) => {
          const isCurrent = i === currentIdx;
          return (
            <li key={m.id} className="flex items-start gap-2.5 text-[13px]">
              <span
                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                  m.status === 'done' ? 'bg-moss' : isCurrent ? 'bg-walnut ring-4 ring-walnut/15' : 'bg-sand'
                }`}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className={`font-medium ${m.status === 'done' ? 'text-ink-mute line-through' : 'text-ink'}`}>{m.label}</span>
                  <span className="text-[11.5px] tabular-nums text-walnut">{m.when}</span>
                  {isCurrent && <span className="rounded bg-walnut-wash px-1.5 py-0.2 text-[10.5px] font-medium text-walnut-deep">{STATUS_LABEL.doing}</span>}
                </div>
                {m.note && <p className="mt-0.5 text-[12.5px] leading-snug text-ink-mute">{m.note}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** 分项预算表（仅家人可见） */
export function BudgetPanel({ budget, edit, onChange }: { budget: Budget; edit?: boolean; onChange?: (b: Budget) => void }) {
  const total = budget.lines.reduce((sum, l) => sum + (typeof l.amount === 'number' ? l.amount : 0), 0);
  const rounded = Math.round(total * 100) / 100;
  const overCap = rounded > 40;

  if (edit && onChange) {
    const setLine = (i: number, patch: Partial<Budget['lines'][number]>) =>
      onChange({ ...budget, lines: budget.lines.map((l, j) => (j === i ? { ...l, ...patch } : l)) });
    return (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="总预算口径" value={budget.target} onChange={(v) => onChange({ ...budget, target: v })} />
          <TextField label="控制方式 / 上限" value={budget.ceiling} onChange={(v) => onChange({ ...budget, ceiling: v })} />
        </div>
        <TextField label="预算说明（可对设计师公开）" multiline rows={2} value={budget.publicNote} onChange={(v) => onChange({ ...budget, publicNote: v })} />
        <Toggle checked={budget.shareWithDesigner} onChange={(v) => onChange({ ...budget, shareWithDesigner: v })} label="设计师可见总预算目标与口径说明" />

        <div className="rounded-xl border border-sand bg-white p-3.5">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-[13px] font-semibold text-ink">
              分项预算明细 <PrivateBadge />
            </span>
            <span className={`text-[13px] font-semibold tabular-nums ${overCap ? 'text-rust' : 'text-walnut-deep'}`}>
              已填合计：{rounded ? `${rounded} 万元` : '—'}{overCap ? '（超出 40 万红线）' : ''}
            </span>
          </div>
          <div className="space-y-2">
            {budget.lines.map((l, i) => (
              <div key={l.id} className="grid grid-cols-[1fr_92px_auto] items-center gap-2 sm:grid-cols-[1.2fr_100px_1fr_auto]">
                <input className="field" value={l.label} placeholder="分项" onChange={(e) => setLine(i, { label: e.target.value })} />
                <input
                  className="field text-right tabular-nums"
                  inputMode="decimal"
                  placeholder="万元"
                  value={l.amount ?? ''}
                  onChange={(e) => {
                    const v = e.target.value.trim();
                    const n = Number(v);
                    setLine(i, { amount: v === '' || Number.isNaN(n) ? null : n });
                  }}
                />
                <input className="field col-span-2 sm:col-span-1" value={l.note} placeholder="备注" onChange={(e) => setLine(i, { note: e.target.value })} />
                <button type="button" className="btn-danger justify-self-end" onClick={() => onChange({ ...budget, lines: budget.lines.filter((_, j) => j !== i) })}>
                  <Icon name="trash" className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between">
            <button type="button" className="btn" onClick={() => onChange({ ...budget, lines: [...budget.lines, { id: uid('b'), label: '', amount: null, note: '' }] })}>
              <Icon name="plus" className="h-3.5 w-3.5" /> 加一分项
            </button>
            <span className="text-xs text-ink-mute">单位：万元（实时汇总校验）</span>
          </div>
          <TextField className="mt-3" label="预算内部备注（仅家人）" multiline rows={2} value={budget.privateNote} onChange={(v) => onChange({ ...budget, privateNote: v })} />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-xl border border-sand bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand bg-linen/60 px-3.5 py-2">
          <span className="flex items-center gap-2 text-[12.5px] font-semibold text-ink">
            分项预算表 <PrivateBadge />
          </span>
          <span className={`text-[12.5px] font-semibold tabular-nums ${overCap ? 'text-rust' : 'text-walnut-deep'}`}>
            已填合计：{rounded ? `${rounded} 万元` : '待分项报价'}
          </span>
        </div>
        <table className="doc-table">
          <thead>
            <tr>
              <th>分项</th>
              <th className="w-28 text-right">金额（万元）</th>
              <th>口径与备注</th>
            </tr>
          </thead>
          <tbody>
            {budget.lines.map((l) => (
              <tr key={l.id}>
                <td className="font-medium text-ink">{l.label}</td>
                <td className="text-right tabular-nums text-ink">{typeof l.amount === 'number' ? l.amount.toFixed(l.amount % 1 === 0 ? 0 : 1) : '待定'}</td>
                <td className="text-ink-mute">{l.note || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {budget.privateNote && <p className="text-[13px] leading-relaxed text-ink-mute">备注：{budget.privateNote}</p>}
      <div className="pt-1">
        <a
          href="/finance/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-sand bg-white px-3 py-1.5 text-[12.5px] font-medium text-ink-soft transition hover:border-walnut/50 hover:text-ink"
        >
          装修资金与还款安排 →
        </a>
      </div>
    </div>
  );
}

export function BudgetSummary({ budget }: { budget: { target: string; ceiling: string; note: string } }) {
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-[20px] font-semibold tabular-nums tracking-tight text-ink">{budget.target}</span>
        {budget.ceiling && <span className="text-[13px] font-medium text-walnut">{budget.ceiling}</span>}
      </div>
      {budget.note && <p className="text-[13.5px] leading-relaxed text-ink-soft">{budget.note}</p>}
    </div>
  );
}

/** 二、装修基本情况（2×2 浅底卡片网格 + 分项预算表） */
export function BasicsGrid({
  basics,
  schedule,
  budget,
  publicBudget,
  systems,
  family,
  edit,
  onChangeBasics,
  onChangeSchedule,
  onChangeBudget,
  onChangeSystems,
}: {
  basics?: RenovationBasics;
  schedule: Milestone[];
  budget?: Budget;
  publicBudget?: { target: string; ceiling: string; note: string } | null;
  systems: ComfortSystem[];
  family?: boolean;
  edit?: boolean;
  onChangeBasics?: (b: RenovationBasics) => void;
  onChangeSchedule?: (m: Milestone[]) => void;
  onChangeBudget?: (b: Budget) => void;
  onChangeSystems?: (s: ComfortSystem[]) => void;
}) {
  const b = basics ?? DEFAULT_BASICS;

  return (
    <div className="space-y-4">
      <div className={`grid gap-3.5 md:grid-cols-2 ${edit ? 'items-start' : ''}`}>
        {/* 3. 房屋属性与用途 */}
        <article id="sec-property" className="scroll-mt-20 rounded-xl border border-sand bg-tint-warm/80 p-4">
          <div className="mb-3 flex items-center gap-2">
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded bg-white px-1.5 text-[11.5px] font-semibold tabular-nums text-walnut border border-sand">
              3
            </span>
            <h3 className="text-[15px] font-semibold text-ink">房屋属性与用途</h3>
          </div>
          <div className="space-y-3.5">
            <div>
              <div className="mb-1.5 text-[12px] font-medium text-ink-mute">{b.propertyTypes.label}</div>
              <ChipCheckList
                options={b.propertyTypes.options}
                selected={b.propertyTypes.selected}
                edit={edit}
                onChange={(selected) => onChangeBasics?.({ ...b, propertyTypes: { ...b.propertyTypes, selected } })}
              />
            </div>
            <div className="border-t border-sand/70 pt-3">
              <div className="mb-1.5 text-[12px] font-medium text-ink-mute">{b.usageTypes.label}</div>
              <ChipCheckList
                options={b.usageTypes.options}
                selected={b.usageTypes.selected}
                edit={edit}
                onChange={(selected) => onChangeBasics?.({ ...b, usageTypes: { ...b.usageTypes, selected } })}
              />
            </div>
          </div>
        </article>

        {/* 4. 时间节点与当前阶段 */}
        <article id="sec-schedule" className="scroll-mt-20 rounded-xl border border-sand bg-tint-stone/80 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded bg-white px-1.5 text-[11.5px] font-semibold tabular-nums text-walnut border border-sand">
                4
              </span>
              <h3 className="text-[15px] font-semibold text-ink">时间节点与当前阶段</h3>
            </div>
            <a href="#sec-timeline" className="text-[12px] font-medium text-walnut hover:underline">
              完整时间计划表 →
            </a>
          </div>
          <ScheduleCard items={schedule} edit={edit} onChange={onChangeSchedule} />
        </article>

        {/* 5. 总预算与机电硬口径 */}
        <article id="sec-budget" className="scroll-mt-20 rounded-xl border border-sand bg-tint-sage/85 p-4">
          <div className="mb-3 flex items-center gap-2">
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded bg-white px-1.5 text-[11.5px] font-semibold tabular-nums text-walnut border border-sand">
              5
            </span>
            <h3 className="text-[15px] font-semibold text-ink">总预算与机电硬口径</h3>
          </div>
          <div className="space-y-3.5">
            {budget ? (
              <BudgetSummary budget={{ target: budget.target, ceiling: budget.ceiling, note: budget.publicNote }} />
            ) : publicBudget ? (
              <BudgetSummary budget={publicBudget} />
            ) : (
              <p className="text-[13px] text-ink-mute">预算口径未对当前视图公开。</p>
            )}
            <div className="border-t border-sand/70 pt-3">
              <div className="mb-2 text-[12px] font-medium text-ink-mute">机电与舒适系统配置</div>
              <SystemList systems={systems} edit={edit} onChange={onChangeSystems} />
            </div>
          </div>
        </article>

        {/* 6. 改造底线与预算优先级 */}
        <article id="sec-rules" className="scroll-mt-20 rounded-xl border border-sand bg-tint-clay/80 p-4">
          <div className="mb-3 flex items-center gap-2">
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded bg-white px-1.5 text-[11.5px] font-semibold tabular-nums text-walnut border border-sand">
              6
            </span>
            <h3 className="text-[15px] font-semibold text-ink">改造底线与预算优先级</h3>
          </div>
          {edit && onChangeBasics ? (
            <div className="space-y-3">
              <LinesField
                label="改造底线"
                rows={3}
                value={b.renovationRules}
                onChange={(renovationRules) => onChangeBasics({ ...b, renovationRules })}
              />
              <LinesField
                label="预算投入优先级（从高到低 1→6）"
                rows={5}
                value={b.budgetPriorities}
                onChange={(budgetPriorities) => onChangeBasics({ ...b, budgetPriorities })}
              />
            </div>
          ) : (
            <div className="space-y-3.5">
              <div>
                <div className="mb-1.5 text-[12px] font-medium text-ink-mute">改造底线</div>
                <ul className="space-y-1.5">
                  {b.renovationRules.map((r, i) => (
                    <li key={i} className="flex gap-2 text-[13.5px] leading-snug text-ink-soft">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-walnut" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="border-t border-sand/70 pt-3">
                <div className="mb-1.5 text-[12px] font-medium text-ink-mute">投入优先级（1 → {b.budgetPriorities.length}）</div>
                <ol className="space-y-1.5">
                  {b.budgetPriorities.map((p, i) => (
                    <li key={i} className="flex items-baseline gap-2 text-[13.5px] leading-snug text-ink-soft">
                      <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white border border-sand text-[11px] font-semibold tabular-nums text-walnut">
                        {i + 1}
                      </span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </article>
      </div>

      {/* 家人视角展示完整分项预算表（编辑态直接修改金额并实时校验汇总） */}
      {family && budget && <BudgetPanel budget={budget} edit={edit} onChange={onChangeBudget} />}
    </div>
  );
}
