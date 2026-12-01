import type { PublicFileView, HouseProfile, Person } from '../../shared/types';
import { HOUSE_FIELDS, filledOptionalHouseFields, visibleHouseFields } from '../../shared/constants';
import { useLightbox } from '../components/Lightbox';
import { pickHero } from '../components/Media';
import { PLAN_CATEGORY } from '../../shared/media';
import { Icon, TextField } from '../components/ui';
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
  const eyebrow = (kicker ?? house.community ?? '').trim();
  return (
    <header className="pt-8 sm:pt-14">
      {eyebrow && <div className="eyebrow mb-3">{eyebrow}</div>}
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
            <img
              src={hero.url}
              alt={hero.name}
              className={`aspect-[16/9] w-full sm:aspect-[21/9] ${hero.category === PLAN_CATEGORY ? 'bg-white object-contain p-4' : 'object-cover'}`}
            />
          </button>
          <figcaption className="mt-2 px-1 text-xs text-ink-mute">{hero.note || hero.name.replace(/\.[a-z0-9]{2,5}$/i, '')}</figcaption>
        </figure>
      )}
    </header>
  );
}

export function HouseFacts({ house, edit, onChange }: { house: HouseProfile; edit?: boolean; onChange?: (h: HouseProfile) => void }) {
  if (edit && onChange) {
    const legacy = filledOptionalHouseFields(house);
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          {HOUSE_FIELDS.map((f) => (
            <TextField key={f.key} label={f.label} value={house[f.key]} onChange={(v) => onChange({ ...house, [f.key]: v })} />
          ))}
        </div>
        {legacy.length > 0 && (
          <details className="rounded-2xl border border-dashed border-sand px-4 py-3 text-sm sm:px-5">
            <summary className="cursor-pointer text-ink-mute">以前填过的位置信息（装修用不到，可以清空）</summary>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {legacy.map((f) => (
                <TextField key={f.key} label={f.label} value={house[f.key]} onChange={(v) => onChange({ ...house, [f.key]: v })} />
              ))}
            </div>
          </details>
        )}
      </div>
    );
  }
  return (
    <dl className="grid grid-cols-1 gap-x-10 sm:grid-cols-2">
      {visibleHouseFields(house).map((f) => (
        <div key={f.key} className="flex gap-4 border-b border-sand/70 py-3.5">
          <dt className="w-20 shrink-0 text-sm text-ink-mute">{f.label}</dt>
          <dd className="text-[15px] text-ink">{house[f.key] || <span className="text-stone-400">—</span>}</dd>
        </div>
      ))}
    </dl>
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
