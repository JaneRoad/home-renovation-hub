import { useEffect, useMemo, useRef, useState } from 'react';
import type { CategoryId, FileView, LogRecord, PublicFileView, RecordKind, Todo, Visibility } from '../../shared/types';
import { CATEGORIES, RECORD_KINDS, categoryLabel } from '../../shared/constants';
import { useOptionalHub } from '../hub';
import { api, uploadFiles } from '../lib/api';
import { formatDate, formatSize, isImage, isVideo, todayISO } from '../lib/format';
import { useLightbox, type LightboxItem } from '../components/Lightbox';
import { ConfirmButton, Empty, Icon, PrivateBadge, Segmented, SubSection, TextField, VisibilityToggle } from '../components/ui';

function CommitInput({
  value,
  onCommit,
  className,
  placeholder,
  multiline,
}: {
  value: string;
  onCommit: (v: string) => void;
  className?: string;
  placeholder?: string;
  multiline?: boolean;
}) {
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

/** 14. 验房与筹备待办清单（含验房/沟通记录） */
export function AppendixTodosSection({
  todos,
  records,
  family,
  edit,
}: {
  todos: (Pick<Todo, 'id' | 'title' | 'note' | 'done'> & { visibility?: Visibility })[];
  records: (Pick<LogRecord, 'id' | 'date' | 'kind' | 'title' | 'body'> & { visibility?: Visibility; createdAt?: string })[];
  family?: boolean;
  edit?: boolean;
}) {
  const hub = useOptionalHub();
  const [title, setTitle] = useState('');
  const [vis, setVis] = useState<Visibility>('public');
  const [recDraft, setRecDraft] = useState({ date: todayISO(), kind: '验房' as RecordKind, title: '', body: '', visibility: 'public' as Visibility });

  const openTodos = todos.filter((t) => !t.done);
  const doneTodos = todos.filter((t) => t.done);
  const sortedRecords = [...records].sort((a, b) => b.date.localeCompare(a.date));

  const patchTodo = async (id: string, p: Partial<Todo>) => {
    if (!hub) return;
    hub.mutate((s) => ({ ...s, todos: s.todos.map((x) => (x.id === id ? { ...x, ...p } : x)) }));
    const res = await hub.run(api.patch<{ todo: Todo }>(`/api/todos/${id}`, p));
    hub.mutate((s) => ({ ...s, todos: s.todos.map((x) => (x.id === id ? res.todo : x)) }));
  };
  const addTodo = async () => {
    if (!hub || !title.trim()) return;
    const res = await hub.run(api.post<{ todo: Todo }>('/api/todos', { title: title.trim(), visibility: vis }));
    hub.mutate((s) => ({ ...s, todos: [res.todo, ...s.todos] }));
    setTitle('');
  };
  const removeTodo = async (id: string) => {
    if (!hub) return;
    await hub.run(api.del(`/api/todos/${id}`));
    hub.mutate((s) => ({ ...s, todos: s.todos.filter((x) => x.id !== id) }));
  };

  const addRecord = async () => {
    if (!hub || !recDraft.title.trim()) return;
    const res = await hub.run(api.post<{ record: LogRecord }>('/api/records', { ...recDraft, title: recDraft.title.trim() }));
    hub.mutate((s) => ({ ...s, records: [res.record, ...s.records] }));
    setRecDraft({ ...recDraft, title: '', body: '' });
  };
  const patchRecord = async (id: string, p: Partial<LogRecord>) => {
    if (!hub) return;
    hub.mutate((s) => ({ ...s, records: s.records.map((x) => (x.id === id ? { ...x, ...p } : x)) }));
    const res = await hub.run(api.patch<{ record: LogRecord }>(`/api/records/${id}`, p));
    hub.mutate((s) => ({ ...s, records: s.records.map((x) => (x.id === id ? res.record : x)) }));
  };
  const removeRecord = async (id: string) => {
    if (!hub) return;
    await hub.run(api.del(`/api/records/${id}`));
    hub.mutate((s) => ({ ...s, records: s.records.filter((x) => x.id !== id) }));
  };

  const renderTodoRow = (t: (typeof todos)[number]) => (
    <li key={t.id} className="flex items-start gap-2.5 py-2.5">
      {edit && family ? (
        <button
          type="button"
          onClick={() => void patchTodo(t.id, { done: !t.done })}
          className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition ${
            t.done ? 'border-moss bg-moss text-white' : 'border-stone-400 bg-white hover:border-walnut'
          }`}
          aria-label={t.done ? '标记未完成' : '标记完成'}
        >
          {t.done && <Icon name="check" className="h-3 w-3" />}
        </button>
      ) : (
        <span
          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
            t.done ? 'border-moss bg-moss text-white' : 'border-sand bg-white'
          }`}
        >
          {t.done && <Icon name="check" className="h-2.5 w-2.5" />}
        </span>
      )}
      <div className="min-w-0 flex-1">
        {edit && family ? (
          <div className="space-y-1.5">
            <CommitInput className="field py-1" value={t.title} onCommit={(v) => v.trim() && void patchTodo(t.id, { title: v.trim() })} />
            <CommitInput className="field py-1 text-xs" placeholder="备注（可选）" value={t.note} onCommit={(v) => void patchTodo(t.id, { note: v })} />
            <div className="flex flex-wrap items-center justify-between gap-2">
              {t.visibility && <VisibilityToggle value={t.visibility} onChange={(v) => void patchTodo(t.id, { visibility: v })} />}
              <ConfirmButton onConfirm={() => void removeTodo(t.id)}>
                <Icon name="trash" className="h-3.5 w-3.5" /> 删除
              </ConfirmButton>
            </div>
          </div>
        ) : (
          <>
            <div className={`text-[13.5px] leading-snug ${t.done ? 'text-ink-mute line-through' : 'text-ink'}`}>
              {t.title} {t.visibility === 'private' && <PrivateBadge />}
            </div>
            {t.note && <p className="mt-0.5 text-[12.5px] text-ink-mute">{t.note}</p>}
          </>
        )}
      </div>
    </li>
  );

  return (
    <SubSection
      id="sec-todos"
      num="18"
      title="验房与筹备待办清单"
      aside={<span className="text-xs tabular-nums text-ink-mute">待完成 {openTodos.length} · 已完成 {doneTodos.length}</span>}
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        {/* 待办 */}
        <div className="card p-4">
          <div className="mb-2.5 text-[13px] font-semibold text-ink">筹备待办</div>
          {edit && family && (
            <div className="mb-3 flex flex-col gap-2 rounded-lg border border-sand bg-paper/60 p-2.5 sm:flex-row sm:items-center">
              <input
                className="field flex-1"
                value={title}
                placeholder="新增待办事项…"
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void addTodo();
                }}
              />
              <div className="flex items-center justify-between gap-2">
                <VisibilityToggle value={vis} onChange={setVis} />
                <button type="button" className="btn-dark shrink-0" onClick={() => void addTodo()} disabled={!title.trim()}>
                  <Icon name="plus" className="h-3.5 w-3.5" /> 添加
                </button>
              </div>
            </div>
          )}
          {todos.length === 0 ? (
            <Empty>暂无待办。</Empty>
          ) : (
            <>
              <ul className="divide-y divide-sand/70">{openTodos.map(renderTodoRow)}</ul>
              {doneTodos.length > 0 && (
                <details className="mt-3 border-t border-sand/70 pt-2.5" open={edit}>
                  <summary className="cursor-pointer text-xs text-ink-mute">已完成 {doneTodos.length} 项</summary>
                  <ul className="mt-1 divide-y divide-sand/70">{doneTodos.map(renderTodoRow)}</ul>
                </details>
              )}
            </>
          )}
        </div>

        {/* 验房与沟通记录 */}
        <div className="card p-4">
          <div className="mb-2.5 text-[13px] font-semibold text-ink">验房与沟通记录</div>
          {edit && family && (
            <div className="mb-3 space-y-2 rounded-lg border border-sand bg-paper/60 p-3">
              <div className="grid gap-2 sm:grid-cols-[132px_1fr]">
                <input type="date" className="field py-1 text-xs" value={recDraft.date} onChange={(e) => setRecDraft({ ...recDraft, date: e.target.value })} />
                <input className="field py-1" placeholder="记录标题" value={recDraft.title} onChange={(e) => setRecDraft({ ...recDraft, title: e.target.value })} />
              </div>
              <textarea className="field text-xs" rows={2} placeholder="记录要点与后续跟进" value={recDraft.body} onChange={(e) => setRecDraft({ ...recDraft, body: e.target.value })} />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Segmented size="sm" value={recDraft.kind} onChange={(kind) => setRecDraft({ ...recDraft, kind })} options={RECORD_KINDS.map((k) => ({ value: k, label: k }))} />
                <div className="flex items-center gap-2">
                  <VisibilityToggle value={recDraft.visibility} onChange={(visibility) => setRecDraft({ ...recDraft, visibility })} />
                  <button type="button" className="btn-dark py-1 text-xs" onClick={() => void addRecord()} disabled={!recDraft.title.trim()}>
                    <Icon name="plus" className="h-3 w-3" /> 记录
                  </button>
                </div>
              </div>
            </div>
          )}
          {sortedRecords.length === 0 ? (
            <Empty>暂无记录。</Empty>
          ) : (
            <ul className="divide-y divide-sand/70">
              {sortedRecords.map((r) => (
                <li key={r.id} className="py-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11.5px] text-ink-mute">
                    <span className="tabular-nums">
                      {r.date} · <span className="font-medium text-walnut">{r.kind}</span>
                    </span>
                    {r.visibility === 'private' && <PrivateBadge />}
                  </div>
                  {edit && family ? (
                    <div className="mt-1.5 space-y-1.5">
                      <CommitInput className="field py-1" value={r.title} onCommit={(v) => v.trim() && void patchRecord(r.id, { title: v.trim() })} />
                      <CommitInput className="field py-1 text-xs" multiline value={r.body} onCommit={(v) => void patchRecord(r.id, { body: v })} />
                      <div className="flex items-center justify-between">
                        {r.visibility && <VisibilityToggle value={r.visibility} onChange={(v) => void patchRecord(r.id, { visibility: v })} />}
                        <ConfirmButton onConfirm={() => void removeRecord(r.id)}>
                          <Icon name="trash" className="h-3.5 w-3.5" /> 删除
                        </ConfirmButton>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="mt-0.5 text-[13.5px] font-medium text-ink">{r.title}</div>
                      {r.body && <p className="mt-1 whitespace-pre-line text-[12.5px] leading-relaxed text-ink-soft">{r.body}</p>}
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </SubSection>
  );
}

function FileTile({ file, onOpen }: { file: PublicFileView; onOpen: () => void }) {
  const kind = isImage(file.mime) ? 'image' : isVideo(file.mime) ? 'video' : 'file';
  const ext = file.name.split('.').pop()?.toUpperCase().slice(0, 4) ?? '';
  return (
    <button type="button" onClick={onOpen} className="group relative block aspect-[4/3] w-full overflow-hidden rounded-lg border border-sand bg-linen" aria-label={`打开 ${file.name}`}>
      {!file.available ? (
        <div className="flex h-full flex-col items-center justify-center gap-1 text-[11.5px] text-ink-mute">
          <Icon name="cloud" className="h-5 w-5" />
          待同步
        </div>
      ) : kind === 'image' ? (
        <img
          src={file.url}
          alt={file.name}
          loading="lazy"
          className={`h-full w-full transition duration-300 group-hover:scale-[1.03] ${file.category === '02-户型与复尺' ? 'bg-white object-contain p-1.5' : 'object-cover'}`}
        />
      ) : kind === 'video' ? (
        <div className="flex h-full items-center justify-center bg-ink text-paper">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
            <Icon name="play" className="ml-0.5 h-4 w-4" />
          </span>
        </div>
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-1.5 text-ink-mute">
          <Icon name="file" className="h-6 w-6" />
          <span className="text-[11px] tracking-wider">{ext}</span>
        </div>
      )}
    </button>
  );
}

function FileUploader({ defaultCategory }: { defaultCategory: CategoryId }) {
  const hub = useOptionalHub();
  const [category, setCategory] = useState<CategoryId>(defaultCategory);
  const def = CATEGORIES.find((c) => c.id === category)!;
  const [visibility, setVisibility] = useState<Visibility>(def.defaultVisibility);
  const [note, setNote] = useState('');
  const [progress, setProgress] = useState<number | null>(null);
  const [drag, setDrag] = useState(false);
  const mediaInput = useRef<HTMLInputElement>(null);
  const anyInput = useRef<HTMLInputElement>(null);
  const max = hub?.data.storage.maxUploadMb ?? 100;

  if (!hub) return null;

  const send = async (list: FileList | File[] | null) => {
    const files = Array.from(list ?? []);
    if (!files.length) return;
    const tooBig = files.find((f) => f.size > max * 1024 * 1024);
    if (tooBig) {
      hub.toast(`“${tooBig.name}”超过 ${max} MB，无法上传`);
      return;
    }
    const form = new FormData();
    form.append('category', category);
    form.append('visibility', visibility);
    form.append('note', note);
    for (const f of files) form.append('files', f, f.name);
    setProgress(0);
    try {
      const res = await uploadFiles(form, setProgress);
      hub.mutate((s) => ({ ...s, files: [...s.files, ...res.files] }));
      hub.toast(`已上传 ${res.files.length} 个文件`);
      setNote('');
    } catch (err) {
      hub.toast(err instanceof Error ? err.message : '上传失败');
    } finally {
      setProgress(null);
      if (mediaInput.current) mediaInput.current.value = '';
      if (anyInput.current) anyInput.current.value = '';
    }
  };

  return (
    <div
      className={`mb-4 rounded-xl border border-dashed p-3.5 transition ${drag ? 'border-walnut bg-walnut-wash/60' : 'border-sand bg-white'}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        void send(e.dataTransfer.files);
      }}
    >
      <div className="grid gap-2.5 sm:grid-cols-[1fr_auto] sm:items-end">
        <label className="block">
          <span className="field-label">归档目录</span>
          <select
            className="field"
            value={category}
            onChange={(e) => {
              const c = e.target.value as CategoryId;
              setCategory(c);
              setVisibility(CATEGORIES.find((x) => x.id === c)!.defaultVisibility);
            }}
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.id}（{c.defaultVisibility === 'private' ? '默认私密' : '默认公开'}）
              </option>
            ))}
          </select>
        </label>
        <div>
          <span className="field-label">可见范围</span>
          <VisibilityToggle value={visibility} onChange={setVisibility} publicLabel="公开" privateLabel="私密" />
        </div>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <input className="field flex-1 min-w-[180px]" placeholder="备注（可选）" value={note} onChange={(e) => setNote(e.target.value)} />
        <button type="button" className="btn-dark" onClick={() => mediaInput.current?.click()} disabled={progress !== null}>
          <Icon name="camera" className="h-3.5 w-3.5" /> 图片 / 视频
        </button>
        <button type="button" className="btn" onClick={() => anyInput.current?.click()} disabled={progress !== null}>
          <Icon name="upload" className="h-3.5 w-3.5" /> 选择文件
        </button>
      </div>
      <input ref={mediaInput} type="file" accept="image/*,video/*" multiple hidden onChange={(e) => void send(e.target.files)} />
      <input ref={anyInput} type="file" multiple hidden onChange={(e) => void send(e.target.files)} />
      {progress !== null && (
        <div className="mt-2.5">
          <div className="h-1.5 overflow-hidden rounded-full bg-sand">
            <div className="h-full bg-walnut transition-all" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
          <div className="mt-1 text-xs text-ink-mute">{progress < 1 ? `上传中 ${Math.round(progress * 100)}%` : '正在保存…'}</div>
        </div>
      )}
    </div>
  );
}

/** 15. 图纸与资料柜 */
export function AppendixFilesSection({
  files,
  family,
  edit,
}: {
  files: (PublicFileView & { visibility?: Visibility })[];
  family?: boolean;
  edit?: boolean;
}) {
  const hub = useOptionalHub();
  const [filter, setFilter] = useState<CategoryId | 'all'>('all');
  const { open } = useLightbox();

  const counts = useMemo(
    () => Object.fromEntries(CATEGORIES.map((c) => [c.id, files.filter((f) => f.category === c.id).length])),
    [files],
  );
  const shown = CATEGORIES.filter((c) => filter === 'all' || c.id === filter);

  const openFile = (file: PublicFileView, group: PublicFileView[]) => {
    if (!file.available) return;
    if (isImage(file.mime) || isVideo(file.mime)) {
      const items: LightboxItem[] = group
        .filter((f) => f.available && (isImage(f.mime) || isVideo(f.mime)))
        .map((f) => ({
          kind: isVideo(f.mime) ? 'video' : 'image',
          src: f.url,
          caption: f.note ? `${f.name} · ${f.note}` : f.name,
          downloadUrl: `${f.url}?download=1`,
        }));
      open(items, Math.max(0, items.findIndex((i) => i.src === file.url)));
    } else {
      window.open(file.url, '_blank', 'noopener');
    }
  };

  const patchFile = async (id: string, p: { name?: string; note?: string; visibility?: Visibility }) => {
    if (!hub) return;
    const res = await hub.run(api.patch<{ file: FileView }>(`/api/files/${id}`, p));
    hub.mutate((s) => ({ ...s, files: s.files.map((f) => (f.id === id ? res.file : f)) }));
  };

  const removeFile = async (id: string) => {
    if (!hub) return;
    await hub.run(api.del(`/api/files/${id}`));
    hub.mutate((s) => ({
      ...s,
      files: s.files.filter((f) => f.id !== id),
      siteNotes: s.siteNotes.map((n) => (n.fileId === id ? { ...n, fileId: null } : n)),
    }));
  };

  return (
    <SubSection
      id="sec-files"
      num="19"
      title="图纸与资料柜"
      aside={<span className="text-xs tabular-nums text-ink-mute">共 {files.length} 个文件</span>}
    >
      {edit && family && <FileUploader defaultCategory={filter === 'all' ? '03-现场与验房实拍' : filter} />}

      <div className="no-scrollbar mb-4 flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`shrink-0 rounded-lg border px-2.5 py-1 text-[12px] font-medium transition ${
            filter === 'all' ? 'border-ink bg-ink text-paper' : 'border-sand bg-white text-ink-soft hover:border-stone-400'
          }`}
        >
          全部 {files.length}
        </button>
        {CATEGORIES.map((c) => {
          if (!family && counts[c.id] === 0) return null;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setFilter(c.id)}
              className={`shrink-0 rounded-lg border px-2.5 py-1 text-[12px] font-medium transition ${
                filter === c.id ? 'border-ink bg-ink text-paper' : 'border-sand bg-white text-ink-soft hover:border-stone-400'
              }`}
            >
              {c.label} {counts[c.id]}
            </button>
          );
        })}
      </div>

      <div className="space-y-6">
        {shown.map((c) => {
          const group = files.filter((f) => f.category === c.id);
          if (filter === 'all' && group.length === 0 && !edit) return null;
          return (
            <div key={c.id} className="rounded-xl border border-sand bg-white p-4">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-sand/70 pb-2">
                <h4 className="flex items-center gap-2 text-[14px] font-semibold text-ink">
                  <span className="tabular-nums text-xs text-walnut">{c.id.slice(0, 2)}</span>
                  {categoryLabel(c.id)}
                  {family && c.defaultVisibility === 'private' && <PrivateBadge label="默认私密" />}
                </h4>
                <span className="text-[11.5px] text-ink-mute">{c.hint}</span>
              </div>
              {group.length === 0 ? (
                <Empty>该目录下暂无文件。</Empty>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {group.map((f) => (
                    <div key={f.id} className="flex flex-col">
                      <FileTile file={f} onOpen={() => openFile(f, group)} />
                      {edit && family ? (
                        <div className="mt-2 space-y-1.5">
                          <CommitInput className="field py-1 text-xs" value={f.name} onCommit={(v) => v.trim() && void patchFile(f.id, { name: v.trim() })} />
                          <CommitInput className="field py-1 text-xs" multiline placeholder="备注" value={f.note} onCommit={(v) => void patchFile(f.id, { note: v })} />
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            {f.visibility && <VisibilityToggle value={f.visibility} onChange={(v) => void patchFile(f.id, { visibility: v })} publicLabel="公开" privateLabel="私密" />}
                            <ConfirmButton onConfirm={() => void removeFile(f.id)}>
                              <Icon name="trash" className="h-3 w-3" />
                            </ConfirmButton>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-2 px-0.5">
                          <div className="line-clamp-2 text-[12.5px] font-medium leading-snug text-ink">{f.name}</div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] tabular-nums text-ink-mute">
                            <span>{formatSize(f.size)}</span>
                            <span>{formatDate(f.createdAt)}</span>
                            {f.visibility === 'private' && <PrivateBadge label="私密" />}
                            <a href={`${f.url}?download=1`} className="ml-auto inline-flex items-center gap-0.5 text-walnut hover:underline">
                              <Icon name="download" className="h-3 w-3" /> 下载
                            </a>
                          </div>
                          {f.note && <p className="mt-1 line-clamp-2 text-[11.5px] leading-snug text-ink-mute">{f.note}</p>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </SubSection>
  );
}

/** 仅家人可见的私密备忘卡 */
export function PrivateMemoCard({
  value,
  edit,
  onChange,
}: {
  value: string;
  edit?: boolean;
  onChange?: (v: string) => void;
}) {
  if (!edit && !value.trim()) return null;
  return (
    <div className="rounded-xl border border-sand bg-tint-warm/70 p-4">
      <div className="mb-2 flex items-center gap-2 text-[13.5px] font-semibold text-ink">
        内部备忘 <PrivateBadge />
      </div>
      {edit && onChange ? (
        <TextField
          multiline
          rows={4}
          value={value}
          onChange={onChange}
          placeholder="记录内部沟通要点、比价印象等，不会向设计师或公开只读页展示。"
        />
      ) : (
        <p className="whitespace-pre-line text-[13.5px] leading-relaxed text-ink-soft">{value}</p>
      )}
    </div>
  );
}
