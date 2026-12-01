import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from './ui';

export interface LightboxItem {
  kind: 'image' | 'video';
  src: string;
  caption?: string;
  downloadUrl?: string;
}

interface LightboxApi {
  open: (items: LightboxItem[], index?: number) => void;
}

const Ctx = createContext<LightboxApi>({ open: () => undefined });

export function useLightbox() {
  return useContext(Ctx);
}

export function LightboxProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<LightboxItem[] | null>(null);
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  const open = useCallback((list: LightboxItem[], i = 0) => {
    setItems(list);
    setIndex(i);
    setZoom(false);
  }, []);
  const close = useCallback(() => setItems(null), []);
  const go = useCallback(
    (d: number) => {
      if (!items) return;
      setZoom(false);
      setIndex((i) => (i + d + items.length) % items.length);
    },
    [items],
  );

  useEffect(() => {
    if (!items) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [items, close, go]);

  const item = items?.[index];

  return (
    <Ctx.Provider value={{ open }}>
      {children}
      {items && item && (
        <div className="animate-fade fixed inset-0 z-50 flex flex-col bg-[#141311]/95 text-paper" role="dialog" aria-modal>
          <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))]">
            <div className="text-xs text-paper/60">
              {items.length > 1 ? `${index + 1} / ${items.length}` : ''}
              {item.kind === 'image' && <span className="ml-3 hidden sm:inline">点图片放大，再点一次还原</span>}
            </div>
            <div className="flex items-center gap-1">
              {item.downloadUrl && (
                <a href={item.downloadUrl} className="rounded-full p-2 text-paper/80 hover:bg-white/10" aria-label="下载">
                  <Icon name="download" className="h-5 w-5" />
                </a>
              )}
              <button type="button" onClick={close} className="rounded-full p-2 text-paper/80 hover:bg-white/10" aria-label="关闭">
                <Icon name="close" className="h-6 w-6" />
              </button>
            </div>
          </div>
          <div
            ref={scroller}
            className={`relative flex-1 ${zoom ? 'overflow-auto' : 'flex items-center justify-center overflow-hidden'}`}
            onClick={(e) => {
              if (e.target === e.currentTarget && !zoom) close();
            }}
            onTouchStart={(e) => {
              if (zoom) return;
              touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
            }}
            onTouchEnd={(e) => {
              if (zoom || !touch.current) return;
              const dx = e.changedTouches[0].clientX - touch.current.x;
              const dy = e.changedTouches[0].clientY - touch.current.y;
              touch.current = null;
              if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
              else if (dy > 110 && Math.abs(dy) > Math.abs(dx) * 1.5) close();
            }}
          >
            {item.kind === 'image' ? (
              <img
                key={item.src}
                src={item.src}
                alt={item.caption ?? ''}
                onClick={(e) => {
                  const img = e.currentTarget;
                  const rect = img.getBoundingClientRect();
                  const rx = (e.clientX - rect.left) / rect.width;
                  const ry = (e.clientY - rect.top) / rect.height;
                  setZoom((z) => {
                    if (!z) {
                      requestAnimationFrame(() => {
                        const el = scroller.current;
                        if (!el) return;
                        el.scrollLeft = el.scrollWidth * rx - el.clientWidth / 2;
                        el.scrollTop = el.scrollHeight * ry - el.clientHeight / 2;
                      });
                    }
                    return !z;
                  });
                }}
                className={
                  zoom
                    ? 'max-w-none cursor-zoom-out select-none'
                    : 'max-h-full max-w-full cursor-zoom-in select-none object-contain px-2'
                }
                style={zoom ? { width: 'max(220%, 1400px)' } : undefined}
                draggable={false}
              />
            ) : (
              <video
                key={item.src}
                src={item.src}
                controls
                autoPlay
                playsInline
                preload="metadata"
                className="max-h-full max-w-full"
                {...{ 'webkit-playsinline': 'true', 'x5-playsinline': 'true' }}
              />
            )}
            {items.length > 1 && !zoom && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  className="absolute left-2 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/10 p-2.5 hover:bg-white/20 sm:block"
                  aria-label="上一张"
                >
                  <Icon name="left" className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  className="absolute right-2 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/10 p-2.5 hover:bg-white/20 sm:block"
                  aria-label="下一张"
                >
                  <Icon name="right" className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
          {item.caption && (
            <div className="px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 text-center text-[13px] leading-relaxed text-paper/75">{item.caption}</div>
          )}
        </div>
      )}
    </Ctx.Provider>
  );
}
