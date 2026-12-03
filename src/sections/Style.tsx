import { useState } from 'react';
import type { CheckboxGroup, Milestone, PublicFileView, ReferenceCase, SiteNote, StyleBrief } from '../../shared/types';
import { CONCEPT_RENDERS, CONCEPT_RENDERS_FOOTNOTE } from '../../shared/concept-renders.mjs';
import { referenceImages, stripExt } from '../../shared/media';
import { useLightbox } from '../components/Lightbox';
import { fileThumbUrl } from '../components/Media';
import { ChipCheckList, Empty, Icon, LinesField, Segmented, TextField, Toggle } from '../components/ui';
import { uid } from '../lib/format';

export const DEFAULT_STYLE_CHIPS: CheckboxGroup[] = [
  { id: 'cg-color', label: '喜欢的颜色', options: ['暖白/米白', '浅灰/石色', '深胡桃木', '哑光黑点缀', '低饱和大地色', '高饱和撞色'], selected: ['暖白/米白', '浅灰/石色', '深胡桃木', '哑光黑点缀'] },
  { id: 'cg-style', label: '风格倾向', options: ['意式极简', '现代简约', '原木奶油', '中古包豪斯', '轻法式', '日式侘寂'], selected: ['意式极简'] },
  { id: 'cg-mat', label: '喜欢的材质', options: ['哑光漆面', '天然木饰面', '微水泥/哑光砖', '哑光金属收口', '岩板/石材', '亮面烤漆'], selected: ['哑光漆面', '天然木饰面', '哑光金属收口'] },
  { id: 'cg-focus', label: '材质关注点', options: ['环保等级', '耐脏易打理', '低反光耐看质感', '实用耐造', '高性价比'], selected: ['环保等级', '耐脏易打理', '低反光耐看质感'] },
  { id: 'cg-soft', label: '软装与智能偏好', options: ['克制少物显大', '低饱和舒缓配色', '接入全屋智能', '无主灯氛围优先', '留白可变软装'], selected: ['克制少物显大', '低饱和舒缓配色', '接入全屋智能', '无主灯氛围优先'] },
];

