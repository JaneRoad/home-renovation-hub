import type { HouseProfile, OccupancyStage, Person, PublicFileView, SiteNote } from '../../shared/types';
import { HOUSE_FIELDS, filledOptionalHouseFields, visibleHouseFields } from '../../shared/constants';
import { PlanFigures, SiteGallery, VideoBlock, pickVideo } from '../components/Media';
import { siteImages } from '../../shared/media';
import { Icon, LinesField, SubSection, TextField } from '../components/ui';
import { uid } from '../lib/format';
import { SiteNoteList } from './Style';

/** 极简文档头（无巨幅窗外头图、无大字号衬线体） */
export function DocHeader({
  house,
  updatedAt,
  edit,
  onChange,
  subtitle,
}: {
  house: HouseProfile;
  updatedAt?: string;
  edit?: boolean;
  onChange?: (h: HouseProfile) => void;
  subtitle?: string;
}) {
  const facts = visibleHouseFields(house);
  return (
    <header className="border-b border-sand pb-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="eyebrow">{subtitle || '家庭装修需求与协同总控'}</div>
        {updatedAt && (
          <span className="text-[11.5px] tabular-nums text-stone-500">
            更新于 {new Date(updatedAt).toLocaleDateString('zh-CN', { timeZone: 'Asia/Shanghai' })}
          </span>
        )}
      </div>
      {edit && onChange ? (
        <input
          className="mt-2 w-full border-b border-dashed border-walnut/40 bg-transparent pb-1 text-[24px] font-semibold tracking-tight text-ink outline-none focus:border-walnut sm:text-[28px]"
          value={house.name}
          onChange={(e) => onChange({ ...house, name: e.target.value })}
          aria-label="文档标题"
        />
      ) : (
        <h1 className="mt-1.5 text-[24px] font-semibold tracking-tight text-ink sm:text-[28px]">{house.name}</h1>
      )}
      <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-sand bg-sand sm:grid-cols-3 lg:grid-cols-5">
        {facts.map((f) => (
          <div key={f.key} className="bg-white px-3.5 py-2.5 last:odd:col-span-2 sm:last:odd:col-span-1">
            <dt className="text-[11px] font-medium text-ink-mute">{f.label}</dt>
            <dd className="mt-0.5 text-[13.5px] font-medium text-ink tabular-nums">{house[f.key] || '—'}</dd>
          </div>
        ))}
      </dl>
    </header>
  );
}

