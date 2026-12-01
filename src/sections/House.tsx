import type { PublicFileView, HouseProfile, HousePrivate, Person } from '../../shared/types';
import { HOUSE_FIELDS, HOUSE_PRIVATE_FIELDS } from '../../shared/constants';
import { useLightbox } from '../components/Lightbox';
import { pickHero } from '../components/Media';
import { Icon, PrivateBadge, TextField } from '../components/ui';
import { uid } from '../lib/format';

export function Hero({
  house,
  files,
  edit,
  onChange,
  kicker,
}: {
  house: HouseProfile;
  files: PublicFileView[];
  edit?: boolean;
  onChange?: (h: HouseProfile) => void;
  kicker?: string;
}) {
  const { open } = useLightbox();
  const hero = pickHero(files);
  return (
    <header className="pt-8 sm:pt-14">
      <div className="eyebrow mb-3">{kicker ?? house.community}</div>
      {edit && onChange ? (
        <input
          className="display w-full border-b border-dashed border-sand bg-transparent pb-1 text-[40px] leading-tight outline-none focus:border-walnut sm:text-[56px]"
          value={house.name}
          onChange={(e) => onChange({ ...house, name: e.target.value })}
          aria-label="房子名称"
        />
      ) : (
        <h1 className="display text-[40px] leading-[1.1] sm:text-[60px]">{house.name}</h1>
      )}
      <p className="mt-3 text-[15px] text-ink-soft sm:text-lg">
        {[house.area, house.layout, house.floor, house.handover].filter((x) => x && x.trim()).join(' · ')}
      </p>
      {hero && (
        <figure className="mt-8 sm:mt-10">
          <button
            type="button"
            className="block w-full overflow-hidden rounded-2xl"
            onClick={() => open([{ kind: 'image', src: hero.url, caption: hero.note || hero.name }])}
          >
            <img src={hero.url} alt={hero.name} className="aspect-[16/9] w-full object-cover sm:aspect-[21/9]" />
          </button>
          <figcaption className="mt-2 px-1 text-xs text-ink-mute">{hero.note || hero.name.replace(/\.[a-z0-9]{2,5}$/i, '')}</figcaption>
        </figure>
      )}
    </header>
  );
}

export function HouseFacts({
  house,
  edit,
  onChange,
  privateData,
  onPrivateChange,
}: {
  house: HouseProfile;
  edit?: boolean;
  onChange?: (h: HouseProfile) => void;
  privateData?: HousePrivate;
  onPrivateChange?: (p: HousePrivate) => void;
}) {
  if (edit && onChange) {
    return (
      <div className="space-y-8">
        <div className="grid gap-4 sm:grid-cols-2">
          {HOUSE_FIELDS.map((f) => (
            <TextField key={f.key} label={f.label} value={house[f.key]} onChange={(v) => onChange({ ...house, [f.key]: v })} />
          ))}
        </div>
        {privateData && onPrivateChange && (
          <div className="rounded-2xl border border-walnut/20 bg-walnut-wash/50 p-4 sm:p-6">
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-walnut-deep">
              购房与费用 <PrivateBadge />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {HOUSE_PRIVATE_FIELDS.map((f) => (
                <TextField
                  key={f.key}
                  label={f.label}
                  multiline={f.multiline}
                  rows={2}
                  value={privateData[f.key]}
                  onChange={(v) => onPrivateChange({ ...privateData, [f.key]: v })}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="space-y-8">
      <dl className="grid grid-cols-1 gap-x-10 sm:grid-cols-2">
        {HOUSE_FIELDS.map((f) => (
          <div key={f.key} className="flex gap-4 border-b border-sand/70 py-3.5">
            <dt className="w-20 shrink-0 text-sm text-ink-mute">{f.label}</dt>
            <dd className="text-[15px] text-ink">{house[f.key]}</dd>
          </div>
        ))}
      </dl>
      {privateData && (
        <div className="rounded-2xl bg-walnut-wash/60 p-4 sm:p-6">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-walnut-deep">
            购房与费用 <PrivateBadge />
          </div>
          <dl className="grid gap-x-10 gap-y-2 sm:grid-cols-2">
            {HOUSE_PRIVATE_FIELDS.map((f) => (
              <div key={f.key} className="flex gap-4 py-1">
                <dt className="w-20 shrink-0 text-sm text-ink-mute">{f.label}</dt>
                <dd className="whitespace-pre-line text-[15px]">{privateData[f.key] || <span className="text-stone-400">—</span>}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}

export function PeopleList({ people, edit, onChange }: { people: Person[]; edit?: boolean; onChange?: (p: Person[]) => void }) {
  if (edit && onChange) {
    const set = (i: number, patch: Partial<Person>) => onChange(people.map((p, j) => (j === i ? { ...p, ...patch } : p)));
    return (
      <div className="space-y-4">
        {people.map((p, i) => (
          <div key={p.id} className="card grid gap-3 p-4 sm:grid-cols-[160px_160px_1fr_auto] sm:items-start">
            <TextField label="称呼" value={p.name} onChange={(v) => set(i, { name: v })} />
            <TextField label="身份" value={p.role} onChange={(v) => set(i, { role: v })} />
            <TextField label="生活习惯和需要" multiline rows={2} value={p.note} onChange={(v) => set(i, { note: v })} />
            <button type="button" className="btn-danger mt-6 self-start" onClick={() => onChange(people.filter((_, j) => j !== i))}>
              <Icon name="trash" className="h-3.5 w-3.5" />
              删除
            </button>
          </div>
        ))}
        <button type="button" className="btn" onClick={() => onChange([...people, { id: uid('p'), name: '', role: '', note: '' }])}>
          <Icon name="plus" /> 加一位
        </button>
      </div>
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {people.map((p) => (
        <div key={p.id} className="card p-5">
          <div className="flex items-baseline gap-2">
            <span className="display text-xl">{p.name}</span>
            <span className="text-sm text-ink-mute">{p.role}</span>
          </div>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{p.note}</p>
        </div>
      ))}
    </div>
  );
}
