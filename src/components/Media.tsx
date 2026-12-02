import type { PublicFileView } from '../../shared/types';
import { useLightbox, type LightboxItem } from './Lightbox';
import { Icon } from './ui';

import { pickMeasuredPlan, pickOfficialPlan, pickPoster, pickVideo, planImages, siteImages, stripExt } from '../../shared/media';

export { pickHero, pickVideo } from '../../shared/media';

function toItems(list: PublicFileView[]): LightboxItem[] {
  return list.map((f) => ({
    kind: 'image',
    src: f.url,
    caption: f.note ? `${stripExt(f.name)} · ${f.note}` : stripExt(f.name),
    downloadUrl: `${f.url}?download=1`,
  }));
}

/** 保持兼容：1 张单列居中（data-plan-layout="single"），2 张及以上双列网格（data-plan-layout="grid"），严禁翻转 */
export function PlanFigures({ files, family }: { files: PublicFileView[]; family?: boolean }) {
  const { open } = useLightbox();
  const plans = planImages(files);
  if (plans.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-sand bg-white/60 px-5 py-8 text-center text-sm text-ink-mute">
        {family ? '还没有户型图。到文末“图纸与资料柜”上传到“户型与复尺”，这里会自动展示。' : '暂时还没有户型图。'}
      </p>
    );
  }
  const official = pickOfficialPlan(files);
  const measured = pickMeasuredPlan(files);
  const ordered =
    official && measured
      ? [official, measured, ...plans.filter((p) => p !== official && p !== measured)]
      : plans;
  const items = toItems(ordered);

  if (ordered.length === 1) {
    const f = ordered[0];
    return (
      <figure className="group mx-auto max-w-4xl" data-plan-layout="single">
        <button
          type="button"
          onClick={() => open(items, 0)}
          className="block w-full overflow-hidden rounded-xl border border-sand bg-white p-3 transition hover:border-walnut-light sm:p-5"
          aria-label={`放大查看：${stripExt(f.name)}`}
        >
          <img
            src={f.url}
            alt={stripExt(f.name)}
            loading="lazy"
            className="mx-auto max-h-[460px] w-full object-contain transition duration-300 group-hover:scale-[1.01]"
          />
        </button>
        <figcaption className="mt-2 text-center text-[12.5px] leading-snug text-ink-mute">
          <span className="mr-2 font-medium text-ink">{stripExt(f.name)}</span>
          {f.note}
        </figcaption>
      </figure>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2" data-plan-layout="grid">
      {ordered.map((f, i) => {
        const badge = f === official ? '官方户型图' : f === measured ? '带尺寸实测图' : '户型图纸';
        return (
          <figure key={f.id} className="group flex flex-col overflow-hidden rounded-xl border border-sand bg-white">
            <div className="flex items-center justify-between border-b border-sand/80 bg-linen/60 px-3 py-1.5 text-[12px]">
              <span className="font-medium text-ink">{badge}</span>
              <span className="text-[11px] text-ink-mute">点击放大</span>
            </div>
            <button
              type="button"
              onClick={() => open(items, i)}
              className="flex flex-1 items-center justify-center bg-white p-2.5 transition hover:bg-paper/40"
              aria-label={`放大查看：${stripExt(f.name)}`}
            >
              <img
                src={f.url}
                alt={stripExt(f.name)}
                loading="lazy"
                className="aspect-[4/3] w-full object-contain transition duration-300 group-hover:scale-[1.015]"
              />
            </button>
            <figcaption className="border-t border-sand/60 px-3 py-2 text-[12px] leading-snug text-ink-mute">
              <div className="truncate font-medium text-ink-soft">{stripExt(f.name)}</div>
              {f.note && <div className="mt-0.5 line-clamp-2 text-[11.5px]">{f.note}</div>}
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}

/** 现场实拍图片缩略墙 */
export function SiteGallery({ files }: { files: PublicFileView[] }) {
  const { open } = useLightbox();
  const list = siteImages(files);
  if (list.length === 0) return null;
  const items = toItems(list);
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
      {list.map((f, i) => (
        <figure key={f.id} className="group">
          <button
            type="button"
            onClick={() => open(items, i)}
            className="relative block w-full overflow-hidden rounded-lg border border-sand bg-white"
            aria-label={`放大查看：${stripExt(f.name)}`}
          >
            <img
              src={f.url}
              alt={stripExt(f.name)}
              loading="lazy"
              className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            />
          </button>
          <figcaption className="mt-1 line-clamp-1 px-0.5 text-[11.5px] text-ink-mute" title={stripExt(f.name)}>
            {stripExt(f.name)}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export function VideoBlock({ files, family, compact }: { files: PublicFileView[]; family?: boolean; compact?: boolean }) {
  const video = pickVideo(files);
  const poster = pickPoster(files);
  if (!video) return null;
  return (
    <figure className="flex flex-col overflow-hidden rounded-xl border border-sand bg-white">
      <div className="flex items-center justify-between border-b border-sand/80 bg-linen/60 px-3 py-1.5 text-[12px]">
        <span className="font-medium text-ink">毛坯实拍视频</span>
        <span className="truncate pl-2 text-[11px] text-ink-mute">{stripExt(video.name)}</span>
      </div>
      <div className="bg-ink">
        {video.available ? (
          <video
            src={video.url}
            poster={poster?.url}
            controls
            playsInline
            preload="metadata"
            className={`w-full bg-ink ${compact ? 'aspect-[16/10] max-h-[280px]' : 'aspect-video'}`}
            {...{ 'webkit-playsinline': 'true', 'x5-playsinline': 'true', 'x5-video-player-type': 'h5-page' }}
          />
        ) : (
          <div className="relative aspect-video w-full">
            {poster && <img src={poster.url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />}
            <div className="relative flex h-full flex-col items-center justify-center gap-1.5 px-4 text-center text-paper">
              <Icon name="play" className="h-7 w-7 opacity-80" />
              <div className="text-xs">实拍视频未放在当前目录</div>
              {family && <div className="max-w-xs text-[11px] text-paper/65">可在文末“图纸与资料柜”上传或同步至本地目录。</div>}
            </div>
          </div>
        )}
      </div>
      {video.note && <figcaption className="border-t border-sand/60 px-3 py-2 text-[12px] leading-snug text-ink-mute">{video.note}</figcaption>}
    </figure>
  );
}

export function fileThumbUrl(files: PublicFileView[], id: string | null | undefined): PublicFileView | undefined {
  if (!id) return undefined;
  const f = files.find((x) => x.id === id);
  return f && f.available && f.mime.startsWith('image/') ? f : undefined;
}
