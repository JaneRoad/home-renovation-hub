import { useEffect, useState } from 'react';
import type { BriefResponse, PublicFileView } from '../../shared/types';
import { CATEGORIES } from '../../shared/constants';
import { api } from '../lib/api';
import { copyText, isImage, isVideo } from '../lib/format';
import { linkProps } from '../lib/router';
import { useLightbox, type LightboxItem } from '../components/Lightbox';
import { PlanFigures, SiteGallery, VideoBlock, pickVideo } from '../components/Media';
import { Empty, Icon, Section } from '../components/ui';
import { Hero, HouseFacts, PeopleList } from '../sections/House';
import { RoomList } from '../sections/Rooms';
import { BudgetSummary, SystemList } from '../sections/Systems';
import { SiteNoteList, StyleBlock, Timeline } from '../sections/Style';
import { FileTile } from './Library';

function PublicFiles({ files }: { files: PublicFileView[] }) {
  const { open } = useLightbox();
  const videoId = pickVideo(files)?.id;
  const groups = CATEGORIES.map((c) => ({ c, files: files.filter((f) => f.category === c.id && f.id !== videoId) })).filter((g) => g.files.length > 0);
  if (groups.length === 0) return <Empty>暂时没有可以分享的资料。</Empty>;
  return (
    <div className="space-y-10">
      {groups.map(({ c, files: list }) => {
        const media: LightboxItem[] = list
          .filter((f) => f.available && (isImage(f.mime) || isVideo(f.mime)))
          .map((f) => ({ kind: isVideo(f.mime) ? 'video' : 'image', src: f.url, caption: f.note ? `${f.name}　${f.note}` : f.name, downloadUrl: `${f.url}?download=1` }));
        return (
          <div key={c.id}>
            <h3 className="mb-4 text-[17px] font-medium">{c.label}</h3>
            <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
              {list.map((f) => (
                <div key={f.id}>
                  <FileTile
                    file={f}
                    onOpen={() => {
                      if (!f.available) return;
                      if (isImage(f.mime) || isVideo(f.mime)) open(media, Math.max(0, media.findIndex((m) => m.src === f.url)));
                      else window.open(f.url, '_blank', 'noopener');
                    }}
                  />
                  <div className="mt-2 line-clamp-2 text-[13.5px] leading-snug">{f.name}</div>
                  {f.note && <p className="mt-1 line-clamp-3 text-[12.5px] leading-relaxed text-ink-mute">{f.note}</p>}
                  <a href={`${f.url}?download=1`} className="mt-1 inline-flex items-center gap-1 text-[12px] text-walnut hover:underline">
                    <Icon name="download" className="h-3 w-3" /> 下载
                  </a>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function BriefPage({ preview, onToast }: { preview?: boolean; onToast: (m: string) => void }) {
  const [data, setData] = useState<BriefResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showText, setShowText] = useState(false);

  useEffect(() => {
    api
      .get<BriefResponse>('/api/brief')
      .then(setData)
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <div className="py-24 text-center text-sm text-ink-mute">{error}</div>;
  if (!data) return <div className="py-24 text-center text-sm text-ink-mute">正在打开…</div>;
  const b = data.brief;

  const copy = async () => {
    const ok = await copyText(data.text);
    if (ok) onToast('需求文字已复制，可以直接粘贴到微信');
    else {
      setShowText(true);
      onToast('这个浏览器不让自动复制，请长按下面的文字手动复制');
    }
  };

  return (
    <>
      {preview && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ink px-5 py-3.5 text-sm text-paper">
          <span>这是设计师打开分享链接后看到的页面，私密内容都不在里面。</span>
          <a {...linkProps('/settings')} className="inline-flex items-center gap-1 text-paper/80 underline-offset-4 hover:underline">
            <Icon name="link" className="h-3.5 w-3.5" /> 管理分享链接
          </a>
        </div>
      )}
      <Hero house={b.house} files={b.files} kicker={`装修需求包 · ${b.house.area}`} />

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button type="button" className="btn-dark" onClick={() => void copy()}>
          <Icon name="copy" /> 复制需求文字，发微信
        </button>
        <button type="button" className="btn" onClick={() => setShowText((v) => !v)}>
          {showText ? '收起纯文本' : '看纯文本'}
        </button>
      </div>
      {showText && (
        <pre className="mt-4 max-h-[60vh] select-text overflow-auto whitespace-pre-wrap rounded-2xl border border-sand bg-white p-4 font-sans text-[13.5px] leading-relaxed text-ink-soft">{data.text}</pre>
      )}

      <Section eyebrow="房子" title="基本情况">
        <HouseFacts house={b.house} />
      </Section>

      <Section eyebrow="户型与实拍" title="户型图、实拍视频和现场照片">
        <div className="space-y-10">
          <PlanFigures files={b.files} />
          <VideoBlock files={b.files} />
          <SiteGallery files={b.files} />
        </div>
      </Section>

      <Section eyebrow="住的人" title="家里的人和生活习惯">
        <PeopleList people={b.people} />
      </Section>

      <Section eyebrow="系统与预算" title="这一轮要装的东西">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr]">
          <SystemList systems={b.systems} />
          {b.budget && (
            <div>
              <h3 className="mb-4 text-sm font-medium text-ink-mute">预算</h3>
              <BudgetSummary budget={b.budget} />
            </div>
          )}
        </div>
      </Section>

      <Section eyebrow="房间" title="每个房间怎么用">
        <RoomList rooms={b.rooms} />
      </Section>

      <Section eyebrow="风格" title="想要的感觉">
        <StyleBlock style={b.style} />
      </Section>

      <Section eyebrow="现场记录" title="实拍里看到的">
        <SiteNoteList notes={b.siteNotes} files={b.files} />
      </Section>

      <Section eyebrow="进度" title="接下来">
        <div className="grid gap-12 lg:grid-cols-2">
          <Timeline items={b.schedule} />
          <div>
            {b.todos.length > 0 && (
              <>
                <h3 className="mb-3 text-sm font-medium text-ink-mute">要做的事</h3>
                <ul className="divide-y divide-sand border-y border-sand">
                  {b.todos.map((t) => (
                    <li key={t.id} className="flex gap-3 py-3">
                      <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${t.done ? 'border-walnut bg-walnut text-paper' : 'border-sand'}`}>
                        {t.done && <Icon name="check" className="h-3.5 w-3.5" />}
                      </span>
                      <div>
                        <div className={`text-[15px] leading-snug ${t.done ? 'text-ink-mute line-through' : ''}`}>{t.title}</div>
                        {t.note && <p className="mt-0.5 text-sm text-ink-mute">{t.note}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {b.records.length > 0 && (
              <>
                <h3 className="mb-3 mt-10 text-sm font-medium text-ink-mute">记录</h3>
                <ul className="space-y-4">
                  {b.records.map((r) => (
                    <li key={r.id}>
                      <div className="text-xs text-ink-mute">
                        {r.date} · {r.kind}
                      </div>
                      <div className="mt-0.5 text-[15px] font-medium">{r.title}</div>
                      {r.body && <p className="mt-1 text-[14px] leading-relaxed text-ink-soft">{r.body}</p>}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </Section>

      <Section eyebrow="资料" title="图纸和实拍">
        <PublicFiles files={b.files} />
      </Section>
    </>
  );
}
