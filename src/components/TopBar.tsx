import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useOptionalHub } from '../hub';
import { formatDateTime } from '../lib/format';
import { Icon, Segmented } from './ui';

function SaveState() {
  const hub = useOptionalHub();
  if (!hub) return null;
  const { status, savedAt, error, edit } = hub;
  if (!edit && status !== 'error') return null;
  const text =
    status === 'saving'
      ? '保存中…'
      : status === 'error'
        ? error ?? '保存失败'
        : savedAt
          ? `已保存 ${formatDateTime(savedAt).split(' ').pop()}`
          : '自动保存';
  return (
    <span className={`hidden max-w-[160px] truncate text-[12px] md:inline ${status === 'error' ? 'text-rust' : 'text-ink-mute'}`} title={text}>
      {text}
    </span>
  );
}

function ExportMenu({ onCopyBrief, onPrint }: { onCopyBrief?: () => void; onPrint: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('mousedown', onDoc);
    return () => window.removeEventListener('mousedown', onDoc);
  }, [open]);

  if (!onCopyBrief) {
    return (
      <button type="button" className="btn" onClick={onPrint}>
        <Icon name="printer" className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">打印 / 导出</span>
      </button>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button type="button" className="btn" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <Icon name="download" className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">导出</span>
      </button>
      {open && (
        <div className="animate-fade absolute right-0 top-full z-50 mt-1.5 w-48 rounded-xl border border-sand bg-white p-1.5 shadow-lg">
          <button
            type="button"
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] text-ink-soft hover:bg-linen hover:text-ink"
            onClick={() => {
              setOpen(false);
              onCopyBrief();
            }}
          >
            <Icon name="copy" className="h-3.5 w-3.5 text-walnut" />
            复制纯文本发设计师
          </button>
          <button
            type="button"
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] text-ink-soft hover:bg-linen hover:text-ink"
            onClick={() => {
              setOpen(false);
              onPrint();
            }}
          >
            <Icon name="printer" className="h-3.5 w-3.5 text-walnut" />
            打印 / 另存 PDF
          </button>
        </div>
      )}
    </div>
  );
}

export function DocTopBar({
  title,
  onToggleSidebar,
  onCopyBrief,
  onOpenSettings,
  rightExtra,
  canEdit = false,
}: {
  title: string;
  onToggleSidebar: () => void;
  onCopyBrief?: () => void;
  onOpenSettings?: () => void;
  rightExtra?: ReactNode;
  canEdit?: boolean;
}) {
  const hub = useOptionalHub();
  const edit = canEdit && !!hub?.edit;

  return (
    <header
      className={`no-print sticky top-0 z-40 h-[52px] border-b bg-paper/95 backdrop-blur-md transition-colors ${
        edit ? 'border-walnut/50' : 'border-sand'
      }`}
    >
      <div className="flex h-full items-center justify-between gap-2 px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-transparent text-ink-soft transition hover:border-sand hover:bg-white hover:text-ink"
            aria-label="切换目录"
            title="展开或收起目录"
          >
            <Icon name="sidebar" className="hidden h-4 w-4 lg:block" />
            <Icon name="menu" className="h-4 w-4 lg:hidden" />
          </button>
          <div className="flex min-w-0 items-center gap-2">
            <img src="/favicon.svg" alt="" className="h-5 w-5 shrink-0" />
            <span className="truncate text-[14px] font-semibold tracking-tight text-ink sm:text-[14.5px]">{title}</span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <SaveState />
          <a
            href="./showroom/"
            className="btn border-walnut/35 bg-walnut-wash/80 text-walnut-deep hover:border-walnut hover:bg-walnut hover:text-paper"
            title="进入 720° 全景展厅"
          >
            <span className="hidden sm:inline">720° 全景展厅 ↗</span>
            <span className="sm:hidden">720° ↗</span>
          </a>
          {canEdit && hub && (
            <Segmented
              ariaLabel="阅读或编辑"
              value={hub.edit ? 'edit' : 'read'}
              onChange={(v) => hub.setEdit(v === 'edit')}
              options={[
                { value: 'read', label: '阅读' },
                { value: 'edit', label: '编辑' },
              ]}
            />
          )}
          <ExportMenu onCopyBrief={onCopyBrief} onPrint={() => window.print()} />
          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-sand bg-white text-ink-soft transition hover:border-stone-400 hover:text-ink"
              aria-label="设置"
              title="分享、同步与账号设置"
            >
              <Icon name="settings" className="h-4 w-4" />
            </button>
          )}
          {rightExtra}
        </div>
      </div>
    </header>
  );
}
