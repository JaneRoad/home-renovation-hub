import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Visibility } from '../../shared/types';

type IconName =
  | 'plus'
  | 'trash'
  | 'copy'
  | 'check'
  | 'lock'
  | 'eye'
  | 'upload'
  | 'play'
  | 'close'
  | 'left'
  | 'right'
  | 'download'
  | 'link'
  | 'cloud'
  | 'file'
  | 'up'
  | 'down'
  | 'camera'
  | 'alert'
  | 'menu'
  | 'settings'
  | 'printer'
  | 'external'
  | 'sidebar';

const PATHS: Record<IconName, ReactNode> = {
  plus: <path d="M12 5v14M5 12h14" />,
  trash: <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />,
  copy: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h8" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  lock: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  ),
  upload: <path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />,
  play: <path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" stroke="none" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  left: <path d="M15 5l-7 7 7 7" />,
  right: <path d="M9 5l7 7-7 7" />,
  down: <path d="M6 9l6 6 6-6" />,
  up: <path d="M6 15l6-6 6 6" />,
  download: <path d="M12 4v12M7 11l5 5 5-5M4 20h16" />,
  link: <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />,
  cloud: <path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 9.5a4.3 4.3 0 0 1-.5 8.5H7Z" />,
  file: <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5ZM14 3v5h5" />,
  camera: (
    <>
      <path d="M4 8h3l2-3h6l2 3h3v11H4V8Z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  alert: <path d="M12 9v4M12 17h.01M10.3 4.2 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  sidebar: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
      <path d="M9.5 4.5v15" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </>
  ),
  printer: (
    <>
      <path d="M6 9V4h12v5" />
      <rect x="4" y="9" width="16" height="8" rx="2" />
      <path d="M7 14h10v6H7z" />
    </>
  ),
  external: <path d="M14 5h5v5M10 14L19 5M19 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" />,
};

export function Icon({ name, className = 'h-4 w-4' }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {PATHS[name]}
    </svg>
  );
}

export function Chapter({
  id,
  num,
  title,
  aside,
  children,
}: {
  id: string;
  num: string;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 pt-10 first:pt-2 sm:pt-12">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-sand pb-3">
        <h2 className="flex items-baseline gap-1.5 text-[19px] font-semibold tracking-tight text-ink sm:text-[21px]">
          <span className="text-walnut">{num}</span>
          <span>{title}</span>
        </h2>
        {aside}
      </header>
      <div className="space-y-7">{children}</div>
    </section>
  );
}

export function SubSection({
  id,
  num,
  title,
  aside,
  children,
  className = '',
}: {
  id?: string;
  num?: string;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div id={id} className={`scroll-mt-20 ${className}`}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-[15px] font-semibold text-ink sm:text-[15.5px]">
          {num && (
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded bg-linen px-1.5 text-[11.5px] font-semibold tabular-nums text-walnut">
              {num}
            </span>
          )}
          <span>{title}</span>
        </h3>
        {aside}
      </div>
      {children}
    </div>
  );
}

/** 兼容旧调用的通用章节包装 */
export function Section({
  id,
  eyebrow,
  title,
  aside,
  children,
  className = '',
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`scroll-mt-20 py-6 ${className}`}>
      <header className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-sand pb-3">
        <div>
          {eyebrow && <div className="eyebrow mb-1">{eyebrow}</div>}
          <h2 className="text-[18px] font-semibold tracking-tight text-ink">{title}</h2>
        </div>
        {aside}
      </header>
      {children}
    </section>
  );
}

