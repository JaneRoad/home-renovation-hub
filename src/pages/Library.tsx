import { useEffect, useMemo, useRef, useState } from 'react';
import type { CategoryId, FileView, PublicFileView, Visibility } from '../../shared/types';
import { CATEGORIES, categoryLabel } from '../../shared/constants';
import { useHub } from '../hub';
import { api, uploadFiles } from '../lib/api';
import { formatDate, formatSize, isImage, isVideo } from '../lib/format';
import { useLightbox, type LightboxItem } from '../components/Lightbox';
import { ConfirmButton, Empty, Icon, PrivateBadge, Section, VisibilityToggle } from '../components/ui';

function previewItems(files: FileView[]): LightboxItem[] {
  return files
    .filter((f) => f.available && (isImage(f.mime) || isVideo(f.mime)))
    .map((f) => ({ kind: isVideo(f.mime) ? 'video' : 'image', src: f.url, caption: f.note ? `${f.name}　${f.note}` : f.name, downloadUrl: `${f.url}?download=1` }));
}

export function FileTile({ file, onOpen }: { file: PublicFileView; onOpen: () => void }) {
  const kind = isImage(file.mime) ? 'image' : isVideo(file.mime) ? 'video' : 'file';
  const ext = file.name.split('.').pop()?.toUpperCase().slice(0, 4) ?? '';
  return (
    <button type="button" onClick={onOpen} className="group relative block aspect-[4/3] w-full overflow-hidden rounded-xl bg-linen" aria-label={`打开 ${file.name}`}>
      {!file.available ? (
        <div className="flex h-full flex-col items-center justify-center gap-1 text-xs text-ink-mute">
          <Icon name="cloud" className="h-6 w-6" />
          还没放到服务器上
        </div>
      ) : kind === 'image' ? (
        <img
          src={file.url}
          alt={file.name}
          loading="lazy"
          className={`h-full w-full transition duration-500 group-hover:scale-[1.03] ${file.category === '02-户型与复尺' ? 'bg-white object-contain p-2' : 'object-cover'}`}
        />
      ) : kind === 'video' ? (
        <div className="flex h-full items-center justify-center bg-ink text-paper">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 backdrop-blur">
            <Icon name="play" className="ml-0.5 h-5 w-5" />
          </span>
        </div>
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-2 text-ink-mute">
          <Icon name="file" className="h-8 w-8" />
          <span className="text-[11px] tracking-wider">{ext}</span>
        </div>
      )}
    </button>
  );
}

function CommitField({ value, onCommit, className, multiline, placeholder }: { value: string; onCommit: (v: string) => void; className: string; multiline?: boolean; placeholder?: string }) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  const commit = () => v !== value && onCommit(v);
  return multiline ? (
    <textarea className={className} rows={2} value={v} placeholder={placeholder} onChange={(e) => setV(e.target.value)} onBlur={commit} />
  ) : (
    <input className={className} value={v} placeholder={placeholder} onChange={(e) => setV(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} />
  );
}

function FileCard({ file, edit, onOpen }: { file: FileView; edit: boolean; onOpen: () => void }) {
  const { mutate, run } = useHub();
  const patch = async (p: { name?: string; note?: string; visibility?: Visibility }) => {
    const res = await run(api.patch<{ file: FileView }>(`/api/files/${file.id}`, p));
    mutate((s) => ({ ...s, files: s.files.map((f) => (f.id === file.id ? res.file : f)) }));
  };
  const remove = async () => {
    await run(api.del(`/api/files/${file.id}`));
    mutate((s) => ({
      ...s,
      files: s.files.filter((f) => f.id !== file.id),
      siteNotes: s.siteNotes.map((n) => (n.fileId === file.id ? { ...n, fileId: null } : n)),
    }));
  };
  return (
    <div className="flex flex-col">
      <FileTile file={file} onOpen={onOpen} />
      {edit ? (
        <div className="mt-2.5 space-y-2">
          <CommitField className="field py-1.5 text-sm" value={file.name} onCommit={(v) => v.trim() && void patch({ name: v.trim() })} />
          <CommitField className="field py-1.5 text-sm" multiline placeholder="备注" value={file.note} onCommit={(v) => void patch({ note: v })} />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <VisibilityToggle value={file.visibility} onChange={(v) => void patch({ visibility: v })} publicLabel="公开" privateLabel="私密" />
            <div className="flex items-center">
              <a className="btn-ghost" href={`${file.url}?download=1`}>
                <Icon name="download" className="h-3.5 w-3.5" />
              </a>
              <ConfirmButton onConfirm={() => void remove()}>
                <Icon name="trash" className="h-3.5 w-3.5" /> 删除
              </ConfirmButton>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-2.5 px-0.5">
          <div className="line-clamp-2 text-[14px] leading-snug text-ink">{file.name}</div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11.5px] text-ink-mute">
            <span>{formatSize(file.size)}</span>
            <span>{formatDate(file.createdAt)}</span>
            {file.visibility === 'private' && <PrivateBadge label="私密" />}
          </div>
          {file.note && <p className="mt-1 line-clamp-3 text-[12.5px] leading-relaxed text-ink-mute">{file.note}</p>}
        </div>
      )}
    </div>
  );
}

