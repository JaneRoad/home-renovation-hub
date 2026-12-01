import type { Budget, ComfortSystem } from '../../shared/types';
import { Icon, PrivateBadge, TextField, Toggle } from '../components/ui';
import { uid } from '../lib/format';

export function SystemList({ systems, edit, onChange }: { systems: ComfortSystem[]; edit?: boolean; onChange?: (s: ComfortSystem[]) => void }) {
  if (edit && onChange) {
    const set = (i: number, patch: Partial<ComfortSystem>) => onChange(systems.map((s, j) => (j === i ? { ...s, ...patch } : s)));
    return (
      <div className="space-y-3">
        {systems.map((s, i) => (
          <div key={s.id} className="card grid gap-3 p-4 sm:grid-cols-[auto_200px_1fr_auto] sm:items-start">
            <div className="pt-1 sm:pt-7">
              <Toggle checked={s.included} onChange={(v) => set(i, { included: v })} label={<span className="sm:hidden">{s.included ? '要做' : '暂不做'}</span>} />
            </div>
            <TextField label="项目" value={s.label} onChange={(v) => set(i, { label: v })} />
            <TextField label="说明" multiline rows={2} value={s.note} onChange={(v) => set(i, { note: v })} />
            <button type="button" className="btn-danger self-start sm:mt-6" onClick={() => onChange(systems.filter((_, j) => j !== i))}>
              <Icon name="trash" className="h-3.5 w-3.5" /> 删除
            </button>
          </div>
        ))}
        <button type="button" className="btn" onClick={() => onChange([...systems, { id: uid('s'), label: '', included: true, note: '' }])}>
          <Icon name="plus" /> 加一项
        </button>
      </div>
    );
  }
  return (
    <ul className="divide-y divide-sand border-y border-sand">
      {systems.map((s) => (
        <li key={s.id} className="flex gap-4 py-4">
          <span
            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${s.included ? 'bg-walnut text-paper' : 'border border-sand text-stone-400'}`}
            aria-label={s.included ? '要做' : '暂不做'}
          >
            {s.included ? <Icon name="check" className="h-3.5 w-3.5" /> : null}
          </span>
          <div className="min-w-0">
            <div className={`text-[16px] font-medium ${s.included ? 'text-ink' : 'text-ink-mute line-through decoration-stone-400'}`}>{s.label}</div>
            {s.note && <p className="mt-1 text-[14.5px] leading-relaxed text-ink-soft">{s.note}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function BudgetPanel({ budget, edit, onChange }: { budget: Budget; edit?: boolean; onChange?: (b: Budget) => void }) {
  const total = budget.lines.reduce((sum, l) => sum + (typeof l.amount === 'number' ? l.amount : 0), 0);
  if (edit && onChange) {
    const setLine = (i: number, patch: Partial<Budget['lines'][number]>) =>
      onChange({ ...budget, lines: budget.lines.map((l, j) => (j === i ? { ...l, ...patch } : l)) });
    return (
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="预算目标" value={budget.target} onChange={(v) => onChange({ ...budget, target: v })} />
          <TextField label="上限" value={budget.ceiling} onChange={(v) => onChange({ ...budget, ceiling: v })} />
        </div>
        <TextField label="给设计师的说明" multiline rows={2} value={budget.publicNote} onChange={(v) => onChange({ ...budget, publicNote: v })} />
        <Toggle checked={budget.shareWithDesigner} onChange={(v) => onChange({ ...budget, shareWithDesigner: v })} label="设计师能看到预算目标和这段说明" />
        <div className="rounded-2xl border border-walnut/20 bg-walnut-wash/50 p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-walnut-deep">
            分项与备注 <PrivateBadge />
          </div>
          <div className="space-y-2">
            {budget.lines.map((l, i) => (
              <div key={l.id} className="grid grid-cols-[1fr_96px_auto] items-center gap-2 sm:grid-cols-[1fr_110px_1fr_auto]">
                <input className="field" value={l.label} placeholder="分项" onChange={(e) => setLine(i, { label: e.target.value })} />
                <input
                  className="field text-right"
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
              <Icon name="plus" /> 加一项
            </button>
            <span className="text-sm text-ink-mute">合计 {total ? `${Math.round(total * 100) / 100} 万` : '—'}</span>
          </div>
          <TextField className="mt-4" label="自己的备注" multiline rows={2} value={budget.privateNote} onChange={(v) => onChange({ ...budget, privateNote: v })} />
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="display text-[34px] leading-none sm:text-[40px]">{budget.target}</span>
        <span className="text-[15px] text-ink-mute">{budget.ceiling}</span>
      </div>
      {budget.publicNote && <p className="max-w-2xl text-[15px] leading-relaxed text-ink-soft">{budget.publicNote}</p>}
      <div className="text-xs text-ink-mute">{budget.shareWithDesigner ? '设计师能看到上面这段预算说明。' : '这段预算说明目前不给设计师看。'}</div>
      <div className="rounded-2xl bg-walnut-wash/60 p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-sm font-medium text-walnut-deep">
            分项 <PrivateBadge />
          </span>
          <span className="text-sm text-ink-mute">已填 {total ? `${Math.round(total * 100) / 100} 万` : '—'}</span>
        </div>
        <ul className="divide-y divide-walnut/10">
          {budget.lines.map((l) => (
            <li key={l.id} className="flex items-baseline justify-between gap-4 py-2 text-[14.5px]">
              <span>
                {l.label}
                {l.note && <span className="ml-2 text-xs text-ink-mute">{l.note}</span>}
              </span>
              <span className="shrink-0 tabular-nums text-ink-soft">{typeof l.amount === 'number' ? `${l.amount} 万` : '待定'}</span>
            </li>
          ))}
        </ul>
        {budget.privateNote && <p className="mt-3 whitespace-pre-line text-sm text-ink-soft">{budget.privateNote}</p>}
      </div>
    </div>
  );
}

export function BudgetSummary({ budget }: { budget: { target: string; ceiling: string; note: string } }) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="display text-[34px] leading-none sm:text-[40px]">{budget.target}</span>
        <span className="text-[15px] text-ink-mute">{budget.ceiling}</span>
      </div>
      {budget.note && <p className="max-w-2xl text-[15px] leading-relaxed text-ink-soft">{budget.note}</p>}
    </div>
  );
}