/** 保持导出以兼容单测和房屋参数编辑 */
export function HouseFacts({ house, edit, onChange }: { house: HouseProfile; edit?: boolean; onChange?: (h: HouseProfile) => void }) {
  if (edit && onChange) {
    const legacy = filledOptionalHouseFields(house);
    return (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          {HOUSE_FIELDS.map((f) => (
            <TextField key={f.key} label={f.label} value={house[f.key]} onChange={(v) => onChange({ ...house, [f.key]: v })} />
          ))}
        </div>
        {legacy.length > 0 && (
          <details className="rounded-xl border border-dashed border-sand px-4 py-3 text-sm">
            <summary className="cursor-pointer text-ink-mute">以前填过的位置信息（装修用不到，可以清空）</summary>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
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
    <dl className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
      {visibleHouseFields(house).map((f) => (
        <div key={f.key} className="flex gap-3 border-b border-sand/70 py-2.5">
          <dt className="w-20 shrink-0 text-[13px] text-ink-mute">{f.label}</dt>
          <dd className="text-[13.5px] text-ink">{house[f.key] || <span className="text-stone-400">—</span>}</dd>
        </div>
      ))}
    </dl>
  );
}

/** 1. 户型平面图与尺寸：左官方户型图｜中带尺寸实测图｜右交付现状与复尺边界 */
export function HousePlanComparison({
  house,
  files,
  family,
  edit,
  onChangeHouse,
}: {
  house: HouseProfile;
  files: PublicFileView[];
  family?: boolean;
  edit?: boolean;
  onChangeHouse?: (h: HouseProfile) => void;
}) {
  const highlights = house.deliveryHighlights ?? [
    `${house.floor} · ${house.layout} · ${house.handover}`,
    `标注面积 ${house.area}，施工与定制前须以原竣工图及现场激光复尺为准`,
    '不依据宣传户型图墙线粗细判断承重墙，梁底净高与管井位置现场核对',
  ];

  return (
    <SubSection id="sec-plans" num="1" title="户型平面图与尺寸">
      <div className="grid gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(240px,1fr)]">
        <div className="min-w-0">
          <PlanFigures files={files} family={family} />
        </div>

        <div className="flex flex-col rounded-xl border border-sand bg-tint-warm/70">
          <div className="border-b border-sand/80 bg-linen/70 px-3.5 py-2 text-[12px] font-semibold text-ink">
            交付现状与复尺说明
          </div>
          <div className="flex-1 p-3.5">
            {edit && onChangeHouse ? (
              <div className="space-y-3">
                <HouseFacts house={house} edit onChange={onChangeHouse} />
                <LinesField
                  label="交付与复尺要点"
                  rows={4}
                  value={highlights}
                  onChange={(v) => onChangeHouse({ ...house, deliveryHighlights: v })}
                />
              </div>
            ) : (
              <>
                <dl className="space-y-2 border-b border-sand/70 pb-3 text-[13px]">
                  <div className="flex justify-between gap-2">
                    <dt className="shrink-0 text-ink-mute">面积口径</dt>
                    <dd className="text-right font-medium tabular-nums text-ink">{house.area || '—'}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="shrink-0 text-ink-mute">户型格局</dt>
                    <dd className="text-right font-medium text-ink">{house.layout || '—'}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="shrink-0 text-ink-mute">楼层位置</dt>
                    <dd className="text-right font-medium text-ink">{house.floor || '—'}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="shrink-0 text-ink-mute">交付条件</dt>
                    <dd className="text-right font-medium text-ink">{house.handover || '—'}</dd>
                  </div>
                </dl>
                <ul className="mt-3 space-y-2">
                  {highlights.map((item, idx) => (
                    <li key={idx} className="flex gap-2 text-[13px] leading-relaxed text-ink-soft">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-walnut" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </div>
    </SubSection>
  );
}

/** 2. 毛坯实拍（视频 + 精选缩略图 + 验房重点观察） */
export function SiteMediaSection({
  files,
  siteNotes,
  family,
  edit,
  onChangeNotes,
}: {
  files: PublicFileView[];
  siteNotes: SiteNote[];
  family?: boolean;
  edit?: boolean;
  onChangeNotes?: (n: SiteNote[]) => void;
}) {
  const hasVideo = !!pickVideo(files);
  const imgs = siteImages(files);

  return (
    <SubSection id="sec-site" num="2" title="毛坯实拍与验房要点">
      <div className="space-y-4">
        {(hasVideo || imgs.length > 0) && (
          <div className={`grid gap-3 ${hasVideo && imgs.length > 0 ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]' : ''}`}>
            {hasVideo && <VideoBlock files={files} family={family} compact />}
            {imgs.length > 0 && (
              <div className="rounded-xl border border-sand bg-white p-3">
                <div className="mb-2 flex items-center justify-between text-[12px]">
                  <span className="font-medium text-ink">空间实拍截帧</span>
                  <span className="text-[11px] text-ink-mute">共 {imgs.length} 张 · 点击放大</span>
                </div>
                <SiteGallery files={files} />
              </div>
            )}
          </div>
        )}

        {(siteNotes.length > 0 || edit) && (
          <div className="rounded-xl border border-sand bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[13px] font-semibold text-ink">现场观察与验房重点</span>
              <span className="text-[11.5px] text-ink-mute">带红色标记项须收房复检</span>
            </div>
            <SiteNoteList notes={siteNotes} files={files} edit={edit} onChange={onChangeNotes} />
          </div>
        )}
      </div>
    </SubSection>
  );
}

/** 7. 常驻成员（双栏卡片） */
export function PeopleList({ people, edit, onChange }: { people: Person[]; edit?: boolean; onChange?: (p: Person[]) => void }) {
  if (edit && onChange) {
    const set = (i: number, patch: Partial<Person>) => onChange(people.map((p, j) => (j === i ? { ...p, ...patch } : p)));
    return (
      <div className="space-y-3">
        {people.map((p, i) => (
          <div key={p.id} className="card space-y-3 p-4">
            <div className="grid gap-3 sm:grid-cols-[150px_160px_1fr_auto] sm:items-start">
              <TextField label="称呼" value={p.name} onChange={(v) => set(i, { name: v })} />
              <TextField label="职业 / 身份" value={p.role} onChange={(v) => set(i, { role: v })} />
              <TextField label="居住与使用习惯" multiline rows={2} value={p.note} onChange={(v) => set(i, { note: v })} />
              <button type="button" className="btn-danger self-start sm:mt-6" onClick={() => onChange(people.filter((_, j) => j !== i))}>
                <Icon name="trash" className="h-3.5 w-3.5" /> 删除
              </button>
            </div>
            <div className="space-y-2 border-t border-sand/70 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-ink-mute">细分标签（可选）</span>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => set(i, { traits: [...(p.traits ?? []), { label: '', value: '' }] })}
                >
                  <Icon name="plus" className="h-3 w-3" /> 加一项
                </button>
              </div>
              {(p.traits ?? []).map((t, ti) => (
                <div key={ti} className="grid grid-cols-[110px_1fr_auto] gap-2">
                  <input
                    className="field"
                    placeholder="维度"
                    value={t.label}
                    onChange={(e) =>
                      set(i, { traits: (p.traits ?? []).map((x, xj) => (xj === ti ? { ...x, label: e.target.value } : x)) })
                    }
                  />
                  <input
                    className="field"
                    placeholder="说明"
                    value={t.value}
                    onChange={(e) =>
                      set(i, { traits: (p.traits ?? []).map((x, xj) => (xj === ti ? { ...x, value: e.target.value } : x)) })
                    }
                  />
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={() => set(i, { traits: (p.traits ?? []).filter((_, xj) => xj !== ti) })}
                  >
                    <Icon name="close" className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
        <button type="button" className="btn" onClick={() => onChange([...people, { id: uid('p'), name: '', role: '', note: '', traits: [] }])}>
          <Icon name="plus" className="h-3.5 w-3.5" /> 添加常驻成员
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-3.5 sm:grid-cols-2">
      {people.map((p, idx) => (
        <div
          key={p.id}
          className={`rounded-xl border border-sand p-4 ${idx % 2 === 0 ? 'bg-tint-warm/70' : 'bg-white'}`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-sand/70 pb-2.5">
            <div className="flex items-baseline gap-2">
              <span className="text-[15.5px] font-semibold text-ink">{p.name}</span>
              {p.role && (
                <span className="rounded-md border border-sand bg-white px-2 py-0.5 text-[11.5px] font-medium text-walnut">
                  {p.role}
                </span>
              )}
            </div>
          </div>
          {p.note && <p className="mt-2.5 text-[13.5px] leading-relaxed text-ink-soft">{p.note}</p>}
          {p.traits && p.traits.length > 0 && (
            <dl className="mt-3 space-y-1.5 border-t border-sand/60 pt-2.5 text-[13px]">
              {p.traits.map((t, ti) => (
                <div key={ti} className="flex gap-2.5">
                  <dt className="w-20 shrink-0 text-ink-mute">{t.label}</dt>
                  <dd className="text-ink-soft">{t.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      ))}
    </div>
  );
}

export const DEFAULT_OCCUPANCY: OccupancyStage[] = [
  { id: 'occ-1', period: '入住～2年', plan: '两位常住：主卧套房 + 卧室 D 电竞区 + 卧室 B 静音书房客卧 + 卧室 A 力量健身房', beds: '1 张主床 + 卧室 B 1.5m 折叠沙发床' },
  { id: 'occ-2', period: '2～5年', plan: '不作不可逆格局破坏，卧室 B 预留父母偶来短住弹性', beds: '2 张床' },
  { id: 'occ-3', period: '5～10年', plan: '卧室 A 力量房无不可逆固定木作，可按阶段平滑转换为独立卧室', beds: '2–3 张床' },
  { id: 'occ-4', period: '10年以上', plan: '长期自住，强调耐久好打理与机电检修便利', beds: '2–3 张床' },
];

/** 8. 未来用房动态考虑 */
export function OccupancyTable({
  stages,
  edit,
  onChange,
}: {
  stages?: OccupancyStage[];
  edit?: boolean;
  onChange?: (next: OccupancyStage[]) => void;
}) {
  const list = stages && stages.length > 0 ? stages : DEFAULT_OCCUPANCY;

  if (edit && onChange) {
    const set = (i: number, patch: Partial<OccupancyStage>) =>
      onChange(list.map((s, j) => (j === i ? { ...s, ...patch } : s)));
    return (
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          {list.map((s, i) => (
            <div key={s.id} className="card space-y-2.5 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <input className="field font-medium" value={s.period} placeholder="阶段（如 入住～2年）" onChange={(e) => set(i, { period: e.target.value })} />
                <button type="button" className="btn-danger shrink-0" onClick={() => onChange(list.filter((_, j) => j !== i))}>
                  <Icon name="trash" className="h-3.5 w-3.5" />
                </button>
              </div>
              <TextField label="常住人口与用房考量" multiline rows={2} value={s.plan} onChange={(v) => set(i, { plan: v })} />
              <TextField label="用床与留宿弹性" value={s.beds} onChange={(v) => set(i, { beds: v })} />
            </div>
          ))}
        </div>
        <button type="button" className="btn" onClick={() => onChange([...list, { id: uid('occ'), period: '新阶段', plan: '', beds: '' }])}>
          <Icon name="plus" className="h-3.5 w-3.5" /> 加一阶段
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-sand bg-white">
      <table className="doc-table">
        <thead>
          <tr>
            <th className="w-28">时间阶段</th>
            {list.map((s) => (
              <th key={s.id} className="min-w-[150px] text-ink">
                {s.period}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="bg-linen/40 font-medium text-ink">用房考虑</td>
            {list.map((s) => (
              <td key={s.id}>{s.plan || '—'}</td>
            ))}
          </tr>
          <tr>
            <td className="bg-linen/40 font-medium text-ink">用床 / 留宿</td>
            {list.map((s) => (
              <td key={s.id} className="tabular-nums text-walnut-deep">
                {s.beds || '—'}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