export function ChipCheckList({
  options,
  selected,
  edit,
  onChange,
}: {
  options: string[];
  selected: string[];
  edit?: boolean;
  onChange?: (next: string[]) => void;
}) {
  const toggle = (opt: string) => {
    if (!edit || !onChange) return;
    if (selected.includes(opt)) onChange(selected.filter((x) => x !== opt));
    else onChange([...selected, opt]);
  };
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const on = selected.includes(opt);
        if (edit && onChange) {
          return (
            <button
              key={opt}
              type="button"
              onClick={() => toggle(opt)}
              aria-pressed={on}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[13px] transition ${
                on
                  ? 'border-walnut bg-walnut-wash font-medium text-walnut-deep'
                  : 'border-sand bg-white text-ink-mute hover:border-stone-400 hover:text-ink'
              }`}
            >
              <span
                className={`flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border text-[10px] ${
                  on ? 'border-walnut bg-walnut text-white' : 'border-stone-400/70 bg-white'
                }`}
              >
                {on ? '✓' : ''}
              </span>
              {opt}
            </button>
          );
        }
        return (
          <span
            key={opt}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[13px] ${
              on
                ? 'border-walnut/40 bg-walnut-wash/80 font-medium text-ink'
                : 'border-sand/80 bg-white/60 text-stone-500'
            }`}
          >
            <span
              className={`flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border text-[10px] ${
                on ? 'border-walnut bg-walnut text-white' : 'border-sand bg-white text-transparent'
              }`}
            >
              ✓
            </span>
            {opt}
          </span>
        );
      })}
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  multiline,
  rows = 3,
  className = '',
  type = 'text',
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
  className?: string;
  type?: string;
}) {
  return (
    <label className={`block ${className}`}>
      {label && <span className="field-label">{label}</span>}
      {multiline ? (
        <textarea className="field resize-y" rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className="field" type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

/** 一行一条的列表编辑；保留输入中的空行，保存时去掉 */
export function LinesField({
  label,
  value,
  onChange,
  rows = 3,
  hint = '一行一条',
  placeholder,
}: {
  label?: string;
  value: string[];
  onChange: (v: string[]) => void;
  rows?: number;
  hint?: string;
  placeholder?: string;
}) {
  const [raw, setRaw] = useState(value.join('\n'));
  const parse = (t: string) => t.split('\n').map((s) => s.trim()).filter(Boolean);
  useEffect(() => {
    if (parse(raw).join('\n') !== value.join('\n')) setRaw(value.join('\n'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <label className="block">
      {label && (
        <span className="field-label">
          {label}
          <span className="ml-2 font-normal text-stone-400">{hint}</span>
        </span>
      )}
      <textarea
        className="field resize-y"
        rows={Math.max(rows, raw.split('\n').length)}
        value={raw}
        placeholder={placeholder}
        onChange={(e) => {
          setRaw(e.target.value);
          onChange(parse(e.target.value));
        }}
      />
    </label>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: ReactNode }) {
  return (
    <label className="inline-flex cursor-pointer select-none items-center gap-2 text-[13.5px]">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 shrink-0 rounded-full transition ${checked ? 'bg-walnut' : 'bg-sand'}`}
      >
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${checked ? 'left-[18px]' : 'left-0.5'}`} />
      </button>
      {label && <span>{label}</span>}
    </label>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  size = 'md',
  ariaLabel,
}: {
  options: { value: T; label: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  size?: 'sm' | 'md';
  ariaLabel?: string;
}) {
  return (
    <div role="tablist" aria-label={ariaLabel} className="inline-flex rounded-full border border-sand bg-linen/90 p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={`rounded-full font-medium transition ${size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-[12.5px]'} ${
            value === o.value ? 'bg-ink text-paper shadow-sm' : 'text-ink-mute hover:text-ink'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function VisibilityToggle({
  value,
  onChange,
  publicLabel = '设计师可见',
  privateLabel = '仅家人',
}: {
  value: Visibility;
  onChange: (v: Visibility) => void;
  publicLabel?: string;
  privateLabel?: string;
}) {
  return (
    <Segmented
      size="sm"
      value={value}
      onChange={onChange}
      options={[
        { value: 'public', label: publicLabel },
        { value: 'private', label: privateLabel },
      ]}
    />
  );
}

export function PrivateBadge({ label = '仅家人' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-walnut/20 bg-walnut-wash px-1.5 py-0.5 text-[11px] font-medium text-walnut-deep">
      <Icon name="lock" className="h-2.5 w-2.5" />
      {label}
    </span>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="rounded-xl border border-dashed border-sand bg-white/60 px-4 py-7 text-center text-[13.5px] text-ink-mute">{children}</div>;
}

export function ConfirmButton({ onConfirm, children, label = '确定删除？' }: { onConfirm: () => void; children: ReactNode; label?: string }) {
  const [armed, setArmed] = useState(false);
  const t = useRef<number | null>(null);
  useEffect(() => () => void (t.current && window.clearTimeout(t.current)), []);
  return (
    <button
      type="button"
      className="btn-danger"
      onClick={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
          return;
        }
        setArmed(true);
        t.current = window.setTimeout(() => setArmed(false), 3000);
      }}
    >
      {armed ? label : children}
    </button>
  );
}
