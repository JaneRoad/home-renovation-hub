import type { PublicFileView, RoomMapBox } from '../../shared/types';
import { stripExt } from '../../shared/media';
import { useLightbox } from './Lightbox';

/**
 * 原朝向缩略户型图 + 精准 SVG 红框高亮该房间（绝不翻转图纸）。
 * 坐标使用 0–100 百分比，直接叠加在原始图片宽高盒上，保证任意缩放下完全贴合墙体。
 */
export function FloorPlanHighlight({
  planFile,
  boxes,
  roomName,
  area,
}: {
  planFile?: PublicFileView;
  boxes?: RoomMapBox[];
  roomName: string;
  area?: string;
}) {
  const { open } = useLightbox();

  if (!planFile) {
    return (
      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-lg border border-dashed border-sand bg-paper px-3 text-center text-xs text-ink-mute">
        <span className="font-medium text-ink">{roomName}</span>
        {area && <span className="mt-0.5 tabular-nums text-walnut">{area}</span>}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() =>
        open([
          {
            kind: 'image',
            src: planFile.url,
            caption: `${roomName}${area ? `（${area}）` : ''} · ${stripExt(planFile.name)}`,
            downloadUrl: `${planFile.url}?download=1`,
          },
        ])
      }
      className="group relative block w-full overflow-hidden rounded-lg border border-sand bg-white p-1 text-left transition hover:border-walnut-light"
      aria-label={`查看 ${roomName} 户型定位`}
    >
      <div className="relative w-full">
        <img src={planFile.url} alt={`${roomName} 户型定位`} loading="lazy" className="block w-full select-none" />
        {boxes && boxes.length > 0 && (
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden
          >
            {boxes.map((b, i) => (
              <rect
                key={i}
                x={b.x}
                y={b.y}
                width={b.w}
                height={b.h}
                rx={0.8}
                fill="rgba(200, 75, 49, 0.14)"
                stroke="#C84B31"
                strokeWidth={1.15}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
        )}
      </div>
    </button>
  );
}