/** 12. 偏好勾选卡 + 色板、材质、灯光与家务自动化 */
export function StyleBlock({ style, edit, onChange }: { style: StyleBrief; edit?: boolean; onChange?: (s: StyleBrief) => void }) {
  // 宠物条目只在已经写过时才出现（保持旧单测契约）
  const [showPets] = useState(() => style.catFriendly.length > 0);
  const chipGroups = style.chipGroups && style.chipGroups.length > 0 ? style.chipGroups : DEFAULT_STYLE_CHIPS;

  const updateChips = (gid: string, selected: string[]) => {
    if (!onChange) return;
    const next = chipGroups.map((g) => (g.id === gid ? { ...g, selected } : g));
    onChange({ ...style, chipGroups: next });
  };

  if (edit && onChange) {
    return (
      <div className="space-y-5">
        <div className="card space-y-4 p-4">
          <div className="text-[13px] font-semibold text-ink">偏好勾选芯片（直接点击切换）</div>
          {chipGroups.map((g) => (
            <div key={g.id} className="grid gap-2 border-t border-sand/60 pt-3 first:border-t-0 first:pt-0 sm:grid-cols-[120px_1fr] sm:items-start">
              <div className="pt-1 text-[12.5px] font-medium text-ink-mute">{g.label}</div>
              <ChipCheckList options={g.options} selected={g.selected} edit onChange={(sel) => updateChips(g.id, sel)} />
            </div>
          ))}
        </div>

        <div className="card space-y-4 p-4">
          <TextField label="整体风格说明" multiline rows={2} value={style.summary} onChange={(v) => onChange({ ...style, summary: v })} />
          <div>
            <span className="field-label">参考色板</span>
            <div className="flex flex-wrap gap-2.5">
              {style.palette.map((p, i) => (
                <div key={i} className="flex items-center gap-1.5 rounded-lg border border-sand bg-white py-1 pl-1.5 pr-2">
                  <input
                    type="color"
                    value={p.hex}
                    onChange={(e) =>
                      onChange({
                        ...style,
                        palette: style.palette.map((x, j) => (j === i ? { ...x, hex: e.target.value.toUpperCase() } : x)),
                      })
                    }
                    className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                    aria-label={`${p.name} 颜色`}
                  />
                  <input
                    className="w-16 bg-transparent text-xs outline-none"
                    value={p.name}
                    onChange={(e) =>
                      onChange({
                        ...style,
                        palette: style.palette.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)),
                      })
                    }
                  />
                  <button
                    type="button"
                    className="text-stone-400 hover:text-rust"
                    onClick={() => onChange({ ...style, palette: style.palette.filter((_, j) => j !== i) })}
                    aria-label="删除颜色"
                  >
                    <Icon name="close" className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              <button type="button" className="btn py-1 text-xs" onClick={() => onChange({ ...style, palette: [...style.palette, { name: '新颜色', hex: '#CCCCCC' }] })}>
                <Icon name="plus" className="h-3 w-3" /> 颜色
              </button>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <LinesField label="材质落地要点" value={style.materials} onChange={(v) => onChange({ ...style, materials: v })} />
            <LinesField label="家务自动化与省力设计" value={style.housework} onChange={(v) => onChange({ ...style, housework: v })} />
          </div>
          <TextField label="灯光策略" multiline rows={2} value={style.lighting} onChange={(v) => onChange({ ...style, lighting: v })} />
          {showPets && (
            <LinesField label="宠物友好" hint="一行一条，清空后不再显示" value={style.catFriendly} onChange={(v) => onChange({ ...style, catFriendly: v })} />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 勾选芯片矩阵 */}
      <div className="overflow-hidden rounded-xl border border-sand bg-white">
        <div className="divide-y divide-sand/80">
          {chipGroups.map((g) => (
            <div key={g.id} className="grid gap-2 px-4 py-3 sm:grid-cols-[132px_1fr] sm:items-center">
              <div className="text-[12.5px] font-semibold text-ink-mute">{g.label}</div>
              <ChipCheckList options={g.options} selected={g.selected} />
            </div>
          ))}
        </div>
      </div>

      {/* 风格总述 + 色板 + 材质/灯光/家务 */}
      <div className="grid gap-3.5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="card space-y-4 p-4">
          {style.summary && <p className="text-[14px] leading-relaxed text-ink">{style.summary}</p>}
          {style.palette.length > 0 && (
            <div className="grid grid-cols-5 gap-2">
              {style.palette.map((p) => (
                <div key={p.name + p.hex} className="rounded-lg border border-sand bg-paper/50 p-1.5">
                  <div className="h-10 rounded-md border border-black/5" style={{ background: p.hex }} />
                  <div className="mt-1.5 truncate text-[12px] font-medium text-ink">{p.name}</div>
                  <div className="text-[10.5px] tabular-nums uppercase text-ink-mute">{p.hex}</div>
                </div>
              ))}
            </div>
          )}
          {style.lighting.trim() && (
            <div className="border-t border-sand/70 pt-3">
              <div className="mb-1 text-[12px] font-semibold text-ink-mute">灯光策略</div>
              <p className="text-[13.5px] leading-relaxed text-ink-soft">{style.lighting}</p>
            </div>
          )}
        </div>

        <div className="card space-y-3.5 p-4">
          {style.materials.length > 0 && (
            <div>
              <div className="mb-1.5 text-[12px] font-semibold text-ink-mute">材质落地要点</div>
              <ul className="space-y-1">
                {style.materials.map((m, i) => (
                  <li key={i} className="flex gap-2 text-[13.5px] leading-relaxed text-ink-soft">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-walnut" />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {style.housework.length > 0 && (
            <div className="border-t border-sand/70 pt-3">
              <div className="mb-1.5 text-[12px] font-semibold text-ink-mute">家务自动化与低维护</div>
              <ul className="space-y-1">
                {style.housework.map((m, i) => (
                  <li key={i} className="flex gap-2 text-[13.5px] leading-relaxed text-ink-soft">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-moss" />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {style.catFriendly.length > 0 && (
            <div className="border-t border-sand/70 pt-3">
              <div className="mb-1.5 text-[12px] font-semibold text-ink-mute">宠物友好</div>
              <ul className="space-y-1">
                {style.catFriendly.map((m, i) => (
                  <li key={i} className="flex gap-2 text-[13.5px] leading-relaxed text-ink-soft">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-walnut-light" />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** 14. 意式极简空间意向效果图（2×2 画廊：已核验高清图支持灯箱放大，按新口径待重绘项预留规范占位卡） */
export function ConceptRendersGallery() {
  const { open } = useLightbox();
  const readyRenders = CONCEPT_RENDERS.filter((r): r is typeof r & { url: string } => typeof r.url === 'string' && r.url.length > 0);
  const lightboxItems = readyRenders.map((r) => ({
    kind: 'image' as const,
    src: r.url,
    caption: `${r.title} · ${r.caption}`,
  }));

  return (
    <div className="space-y-3" data-concept-renders>
      <div className="grid gap-4 sm:grid-cols-2">
        {CONCEPT_RENDERS.map((r) => {
          const readyIdx = r.url ? readyRenders.findIndex((x) => x.id === r.id) : -1;
          return (
            <figure
              key={r.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-sand bg-white shadow-card transition hover:border-walnut-light"
            >
              {r.url && readyIdx >= 0 ? (
                <button
                  type="button"
                  onClick={() => open(lightboxItems, readyIdx)}
                  className="relative block aspect-video w-full overflow-hidden border-b border-sand bg-linen text-left"
                  aria-label={`放大查看：${r.title}`}
                >
                  <img
                    src={r.url}
                    alt={r.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.025]"
                  />
                  <span className="absolute left-2.5 top-2.5 rounded-md border border-white/25 bg-ink/75 px-2 py-0.5 text-[11px] font-medium text-paper backdrop-blur-sm">
                    {r.tag}
                  </span>
                  <span className="absolute bottom-2.5 right-2.5 rounded-md bg-ink/70 px-2 py-0.5 text-[11px] text-paper opacity-0 transition group-hover:opacity-100">
                    点击高清放大
                  </span>
                </button>
              ) : (
                <div className="relative flex aspect-video w-full flex-col items-center justify-center border-b border-sand bg-tint-warm px-5 text-center">
                  <span className="absolute left-2.5 top-2.5 rounded-md border border-walnut/30 bg-white/90 px-2 py-0.5 text-[11px] font-medium text-walnut-deep">
                    {r.tag}
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border border-dashed border-walnut/40 bg-white/80 text-walnut">
                    <Icon name="camera" className="h-4 w-4" />
                  </div>
                  <div className="mt-2.5 max-w-[300px] text-[12.5px] font-medium leading-relaxed text-walnut-deep">
                    {r.pendingLabel || '按最新口径补图中'}
                  </div>
                  <div className="mt-1 text-[11px] text-ink-mute">新图出炉验收后直接替换，不拿旧构图充数</div>
                </div>
              )}
              <figcaption className="flex flex-1 flex-col p-3.5">
                <h4 className="text-[14px] font-semibold leading-snug text-ink">{r.title}</h4>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-soft">{r.caption}</p>
              </figcaption>
            </figure>
          );
        })}
      </div>
      <p className="text-[12px] leading-relaxed text-ink-mute">{CONCEPT_RENDERS_FOOTNOTE}</p>
    </div>
  );
}

/** 15. 落地实景参考卡片墙 */
export function ReferenceCasesSection({
  style,
  files,
  edit,
  onChange,
}: {
  style: StyleBrief;
  files: PublicFileView[];
  edit?: boolean;
  onChange?: (s: StyleBrief) => void;
}) {
  const { open } = useLightbox();
  const refs = style.references ?? [];
  const uploadedRefs = referenceImages(files);
  const allImages = files.filter((f) => f.available && f.mime.startsWith('image/'));

  const setRefs = (next: ReferenceCase[]) => onChange?.({ ...style, references: next });

  if (edit && onChange) {
    const patch = (i: number, p: Partial<ReferenceCase>) => setRefs(refs.map((r, j) => (j === i ? { ...r, ...p } : r)));
    return (
      <div className="space-y-3">
        {refs.map((r, i) => (
          <div key={r.id} className="card space-y-2.5 p-4">
            <div className="grid gap-2.5 sm:grid-cols-[1fr_140px]">
              <TextField label="案例标题" value={r.title} onChange={(title) => patch(i, { title })} />
              <TextField label="来源平台" value={r.source} placeholder="如 小红书 / 好好住" onChange={(source) => patch(i, { source })} />
            </div>
            <div className="grid gap-2.5 sm:grid-cols-[1fr_200px]">
              <TextField label="参考链接（可选）" value={r.url} placeholder="https://..." onChange={(url) => patch(i, { url })} />
              <label className="block">
                <span className="field-label">关联资料库图片</span>
                <select className="field" value={r.fileId ?? ''} onChange={(e) => patch(i, { fileId: e.target.value || null })}>
                  <option value="">不关联图片</option>
                  {allImages.map((f) => (
                    <option key={f.id} value={f.id}>
                      {stripExt(f.name)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <TextField label="参考点与口径差异说明" multiline rows={2} value={r.note} onChange={(note) => patch(i, { note })} />
            <div className="flex items-center justify-between gap-2">
              <input
                className="field flex-1"
                placeholder="标签，用顿号或逗号分隔"
                value={r.tags.join('、')}
                onChange={(e) => patch(i, { tags: e.target.value.split(/[、,，]/).map((x) => x.trim()).filter(Boolean) })}
              />
              <button type="button" className="btn-danger shrink-0" onClick={() => setRefs(refs.filter((_, j) => j !== i))}>
                <Icon name="trash" className="h-3.5 w-3.5" /> 删除
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          className="btn"
          onClick={() => setRefs([...refs, { id: uid('ref'), title: '', source: '', url: '', note: '', tags: [], fileId: null }])}
        >
          <Icon name="plus" className="h-3.5 w-3.5" /> 添加参考案例
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {refs.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {refs.map((r) => {
            const thumb = fileThumbUrl(files, r.fileId);
            const hasUrl = /^https?:\/\//i.test(r.url.trim());
            return (
              <article key={r.id} className="card flex flex-col overflow-hidden">
                {thumb && (
                  <button
                    type="button"
                    onClick={() => open([{ kind: 'image', src: thumb.url, caption: `${r.title} · ${r.note}` }])}
                    className="block aspect-[16/10] w-full overflow-hidden border-b border-sand bg-linen"
                  >
                    <img src={thumb.url} alt={r.title} loading="lazy" className="h-full w-full object-cover transition duration-300 hover:scale-[1.03]" />
                  </button>
                )}
                <div className="flex flex-1 flex-col p-3.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-ink-mute">
                    <span>{r.source || '实景参考'}</span>
                    {hasUrl && (
                      <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 text-walnut hover:underline">
                        原链接 <Icon name="external" className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                  <h4 className="mt-1 text-[14px] font-semibold leading-snug text-ink">{r.title}</h4>
                  {r.note && <p className="mt-1.5 flex-1 text-[12.5px] leading-relaxed text-ink-soft">{r.note}</p>}
                  {r.tags.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {r.tags.map((t, ti) => (
                        <span key={ti} className="rounded bg-linen px-1.5 py-0.5 text-[11px] text-ink-mute">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {uploadedRefs.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {uploadedRefs.map((f, i) => (
            <figure key={f.id} className="group">
              <button
                type="button"
                onClick={() =>
                  open(
                    uploadedRefs.map((x) => ({ kind: 'image', src: x.url, caption: x.note ? `${stripExt(x.name)} · ${x.note}` : stripExt(x.name) })),
                    i,
                  )
                }
                className="block aspect-[4/3] w-full overflow-hidden rounded-xl border border-sand bg-white"
              >
                <img src={f.url} alt={stripExt(f.name)} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" />
              </button>
              <figcaption className="mt-1 line-clamp-2 text-[12px] text-ink-mute">{stripExt(f.name)}</figcaption>
            </figure>
          ))}
        </div>
      )}

      {refs.length === 0 && uploadedRefs.length === 0 && (
        <Empty>暂无落地参考案例。切换到“编辑”模式可添加案例链接或在“图纸与资料柜”上传灵感参考图。</Empty>
      )}
    </div>
  );
}

/** 现场观察列表（在第一章第 2 节内联展示） */
export function SiteNoteList({ notes, files, edit, onChange }: { notes: SiteNote[]; files: PublicFileView[]; edit?: boolean; onChange?: (n: SiteNote[]) => void }) {
  const { open } = useLightbox();
  const images = files.filter((f) => f.mime.startsWith('image/') && f.available);
  if (edit && onChange) {
    const set = (i: number, patch: Partial<SiteNote>) => onChange(notes.map((n, j) => (j === i ? { ...n, ...patch } : n)));
    return (
      <div className="space-y-3">
        {notes.map((n, i) => (
          <div key={n.id} className="rounded-lg border border-sand bg-paper/50 p-3 space-y-2.5">
            <div className="grid gap-2.5 sm:grid-cols-[1fr_130px]">
              <TextField label="标题" value={n.title} onChange={(v) => set(i, { title: v })} />
              <TextField label="视频时间" value={n.time} onChange={(v) => set(i, { time: v })} />
            </div>
            <TextField label="现场观察" multiline rows={2} value={n.body} onChange={(v) => set(i, { body: v })} />
            <div className="flex flex-wrap items-end gap-3">
              <label className="block min-w-[200px] flex-1">
                <span className="field-label">关联截图</span>
                <select className="field" value={n.fileId ?? ''} onChange={(e) => set(i, { fileId: e.target.value || null })}>
                  <option value="">不配图</option>
                  {images.map((f) => (
                    <option key={f.id} value={f.id}>
                      {stripExt(f.name)}
                    </option>
                  ))}
                </select>
              </label>
              <Toggle checked={n.attention} onChange={(v) => set(i, { attention: v })} label="重点排查" />
              <button type="button" className="btn-danger" onClick={() => onChange(notes.filter((_, j) => j !== i))}>
                <Icon name="trash" className="h-3.5 w-3.5" /> 删除
              </button>
            </div>
          </div>
        ))}
        <button type="button" className="btn" onClick={() => onChange([...notes, { id: uid('n'), time: '', title: '', body: '', fileId: null, attention: false }])}>
          <Icon name="plus" className="h-3.5 w-3.5" /> 加一条观察
        </button>
      </div>
    );
  }
  const gallery = notes
    .map((n) => ({ n, f: fileThumbUrl(files, n.fileId) }))
    .filter((x): x is { n: SiteNote; f: PublicFileView } => !!x.f);
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {notes.map((n) => {
        const f = fileThumbUrl(files, n.fileId);
        return (
          <article
            key={n.id}
            className={`flex gap-3 rounded-lg border p-3 ${
              n.attention ? 'border-avoid-border bg-avoid-bg/60' : 'border-sand/80 bg-paper/40'
            }`}
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 text-[11.5px]">
                {n.time && <span className="tabular-nums font-medium text-walnut">{n.time}</span>}
                {n.attention && (
                  <span className="inline-flex items-center gap-0.5 rounded bg-avoid-bg border border-avoid-border px-1.5 py-0.5 text-[11px] font-medium text-avoid-ink">
                    <Icon name="alert" className="h-3 w-3" /> 重点复检
                  </span>
                )}
              </div>
              <h4 className="mt-1 text-[13.5px] font-semibold text-ink">{n.title}</h4>
              <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">{n.body}</p>
            </div>
            {f && (
              <button
                type="button"
                className="h-16 w-20 shrink-0 self-center overflow-hidden rounded-lg border border-sand bg-white"
                onClick={() =>
                  open(
                    gallery.map((g) => ({ kind: 'image', src: g.f.url, caption: `${g.n.title} · ${g.n.body}` })),
                    gallery.findIndex((g) => g.n.id === n.id),
                  )
                }
                aria-label={`放大查看 ${n.title}`}
              >
                <img src={f.url} alt={n.title} loading="lazy" className="h-full w-full object-cover" />
              </button>
            )}
          </article>
        );
      })}
    </div>
  );
}

const STATUS_TEXT = { done: '已完成', doing: '进行中', todo: '还没开始' } as const;

/** 保持 Timeline 导出兼容 */
export function Timeline({ items, edit, onChange }: { items: Milestone[]; edit?: boolean; onChange?: (m: Milestone[]) => void }) {
  if (edit && onChange) {
    const set = (i: number, patch: Partial<Milestone>) => onChange(items.map((m, j) => (j === i ? { ...m, ...patch } : m)));
    return (
      <div className="space-y-3">
        {items.map((m, i) => (
          <div key={m.id} className="card space-y-2.5 p-4">
            <div className="grid gap-2.5 sm:grid-cols-[1fr_160px]">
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
          <Icon name="plus" className="h-3.5 w-3.5" /> 加一个节点
        </button>
      </div>
    );
  }
  return (
    <ol className="relative ml-2 border-l border-sand">
      {items.map((m) => (
        <li key={m.id} className="relative pb-5 pl-5 last:pb-0">
          <span
            className={`absolute -left-[6px] top-1.5 h-3 w-3 rounded-full border-2 ${
              m.status === 'done' ? 'border-moss bg-moss' : m.status === 'doing' ? 'border-walnut bg-walnut' : 'border-sand bg-paper'
            }`}
          />
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 text-[14px]">
            <span className="tabular-nums text-xs text-ink-mute">{m.when}</span>
            <span className={m.status === 'done' ? 'text-ink-mute line-through' : 'font-medium text-ink'}>{m.label}</span>
            <span className="text-xs text-walnut">{STATUS_TEXT[m.status]}</span>
          </div>
          {m.note && <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{m.note}</p>}
        </li>
      ))}
    </ol>
  );
}
