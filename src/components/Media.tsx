import type { PublicFileView } from '../../shared/types';
import { useLightbox, type LightboxItem } from './Lightbox';
import { Icon } from './ui';

import { pickPoster, pickVideo, planImages, siteImages, stripExt } from '../../shared/media';

export { pickHero, pickVideo } from '../../shared/media';

function toItems(list: PublicFileView[]): LightboxItem[] {
  return list.map((f) => ({ kind: 'image', src: f.url, caption: f.note ? `${stripExt(f.name)}　${f.note}` : stripExt(f.name), downloadUrl: `${f.url}?download=1` }));
}

export function PlanFigures({ files, family }: { files: PublicFileView[]; family?: boolean }) {
  const { open } = useLightbox();
  const plans = planImages(files);
  if (plans.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-sand px-5 py-8 text-center text-sm text-ink-mute">
        {family ? '还没有户型图。到“资料”里把户型图上传到“户型与复尺”，这里会自动显示。' : '暂时还没有户型图。'}
      </p>
    );
  }
  const items = toItems(plans);
  if (plans.length === 1) {
    // 只有一张官方户型图：单列居中大图，不留双列空格
    const f = plans[0];
    return (
      <figure className="group mx-auto max-w-4xl" data-plan-layout="single">
        <button
          type="button"
          onClick={() => open(items, 0)}
          className="block w-full overflow-hidden rounded-2xl border border-sand bg-white p-4 transition hover:border-stone-400 sm:p-8"
          aria-label={`放大查看：${stripExt(f.name)}`}
        >
          <img
            src={f.url}
            alt={stripExt(f.name)}
            loading="lazy"
            className="mx-auto max-h-[78vh] w-full object-contain transition duration-500 group-hover:scale-[1.01]"
          />
        </button>
        <figcaption className="mt-3 text-center text-[13px] leading-snug text-ink-mute">
          <span className="mr-2 font-medium text-ink">{stripExt(f.name)}</span>
          {f.note}
          <span className="ml-2 text-xs text-stone-400">点开放大</span>
        </figcaption>
      </figure>
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 sm:gap-6" data-plan-layout="grid">
      {plans.map((f, i) => (
        <figure key={f.id} className="group">
          <button
            type="button"
            onClick={() => open(items, i)}
            className="block w-full overflow-hidden rounded-2xl border border-sand bg-white p-3 transition hover:border-stone-400 sm:p-5"
            aria-label={`放大查看：${stripExt(f.name)}`}
          >
            <img src={f.url} alt={stripExt(f.name)} loading="lazy" className="mx-auto aspect-square w-full object-contain transition duration-500 group-hover:scale-[1.015]" />
          </button>
          <figcaption className="mt-2.5 flex items-start justify-between gap-3 px-1 text-[13px] leading-snug text-ink-mute">
            <span>
              <span className="mr-2 font-medium text-ink">{stripExt(f.name)}</span>
              {f.note}
            </span>
            <span className="shrink-0 text-xs text-stone-400">点开放大</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

/** 现场实拍图片墙（截帧、验房照片等） */
export function SiteGallery({ files }: { files: PublicFileView[] }) {
  const { open } = useLightbox();
  const list = siteImages(files);
  if (list.length === 0) return null;
  const items = toItems(list);
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {list.map((f, i) => (
        <figure key={f.id}>
          <button type="button" onClick={() => open(items, i)} className="block w-full overflow-hidden rounded-xl border border-sand bg-white" aria-label={`放大查看：${stripExt(f.name)}`}>
            <img src={f.url} alt={stripExt(f.name)} loading="lazy" className="aspect-[4/3] w-full object-cover" />
          </button>
          <figcaption className="mt-1.5 line-clamp-2 px-0.5 text-[12.5px] leading-snug text-ink-mute">{stripExt(f.name)}</figcaption>
        </figure>
      ))}
    </div>
  );
}

export function VideoBlock({ files, family }: { files: PublicFileView[]; family?: boolean }) {
  const video = pickVideo(files);
  const poster = pickPoster(files);
  if (!video) return null;
  return (
    <figure>
      <div className="overflow-hidden rounded-2xl border border-sand bg-ink">
        {video.available ? (
          <video
            src={video.url}
            poster={poster?.url}
            controls
            playsInline
            preload="metadata"
            className="aspect-video w-full bg-ink"
            {...{ 'webkit-playsinline': 'true', 'x5-playsinline': 'true', 'x5-video-player-type': 'h5-page' }}
          />
        ) : (
          <div className="relative aspect-video w-full">
            {poster && <img src={poster.url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />}
            <div className="relative flex h-full flex-col items-center justify-center gap-2 px-6 text-center text-paper">
              <Icon name="play" className="h-8 w-8 opacity-70" />
              <div className="text-sm">实拍视频还没放到服务器上</div>
              {family && <div className="max-w-sm text-xs text-paper/60">把视频放进 DATA_DIR/uploads/ 对应的位置，或在“资料”里重新上传即可。</div>}
            </div>
          </div>
        )}
      </div>
      <figcaption className="mt-2.5 px-1 text-[13px] leading-snug text-ink-mute">
        <span className="mr-2 font-medium text-ink">实拍视频</span>
        {video.note || stripExt(video.name)}
      </figcaption>
    </figure>
  );
}

export function fileThumbUrl(files: PublicFileView[], id: string | null | undefined): PublicFileView | undefined {
  if (!id) return undefined;
  const f = files.find((x) => x.id === id);
  return f && f.available && f.mime.startsWith('image/') ? f : undefined;
}