function Uploader({ defaultCategory }: { defaultCategory: CategoryId }) {
  const { data, mutate, toast } = useHub();
  const [category, setCategory] = useState<CategoryId>(defaultCategory);
  const def = CATEGORIES.find((c) => c.id === category)!;
  const [visibility, setVisibility] = useState<Visibility>(def.defaultVisibility);
  const [note, setNote] = useState('');
  const [progress, setProgress] = useState<number | null>(null);
  const [drag, setDrag] = useState(false);
  const mediaInput = useRef<HTMLInputElement>(null);
  const anyInput = useRef<HTMLInputElement>(null);
  const max = data.storage.maxUploadMb;

  const send = async (list: FileList | File[] | null) => {
    const files = Array.from(list ?? []);
    if (!files.length) return;
    const tooBig = files.find((f) => f.size > max * 1024 * 1024);
    if (tooBig) {
      toast(`“${tooBig.name}”超过 ${max} MB，传不上去`);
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
      mutate((s) => ({ ...s, files: [...s.files, ...res.files] }));
      toast(`传好了 ${res.files.length} 个文件`);
      setNote('');
    } catch (err) {
      toast(err instanceof Error ? err.message : '上传失败');
    } finally {
      setProgress(null);
      if (mediaInput.current) mediaInput.current.value = '';
      if (anyInput.current) anyInput.current.value = '';
    }
  };

  return (
    <div
      className={`card mb-8 p-4 transition sm:p-6 ${drag ? 'border-walnut bg-walnut-wash/60' : ''}`}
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
      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <label className="block">
          <span className="field-label">放到哪个目录</span>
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
          <span className="field-label">谁能看</span>
          <VisibilityToggle value={visibility} onChange={setVisibility} publicLabel="公开（设计师可见）" privateLabel="私密" />
        </div>
      </div>
      <input className="field mt-3" placeholder="备注（可选，会加到这次上传的每个文件上）" value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" className="btn-dark" onClick={() => mediaInput.current?.click()} disabled={progress !== null}>
          <Icon name="camera" /> 拍照 / 相册
        </button>
        <button type="button" className="btn" onClick={() => anyInput.current?.click()} disabled={progress !== null}>
          <Icon name="upload" /> 选择文件
        </button>
        <span className="hidden text-sm text-ink-mute sm:inline">也可以把文件直接拖进这个框，单个不超过 {max} MB</span>
      </div>
      <input ref={mediaInput} type="file" accept="image/*,video/*" multiple hidden onChange={(e) => void send(e.target.files)} />
      <input ref={anyInput} type="file" multiple hidden onChange={(e) => void send(e.target.files)} />
      {progress !== null && (
        <div className="mt-4">
          <div className="h-1.5 overflow-hidden rounded-full bg-sand">
            <div className="h-full bg-walnut transition-all" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
          <div className="mt-1 text-xs text-ink-mute">{progress < 1 ? `上传中 ${Math.round(progress * 100)}%` : '服务器正在保存…'}</div>
        </div>
      )}
    </div>
  );
}

export function LibraryPage() {
  const { state, edit, data } = useHub();
  const [filter, setFilter] = useState<CategoryId | 'all'>('all');
  const { open } = useLightbox();
  const counts = useMemo(() => Object.fromEntries(CATEGORIES.map((c) => [c.id, state.files.filter((f) => f.category === c.id).length])), [state.files]);
  const shown = CATEGORIES.filter((c) => filter === 'all' || c.id === filter);

  const openFile = (file: FileView, group: FileView[]) => {
    if (!file.available) return;
    if (isImage(file.mime) || isVideo(file.mime)) {
      const items = previewItems(group);
      open(items, Math.max(0, items.findIndex((i) => i.src === file.url)));
    } else {
      window.open(file.url, '_blank', 'noopener');
    }
  };

  return (
    <div className="pt-4">
      <Section
        eyebrow="资料"
        title="合同、图纸、实拍和方案"
        aside={<span className="text-xs text-ink-mute">{data.storage.mode === 'gdrive' ? '存在 Google Drive，经本站转发' : '存在服务器本地'}</span>}
      >
        {edit && <Uploader defaultCategory={filter === 'all' ? '03-现场与验房实拍' : filter} />}
        <div className="no-scrollbar -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
          <button type="button" onClick={() => setFilter('all')} className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] transition ${filter === 'all' ? 'border-ink bg-ink text-paper' : 'border-sand bg-white text-ink-soft'}`}>
            全部 {state.files.length}
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setFilter(c.id)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] transition ${filter === c.id ? 'border-ink bg-ink text-paper' : 'border-sand bg-white text-ink-soft'}`}
            >
              {c.label} {counts[c.id]}
              {c.defaultVisibility === 'private' && <Icon name="lock" className="ml-1 inline h-3 w-3 align-[-1px]" />}
            </button>
          ))}
        </div>
        <div className="space-y-12">
          {shown.map((c) => {
            const files = state.files.filter((f) => f.category === c.id);
            if (filter === 'all' && files.length === 0 && !edit) return null;
            return (
              <div key={c.id}>
                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-[17px] font-medium">
                    <span className="font-serif text-walnut-light">{c.id.slice(0, 2)}</span>
                    {categoryLabel(c.id)}
                    {c.defaultVisibility === 'private' && <PrivateBadge label="默认私密" />}
                  </h3>
                  <span className="text-xs text-ink-mute">{c.hint}</span>
                </div>
                {files.length === 0 ? (
                  <Empty>这里还没有文件。</Empty>
                ) : (
                  <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4">
                    {files.map((f) => (
                      <FileCard key={f.id} file={f} edit={edit} onOpen={() => openFile(f, files)} />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Section>
    </div>
  );
}
