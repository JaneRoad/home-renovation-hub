import type { ReactNode } from 'react';
import { useHub } from '../hub';
import { formatDateTime } from '../lib/format';
import { linkProps } from '../lib/router';
import { Segmented } from './ui';

export const NAV = [
  { to: '/', label: '概览' },
  { to: '/progress', label: '进度' },
  { to: '/files', label: '资料' },
  { to: '/brief', label: '需求包' },
  { to: '/settings', label: '设置' },
];

function Brand({ title, subtitle }: { title?: string; subtitle?: string }) {
  return (
    <a {...linkProps('/')} className="flex min-w-0 items-center gap-2.5">
      <img src="/favicon.svg" alt="" className="h-7 w-7 shrink-0" />
      <span className="truncate font-serif text-[16px] font-semibold tracking-tight">
        {title || '装修协同站'}
        {subtitle && <span className="ml-2 font-sans text-xs font-normal text-ink-mute">{subtitle}</span>}
      </span>
    </a>
  );
}

function SaveState() {
  const { status, savedAt, error, edit } = useHub();
  if (!edit && status !== 'error') return null;
  const text =
    status === 'saving' ? '保存中…' : status === 'error' ? error ?? '保存失败' : savedAt ? `已保存 ${formatDateTime(savedAt).split(' ').pop()}` : '改动会自动保存';
  return (
    <span className={`hidden max-w-[220px] truncate text-xs sm:inline ${status === 'error' ? 'text-rust' : 'text-ink-mute'}`} title={text}>
      {text}
    </span>
  );
}

export function FamilyTopBar({ path }: { path: string }) {
  const { edit, setEdit, status, state } = useHub();
  return (
    <div className={`sticky top-0 z-40 border-b bg-paper/90 backdrop-blur-md transition-colors ${edit ? 'border-walnut/50' : 'border-sand'}`}>
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-5">
        <Brand title={state.house.name} />
        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <a
              key={n.to}
              {...linkProps(n.to)}
              className={`rounded-full px-3 py-1.5 text-[13.5px] transition ${path === n.to ? 'bg-linen text-ink' : 'text-ink-mute hover:text-ink'}`}
            >
              {n.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <SaveState />
          {edit && <span className={`h-2 w-2 rounded-full sm:hidden ${status === 'error' ? 'bg-rust' : status === 'saving' ? 'bg-walnut-light' : 'bg-moss'}`} />}
          <Segmented
            ariaLabel="阅读或编辑"
            value={edit ? 'edit' : 'read'}
            onChange={(v) => setEdit(v === 'edit')}
            options={[
              { value: 'read', label: '阅读' },
              { value: 'edit', label: '编辑' },
            ]}
          />
        </div>
      </div>
      <nav className="no-scrollbar mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 pb-2 md:hidden">
        {NAV.map((n) => (
          <a
            key={n.to}
            {...linkProps(n.to)}
            className={`shrink-0 rounded-full px-3.5 py-1 text-[13.5px] transition ${path === n.to ? 'bg-ink text-paper' : 'text-ink-mute'}`}
          >
            {n.label}
          </a>
        ))}
      </nav>
    </div>
  );
}

export function GuestTopBar({ right }: { right?: ReactNode }) {
  return (
    <div className="sticky top-0 z-40 border-b border-sand bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-5">
        <Brand subtitle="装修需求包" />
        {right}
      </div>
    </div>
  );
}
