import { useEffect, useState } from 'react';
import type { LogRecord, RecordKind, Todo, Visibility } from '../../shared/types';
import { RECORD_KINDS } from '../../shared/constants';
import { useHub } from '../hub';
import { api } from '../lib/api';
import { todayISO } from '../lib/format';
import { ConfirmButton, Empty, Icon, PrivateBadge, Section, Segmented, VisibilityToggle } from '../components/ui';
import { Timeline } from '../sections/Style';

/** 输入时只改本地，失焦再提交 */
function CommitInput({ value, onCommit, className, placeholder, multiline }: { value: string; onCommit: (v: string) => void; className?: string; placeholder?: string; multiline?: boolean }) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  const commit = () => {
    if (v !== value) onCommit(v);
  };
  return multiline ? (
    <textarea className={className} rows={2} value={v} placeholder={placeholder} onChange={(e) => setV(e.target.value)} onBlur={commit} />
  ) : (
    <input
      className={className}
      value={v}
      placeholder={placeholder}
      onChange={(e) => setV(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
      }}
    />
  );
}

function TodoItem({ t, edit, patch, remove }: { t: Todo; edit: boolean; patch: (t: Todo, p: Partial<Todo>) => Promise<void>; remove: (t: Todo) => Promise<void> }) {
return (
  <li className="flex gap-3 py-3.5">
    {edit ? (
      <button
        type="button"
        onClick={() => void patch(t, { done: !t.done })}
        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition ${t.done ? 'border-walnut bg-walnut text-paper' : 'border-stone-400 bg-white hover:border-walnut'}`}
        aria-label={t.done ? '标记为没做完' : '标记为完成'}
      >
        {t.done && <Icon name="check" className="h-4 w-4" />}
      </button>
    ) : (
      <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${t.done ? 'border-walnut bg-walnut text-paper' : 'border-sand'}`}>
        {t.done && <Icon name="check" className="h-4 w-4" />}
      </span>
    )}
    <div className="min-w-0 flex-1">
      {edit ? (
        <div className="space-y-2">
          <CommitInput className="field" value={t.title} onCommit={(v) => v.trim() && void patch(t, { title: v.trim() })} />
          <CommitInput className="field text-sm" multiline placeholder="补充说明（可选）" value={t.note} onCommit={(v) => void patch(t, { note: v })} />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <VisibilityToggle value={t.visibility} onChange={(v) => void patch(t, { visibility: v })} />
            <ConfirmButton onConfirm={() => void remove(t)}>
              <Icon name="trash" className="h-3.5 w-3.5" /> 删除
            </ConfirmButton>
          </div>
        </div>
      ) : (
        <>
          <div className={`text-[15.5px] leading-snug ${t.done ? 'text-ink-mute line-through decoration-stone-400' : 'text-ink'}`}>
            {t.title} {t.visibility === 'private' && <PrivateBadge />}
          </div>
          {t.note && <p className="mt-1 text-sm text-ink-mute">{t.note}</p>}
        </>
      )}
    </div>
  </li>
);
}

