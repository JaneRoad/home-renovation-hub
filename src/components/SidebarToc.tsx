import { useEffect, useState } from 'react';
import { ALL_TOC_IDS, TOC_CHAPTERS } from './toc';
import { Icon } from './ui';

function useScrollSpy(ids: string[]) {
  const [active, setActive] = useState<string>(ids[0] ?? 'sec-house');

  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    if (els.length === 0) return;

    const update = () => {
      const offset = 136;
      let current = els[0].id;
      for (const el of els) {
        const top = el.getBoundingClientRect().top;
        if (top <= offset) current = el.id;
        else break;
      }
      setActive(current);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [ids]);

  return active;
}

function TocContent({ active, onPick, title }: { active: string; onPick?: (id: string) => void; title: string }) {
  const jump = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    onPick?.(id);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-sand/80 px-4 py-3">
        <div className="text-[11px] font-medium uppercase tracking-label text-ink-mute">目录大纲</div>
        <div className="mt-0.5 truncate text-[13px] font-medium text-ink">{title}</div>
      </div>
      <nav aria-label="文档目录" className="flex-1 space-y-3 overflow-y-auto px-2.5 py-3">
        {TOC_CHAPTERS.map((chap) => {
          const chapActive = active === chap.id || chap.children?.some((c) => c.id === active);
          return (
            <div key={chap.id}>
              <button
                type="button"
                onClick={() => jump(chap.id)}
                className={`block w-full rounded-lg px-2 py-1 text-left text-[12.5px] font-semibold transition ${
                  active === chap.id
                    ? 'bg-walnut-wash text-walnut-deep'
                    : chapActive
                      ? 'text-ink'
                      : 'text-ink-soft hover:bg-linen hover:text-ink'
                }`}
              >
                {chap.label}
              </button>
              {chap.children && (
                <ul className="mt-0.5 space-y-0.5 border-l border-sand pl-2.5 ml-2.5">
                  {chap.children.map((sub) => {
                    const isAct = active === sub.id;
                    return (
                      <li key={sub.id}>
                        <button
                          type="button"
                          onClick={() => jump(sub.id)}
                          className={`flex w-full items-baseline gap-1.5 rounded-md px-2 py-1 text-left text-[12.5px] leading-snug transition ${
                            isAct
                              ? 'bg-walnut-wash font-medium text-walnut-deep'
                              : 'text-ink-mute hover:bg-linen/80 hover:text-ink'
                          }`}
                        >
                          <span className="w-4 shrink-0 tabular-nums text-[11px] text-stone-400">{sub.num}.</span>
                          <span className="truncate">{sub.label}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );
}

export function SidebarToc({
  title,
  desktopOpen,
  mobileOpen,
  onCloseMobile,
}: {
  title: string;
  desktopOpen: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const active = useScrollSpy(ALL_TOC_IDS);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {desktopOpen && (
        <aside className="no-print hidden w-[240px] shrink-0 border-r border-sand bg-paper lg:block">
          <div className="sticky top-[52px] h-[calc(100vh-52px)]">
            <TocContent active={active} title={title} />
          </div>
        </aside>
      )}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal aria-label="文档目录">
          <div className="fixed inset-0 bg-ink/35 backdrop-blur-[1px]" onClick={onCloseMobile} />
          <div className="animate-fade relative z-10 flex h-full w-[276px] max-w-[82vw] flex-col border-r border-sand bg-paper shadow-xl">
            <div className="flex h-[52px] items-center justify-between border-b border-sand px-4">
              <span className="text-[13.5px] font-semibold text-ink">目录导航</span>
              <button type="button" onClick={onCloseMobile} className="rounded-lg p-1.5 text-ink-mute hover:bg-linen hover:text-ink" aria-label="关闭目录">
                <Icon name="close" className="h-4 w-4" />
              </button>
            </div>
            <div className="min-h-0 flex-1">
              <TocContent active={active} title={title} onPick={onCloseMobile} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
