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
  | 'alert';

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
};

export function Icon({ name, className = 'h-4 w-4' }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {PATHS[name]}
    </svg>
  );
}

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
    <section id={id} className={`scroll-mt-28 py-10 sm:py-14 ${className}`}>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-sand pb-4 sm:mb-8">
        <div>
          {eyebrow && <div className="eyebrow mb-1.5">{eyebrow}</div>}
          <h2 className="display text-[26px] leading-tight sm:text-[32px]">{title}</h2>
        </div>
        {aside}
      </header>
      {children}
    </section>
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
  rows = 4,
  hint = '一行一条',
}: {
  label?: string;
  value: string[];
  onChange: (v: string[]) => void;
  rows?: number;
  hint?: string;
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
          <span className="ml-2 text-stone-400">{hint}</span>
        </span>
      )}
      <textarea
        className="field resize-y [field-sizing:content]"
        rows={Math.max(rows, raw.split('\n').length)}
        value={raw}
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
    <label className="inline-flex cursor-pointer select-none items-center gap-2 text-sm">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-10 shrink-0 rounded-full transition ${checked ? 'bg-walnut' : 'bg-sand'}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[18px]' : 'left-0.5'}`} />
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
    <div role="tablist" aria-label={ariaLabel} className="inline-flex rounded-full border border-sand bg-linen/70 p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={`rounded-full transition ${size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3.5 py-1 text-[13px]'} ${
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
    <span className="inline-flex items-center gap-1 rounded-full bg-walnut-wash px-2 py-0.5 text-[11px] text-walnut-deep">
      <Icon name="lock" className="h-3 w-3" />
      {label}
    </span>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="rounded-xl border border-dashed border-sand px-4 py-8 text-center text-sm text-ink-mute">{children}</div>;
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