function TodoSection() {
  const { state, edit, mutate, run } = useHub();
  const [title, setTitle] = useState('');
  const [vis, setVis] = useState<Visibility>('public');
  const open = state.todos.filter((t) => !t.done);
  const done = state.todos.filter((t) => t.done);

  const patch = async (t: Todo, p: Partial<Todo>) => {
    mutate((s) => ({ ...s, todos: s.todos.map((x) => (x.id === t.id ? { ...x, ...p } : x)) }));
    const res = await run(api.patch<{ todo: Todo }>(`/api/todos/${t.id}`, p));
    mutate((s) => ({ ...s, todos: s.todos.map((x) => (x.id === t.id ? res.todo : x)) }));
  };
  const add = async () => {
    if (!title.trim()) return;
    const res = await run(api.post<{ todo: Todo }>('/api/todos', { title: title.trim(), visibility: vis }));
    mutate((s) => ({ ...s, todos: [res.todo, ...s.todos] }));
    setTitle('');
  };
  const remove = async (t: Todo) => {
    await run(api.del(`/api/todos/${t.id}`));
    mutate((s) => ({ ...s, todos: s.todos.filter((x) => x.id !== t.id) }));
  };

  return (
    <Section id="todos" eyebrow="待办" title={`还有 ${open.length} 件事`}>
      {edit && (
        <div className="card mb-6 flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
          <input
            className="field flex-1"
            value={title}
            placeholder="要做什么？"
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void add();
            }}
          />
          <div className="flex items-center justify-between gap-3">
            <VisibilityToggle value={vis} onChange={setVis} />
            <button type="button" className="btn-dark" onClick={() => void add()} disabled={!title.trim()}>
              <Icon name="plus" /> 添加
            </button>
          </div>
        </div>
      )}
      {state.todos.length === 0 ? (
        <Empty>没有待办。</Empty>
      ) : (
        <>
          <ul className="divide-y divide-sand border-y border-sand">
            {open.map((t) => (
              <TodoItem key={t.id} t={t} edit={edit} patch={patch} remove={remove} />
            ))}
          </ul>
          {done.length > 0 && (
            <details className="mt-6" open={edit}>
              <summary className="cursor-pointer text-sm text-ink-mute">已完成 {done.length} 件</summary>
              <ul className="mt-2 divide-y divide-sand">
                {done.map((t) => (
                  <TodoItem key={t.id} t={t} edit={edit} patch={patch} remove={remove} />
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </Section>
  );
}

function RecordSection() {
  const { state, edit, mutate, run } = useHub();
  const [draft, setDraft] = useState({ date: todayISO(), kind: '验房' as RecordKind, title: '', body: '', visibility: 'public' as Visibility });
  const sorted = [...state.records].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));

  const add = async () => {
    if (!draft.title.trim()) return;
    const res = await run(api.post<{ record: LogRecord }>('/api/records', { ...draft, title: draft.title.trim() }));
    mutate((s) => ({ ...s, records: [res.record, ...s.records] }));
    setDraft({ ...draft, title: '', body: '' });
  };
  const patch = async (r: LogRecord, p: Partial<LogRecord>) => {
    mutate((s) => ({ ...s, records: s.records.map((x) => (x.id === r.id ? { ...x, ...p } : x)) }));
    const res = await run(api.patch<{ record: LogRecord }>(`/api/records/${r.id}`, p));
    mutate((s) => ({ ...s, records: s.records.map((x) => (x.id === r.id ? res.record : x)) }));
  };
  const remove = async (r: LogRecord) => {
    await run(api.del(`/api/records/${r.id}`));
    mutate((s) => ({ ...s, records: s.records.filter((x) => x.id !== r.id) }));
  };

  return (
    <Section id="records" eyebrow="记录" title="验房与沟通">
      {edit && (
        <div className="card mb-8 space-y-3 p-4 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-[160px_1fr]">
            <input type="date" className="field" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
            <input className="field" placeholder="一句话说清楚这次的事" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          </div>
          <textarea className="field" rows={3} placeholder="细节：谁说了什么、看到了什么、接下来怎么办" value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <Segmented size="sm" value={draft.kind} onChange={(v) => setDraft({ ...draft, kind: v })} options={RECORD_KINDS.map((k) => ({ value: k, label: k }))} />
              <VisibilityToggle value={draft.visibility} onChange={(v) => setDraft({ ...draft, visibility: v })} />
            </div>
            <button type="button" className="btn-dark" onClick={() => void add()} disabled={!draft.title.trim()}>
              <Icon name="plus" /> 记下来
            </button>
          </div>
        </div>
      )}
      {sorted.length === 0 ? (
        <Empty>还没有记录。</Empty>
      ) : (
        <ul className="space-y-0">
          {sorted.map((r) => (
            <li key={r.id} className="grid gap-2 border-t border-sand py-5 sm:grid-cols-[140px_1fr]">
              <div className="text-sm text-ink-mute">
                <div className="tabular-nums">{r.date}</div>
                <div className="mt-0.5 text-xs text-walnut">{r.kind}</div>
              </div>
              {edit ? (
                <div className="space-y-2">
                  <CommitInput className="field" value={r.title} onCommit={(v) => v.trim() && void patch(r, { title: v.trim() })} />
                  <CommitInput className="field text-sm" multiline value={r.body} onCommit={(v) => void patch(r, { body: v })} />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <input type="date" className="field w-auto py-1 text-sm" value={r.date} onChange={(e) => e.target.value && void patch(r, { date: e.target.value })} />
                      <Segmented size="sm" value={r.kind} onChange={(v) => void patch(r, { kind: v })} options={RECORD_KINDS.map((k) => ({ value: k, label: k }))} />
                      <VisibilityToggle value={r.visibility} onChange={(v) => void patch(r, { visibility: v })} />
                    </div>
                    <ConfirmButton onConfirm={() => void remove(r)}>
                      <Icon name="trash" className="h-3.5 w-3.5" /> 删除
                    </ConfirmButton>
                  </div>
                </div>
              ) : (
                <div>
                  <h3 className="text-[16px] font-medium leading-snug">
                    {r.title} {r.visibility === 'private' && <PrivateBadge />}
                  </h3>
                  {r.body && <p className="mt-1.5 whitespace-pre-line text-[14.5px] leading-relaxed text-ink-soft">{r.body}</p>}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

export function ProgressPage() {
  const { state, edit, setSection } = useHub();
  return (
    <div className="pt-4">
      <Section id="schedule" eyebrow="时间节点" title="从收房到开工">
        <Timeline items={state.schedule} edit={edit} onChange={(v) => setSection('schedule', v)} />
      </Section>
      <TodoSection />
      <RecordSection />
    </div>
  );
}
