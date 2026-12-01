import { useState } from 'react';
import type { PublicFileView, Milestone, SiteNote, StyleBrief } from '../../shared/types';
import { useLightbox } from '../components/Lightbox';
import { fileThumbUrl } from '../components/Media';
import { Icon, LinesField, Segmented, TextField, Toggle } from '../components/ui';
import { uid } from '../lib/format';

export function StyleBlock({ style, edit, onChange }: { style: StyleBrief; edit?: boolean; onChange?: (s: StyleBrief) => void }) {
  // 宠物条目只在已经写过时才出现（打开页面时定下来，编辑中清空也不会让输入框突然消失）
  const [showPets] = useState(() => style.catFriendly.length > 0);
  if (edit && onChange) {
    return (
      <div className="space-y-5">
        <TextField label="整体感觉" multiline rows={3} value={style.summary} onChange={(v) => onChange({ ...style, summary: v })} />
        <div>
          <span className="field-label">配色</span>
          <div className="flex flex-wrap gap-3">
            {style.palette.map((p, i) => (
              <div key={i} className="flex items-center gap-2 rounded-full border border-sand bg-white py-1 pl-1 pr-2">
                <input
                  type="color"
                  value={p.hex}
                  onChange={(e) => onChange({ ...style, palette: style.palette.map((x, j) => (j === i ? { ...x, hex: e.target.value.toUpperCase() } : x)) })}
                  className="h-8 w-8 cursor-pointer rounded-full border-0 bg-transparent p-0"
                  aria-label={`${p.name} 颜色`}
                />
                <input
                  className="w-20 bg-transparent text-sm outline-none"
                  value={p.name}
                  onChange={(e) => onChange({ ...style, palette: style.palette.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })}
                />
                <button type="button" className="text-stone-400 hover:text-rust" onClick={() => onChange({ ...style, palette: style.palette.filter((_, j) => j !== i) })} aria-label="删除颜色">
                  <Icon name="close" className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            <button type="button" className="btn" onClick={() => onChange({ ...style, palette: [...style.palette, { name: '新颜色', hex: '#CCCCCC' }] })}>
              <Icon name="plus" /> 颜色
            </button>
          </div>
        </div>
        <LinesField label="材质" value={style.materials} onChange={(v) => onChange({ ...style, materials: v })} />
        <TextField label="灯光" multiline rows={2} value={style.lighting} onChange={(v) => onChange({ ...style, lighting: v })} />
        <div className={`grid gap-5 ${showPets ? 'sm:grid-cols-2' : ''}`}>
          <LinesField label="家务省力" value={style.housework} onChange={(v) => onChange({ ...style, housework: v })} />
          {showPets && (
            <LinesField label="宠物友好" hint="一行一条，清空后不再显示" value={style.catFriendly} onChange={(v) => onChange({ ...style, catFriendly: v })} />
          )}
        </div>
      </div>
    );
  }
  const List = ({ title, items }: { title: string; items: string[] }) =>
    items.length === 0 ? null : (
    <div>
      <h3 className="mb-2 text-sm font-medium text-ink">{title}</h3>
      <ul className="space-y-1.5">
        {items.map((m, i) => (
          <li key={i} className="relative pl-4 text-[14.5px] leading-relaxed text-ink-soft before:absolute before:left-0 before:top-[0.8em] before:h-px before:w-2 before:bg-walnut-light">
            {m}
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <div className="space-y-10">
      <p className="max-w-3xl font-serif text-[19px] leading-[1.9] text-ink sm:text-[21px]">{style.summary}</p>
      <div className="grid grid-cols-5 gap-2 sm:gap-3">
        {style.palette.map((p) => (
          <div key={p.name + p.hex}>
            <div className="aspect-[3/4] rounded-xl border border-black/5 sm:aspect-[4/5]" style={{ background: p.hex }} />
            <div className="mt-2 text-[13px] text-ink">{p.name}</div>
            <div className="text-[11px] uppercase tracking-wider text-ink-mute">{p.hex}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-8 sm:grid-cols-2">
        <List title="材质" items={style.materials} />
        {style.lighting.trim() && (
          <div>
            <h3 className="mb-2 text-sm font-medium text-ink">灯光</h3>
            <p className="text-[14.5px] leading-relaxed text-ink-soft">{style.lighting}</p>
          </div>
        )}
        <List title="家务省力" items={style.housework} />
        {style.catFriendly.length > 0 && <List title="宠物友好" items={style.catFriendly} />}
      </div>
    </div>
  );
}

export function SiteNoteList({ notes, files, edit, onChange }: { notes: SiteNote[]; files: PublicFileView[]; edit?: boolean; onChange?: (n: SiteNote[]) => void }) {
  const { open } = useLightbox();
  const images = files.filter((f) => f.mime.startsWith('image/') && f.available);
  if (edit && onChange) {
    const set = (i: number, patch: Partial<SiteNote>) => onChange(notes.map((n, j) => (j === i ? { ...n, ...patch } : n)));
    return (
      <div className="space-y-4">
        {notes.map((n, i) => (
          <div key={n.id} className="card space-y-3 p-4">
            <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
              <TextField label="标题" value={n.title} onChange={(v) => set(i, { title: v })} />
              <TextField label="视频时间" value={n.time} onChange={(v) => set(i, { time: v })} />
            </div>
            <TextField label="看到了什么" multiline rows={3} value={n.body} onChange={(v) => set(i, { body: v })} />
            <div className="flex flex-wrap items-end gap-4">
              <label className="block min-w-[220px] flex-1">
                <span className="field-label">配图</span>
                <select className="field" value={n.fileId ?? ''} onChange={(e) => set(i, { fileId: e.target.value || null })}>
                  <option value="">不配图</option>
                  {images.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </label>
              <Toggle checked={n.attention} onChange={(v) => set(i, { attention: v })} label="要留意" />
              <button type="button" className="btn-danger" onClick={() => onChange(notes.filter((_, j) => j !== i))}>
                <Icon name="trash" className="h-3.5 w-3.5" /> 删除
              </button>
            </div>
          </div>
        ))}
        <button type="button" className="btn" onClick={() => onChange([...notes, { id: uid('n'), time: '', title: '', body: '', fileId: null, attention: false }])}>
          <Icon name="plus" /> 加一条
        </button>
      </div>
    );
  }
  const gallery = notes
    .map((n) => ({ n, f: fileThumbUrl(files, n.fileId) }))
    .filter((x): x is { n: SiteNote; f: PublicFileView } => !!x.f);
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {notes.map((n) => {
        const f = fileThumbUrl(files, n.fileId);
        return (
          <article key={n.id} className="group">
            {f && (
              <button
                type="button"
                className="mb-3 block w-full overflow-hidden rounded-xl bg-linen"
                onClick={() =>
                  open(
                    gallery.map((g) => ({ kind: 'image', src: g.f.url, caption: `${g.n.title}　${g.n.body}` })),
                    gallery.findIndex((g) => g.n.id === n.id),
                  )
                }
              >
                <img src={f.url} alt={n.title} loading="lazy" className="aspect-video w-full object-cover transition duration-500 group-hover:scale-[1.02]" />
              </button>
            )}
            <div className="flex items-center gap-2 text-xs text-ink-mute">
              {n.time && <span className="tabular-nums">视频 {n.time}</span>}
              {n.attention && (
                <span className="inline-flex items-center gap-1 rounded-full bg-rust/10 px-2 py-0.5 text-rust">
                  <Icon name="alert" className="h-3 w-3" /> 要留意
                </span>
              )}
            </div>
            <h3 className="mt-1.5 text-[16px] font-medium leading-snug">{n.title}</h3>
            <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-soft">{n.body}</p>
          </article>
        );
      })}
    </div>
  );
}

const STATUS_TEXT = { done: '已完成', doing: '进行中', todo: '还没开始' } as const;

export function Timeline({ items, edit, onChange }: { items: Milestone[]; edit?: boolean; onChange?: (m: Milestone[]) => void }) {
  if (edit && onChange) {
    const set = (i: number, patch: Partial<Milestone>) => onChange(items.map((m, j) => (j === i ? { ...m, ...patch } : m)));
    return (
      <div className="space-y-3">
        {items.map((m, i) => (
          <div key={m.id} className="card space-y-3 p-4">
            <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
              <TextField label="节点" value={m.label} onChange={(v) => set(i, { label: v })} />
              <TextField label="时间" value={m.when} onChange={(v) => set(i, { when: v })} />
            </div>
            <TextField label="备注" multiline rows={2} value={m.note} onChange={(v) => set(i, { note: v })} />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Segmented
                size="sm"
                value={m.status}
                onChange={(v) => set(i, { status: v })}
                options={[
                  { value: 'todo', label: '还没开始' },
                  { value: 'doing', label: '进行中' },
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
          <Icon name="plus" /> 加一个节点
        </button>
      </div>
    );
  }
  return (
    <ol className="relative ml-2 border-l border-sand">
      {items.map((m) => (
        <li key={m.id} className="relative pb-7 pl-6 last:pb-0">
          <span
            className={`absolute -left-[7px] top-1.5 h-3.5 w-3.5 rounded-full border-2 ${
              m.status === 'done' ? 'border-walnut bg-walnut' : m.status === 'doing' ? 'border-walnut bg-paper' : 'border-sand bg-paper'
            }`}
          />
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <span className="text-sm tabular-nums text-ink-mute">{m.when}</span>
            <span className={`text-[16px] ${m.status === 'done' ? 'text-ink-mute' : 'font-medium text-ink'}`}>{m.label}</span>
            <span className="text-xs text-walnut">{STATUS_TEXT[m.status]}</span>
          </div>
          {m.note && <p className="mt-1 max-w-2xl text-[14.5px] leading-relaxed text-ink-soft">{m.note}</p>}
        </li>
      ))}
    </ol>
  );
}
