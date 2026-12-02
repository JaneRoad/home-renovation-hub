import type { LivingHabit, PublicFileView, Room, RoomMapBox } from '../../shared/types';
import { pickMapPlan } from '../../shared/media';
import { FloorPlanHighlight } from '../components/FloorPlanHighlight';
import { Icon, LinesField, TextField, Toggle } from '../components/ui';
import { uid } from '../lib/format';

function move<T>(list: T[], i: number, d: number): T[] {
  const j = i + d;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

export const DEFAULT_HABITS: LivingHabit[] = [
  { id: 'hab-work', category: '办公与电竞', items: ['预留有线网口、充足电源与隐藏理线槽，保证空调制冷覆盖与舒适坐姿'] },
  { id: 'hab-gym', category: '健身运动', items: ['独立力量训练空间，地面做好减振隔音垫，预留全身镜与器械收纳'] },
  { id: 'hab-media', category: '客厅影音', items: ['预埋电视/影音与音响穿线管，保证南向采光通透且观影不反光'] },
  { id: 'hab-sleep', category: '洗漱与睡眠', items: ['卧室遮光隔音与起夜低位感应灯；卫生间台盆好清洁、下水防臭顺畅'] },
  { id: 'hab-clean', category: '烹饪与家务自动化', items: ['嵌入式洗碗机、洗烘叠放、自动上下水扫拖机器人基站、少缝隙易擦台面'] },
  { id: 'hab-smart', category: '智能家居', items: ['无主灯分区调光场景、电动窗帘预留电源、稳定全屋 Wi-Fi / 有线回程'] },
];

/** 9. 高频生活诉求 */
export function LivingHabitsTable({
  habits,
  edit,
  onChange,
}: {
  habits?: LivingHabit[];
  edit?: boolean;
  onChange?: (next: LivingHabit[]) => void;
}) {
  const list = habits && habits.length > 0 ? habits : DEFAULT_HABITS;

  if (edit && onChange) {
    const set = (i: number, patch: Partial<LivingHabit>) =>
      onChange(list.map((h, j) => (j === i ? { ...h, ...patch } : h)));
    return (
      <div className="space-y-3">
        {list.map((h, i) => (
          <div key={h.id} className="card grid gap-3 p-3.5 sm:grid-cols-[160px_1fr_auto] sm:items-start">
            <TextField label="维度" value={h.category} onChange={(category) => set(i, { category })} />
            <LinesField label="具体诉求" rows={2} value={h.items} onChange={(items) => set(i, { items })} />
            <button type="button" className="btn-danger self-start sm:mt-6" onClick={() => onChange(list.filter((_, j) => j !== i))}>
              <Icon name="trash" className="h-3.5 w-3.5" /> 删除
            </button>
          </div>
        ))}
        <button type="button" className="btn" onClick={() => onChange([...list, { id: uid('hab'), category: '', items: [] }])}>
          <Icon name="plus" className="h-3.5 w-3.5" /> 加一维度
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-sand bg-white">
      <table className="doc-table">
        <thead>
          <tr>
            <th className="w-36 sm:w-44">生活维度</th>
            <th>高频诉求与落地要点</th>
          </tr>
        </thead>
        <tbody>
          {list.map((h) => (
            <tr key={h.id}>
              <td className="bg-linen/35 font-medium text-ink">{h.category}</td>
              <td>
                <ul className="space-y-1">
                  {h.items.map((item, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-walnut" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** 10. 各空间功能定位简表（直接由 rooms 单一数据源派生） */
export function RoomPositioningSummary({ rooms }: { rooms: Room[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-sand bg-white">
      <table className="doc-table">
        <thead>
          <tr>
            <th className="w-40 sm:w-48">空间</th>
            <th className="w-44 sm:w-56">位置与参考面积</th>
            <th>核心定位</th>
          </tr>
        </thead>
        <tbody>
          {rooms.map((r) => (
            <tr key={r.id}>
              <td className="font-semibold text-ink">
                <a href={`#room-${r.id}`} className="hover:text-walnut hover:underline">
                  {r.name}
                </a>
                {r.area && (
                  <span className="ml-1.5 inline-block rounded bg-linen px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-walnut">
                    {r.area}
                  </span>
                )}
              </td>
              <td className="text-[13px] text-ink-mute tabular-nums">{r.where || '—'}</td>
              <td>
                <span>{r.summary || '—'}</span>
                {r.pending && (
                  <span className="ml-2 inline-block rounded border border-dashed border-stone-400/70 bg-paper px-1.5 py-0.5 text-[11px] text-ink-mute">
                    细节待沟通确认
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** 11. 各空间功能与避坑对照表（三栏表格：左红框小户型图｜中希望解决的问题｜右淡陶土红底避坑清单） */
export function RoomList({
  rooms,
  files = [],
  edit,
  onChange,
}: {
  rooms: Room[];
  files?: PublicFileView[];
  edit?: boolean;
  onChange?: (r: Room[]) => void;
}) {
  const mapPlan = pickMapPlan(files);

  if (edit && onChange) {
    const set = (i: number, patch: Partial<Room>) => onChange(rooms.map((r, j) => (j === i ? { ...r, ...patch } : r)));
    const setBox = (ri: number, bi: number, patch: Partial<RoomMapBox>) => {
      const boxes = rooms[ri].mapBoxes ?? [];
      set(ri, { mapBoxes: boxes.map((b, j) => (j === bi ? { ...b, ...patch } : b)) });
    };

    return (
      <div className="space-y-4">
        {rooms.map((r, i) => (
          <div key={r.id} className="card space-y-3 p-4">
            <div className="grid gap-3 sm:grid-cols-[1.2fr_120px_1.2fr]">
              <TextField label="空间名称" value={r.name} onChange={(name) => set(i, { name })} />
              <TextField label="面积标签" value={r.area ?? ''} placeholder="如 10.7㎡" onChange={(area) => set(i, { area: area || undefined })} />
              <TextField label="位置与尺寸" value={r.where} onChange={(where) => set(i, { where })} />
            </div>
            <TextField label="定位与现状概述" multiline rows={2} value={r.summary} onChange={(summary) => set(i, { summary })} />
            <div className="grid gap-3 lg:grid-cols-2">
              <LinesField label="希望解决的具体问题" rows={4} value={r.points} onChange={(points) => set(i, { points })} />
              <div className="rounded-lg border border-avoid-border bg-avoid-bg/70 p-3">
                <LinesField
                  label="不希望发生的情况（避坑清单）"
                  rows={4}
                  value={r.avoid ?? []}
                  onChange={(avoid) => set(i, { avoid })}
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 rounded-lg border border-sand/80 bg-paper/70 px-3 py-2.5">
              <Toggle
                checked={!!r.pending}
                onChange={(pending) => set(i, { pending, pendingNote: pending ? r.pendingNote || '细节待与设计师当面沟通 / 现场复尺后确认。' : undefined })}
                label="内部细节留白（标“待确认”）"
              />
              {r.pending && (
                <input
                  className="field flex-1 min-w-[220px]"
                  value={r.pendingNote ?? ''}
                  placeholder="待确认说明"
                  onChange={(e) => set(i, { pendingNote: e.target.value })}
                />
              )}
            </div>

            {/* 户型红框坐标微调 */}
            <details className="rounded-lg border border-sand/70 bg-paper/50 px-3 py-2 text-xs">
              <summary className="cursor-pointer font-medium text-ink-mute">
                户型定位红框坐标（百分比 0–100，当前 {r.mapBoxes?.length ?? 0} 个框）
              </summary>
              <div className="mt-2.5 grid gap-3 sm:grid-cols-[160px_1fr]">
                <FloorPlanHighlight planFile={mapPlan} boxes={r.mapBoxes} roomName={r.name} area={r.area} />
                <div className="space-y-2">
                  {(r.mapBoxes ?? []).map((b, bi) => (
                    <div key={bi} className="grid grid-cols-5 items-center gap-1.5">
                      {(['x', 'y', 'w', 'h'] as const).map((k) => (
                        <label key={k} className="block">
                          <span className="text-[10px] uppercase text-ink-mute">{k}</span>
                          <input
                            type="number"
                            step="0.5"
                            min={0}
                            max={100}
                            className="field py-1 text-xs tabular-nums"
                            value={b[k]}
                            onChange={(e) => setBox(i, bi, { [k]: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })}
                          />
                        </label>
                      ))}
                      <button
                        type="button"
                        className="btn-danger mt-4 justify-self-end"
                        onClick={() => set(i, { mapBoxes: (r.mapBoxes ?? []).filter((_, j) => j !== bi) })}
                      >
                        <Icon name="close" className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="btn py-1 text-xs"
                    onClick={() => set(i, { mapBoxes: [...(r.mapBoxes ?? []), { x: 35, y: 35, w: 20, h: 20 }] })}
                  >
                    <Icon name="plus" className="h-3 w-3" /> 添加红框
                  </button>
                </div>
              </div>
            </details>

            <div className="flex items-center justify-end gap-1 border-t border-sand/60 pt-2">
              <button type="button" className="btn-ghost" onClick={() => onChange(move(rooms, i, -1))} disabled={i === 0}>
                <Icon name="up" className="h-3.5 w-3.5" /> 上移
              </button>
              <button type="button" className="btn-ghost" onClick={() => onChange(move(rooms, i, 1))} disabled={i === rooms.length - 1}>
                <Icon name="down" className="h-3.5 w-3.5" /> 下移
              </button>
              <button type="button" className="btn-danger" onClick={() => onChange(rooms.filter((_, j) => j !== i))}>
                <Icon name="trash" className="h-3.5 w-3.5" /> 删除
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          className="btn"
          onClick={() => onChange([...rooms, { id: uid('r'), name: '新空间', area: '', where: '', summary: '', points: [], avoid: [] }])}
        >
          <Icon name="plus" className="h-3.5 w-3.5" /> 加一个空间
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-sand bg-white">
      {/* 桌面端三栏表头 */}
      <div className="hidden border-b border-sand bg-linen/70 text-[12.5px] font-semibold text-ink-soft md:grid md:grid-cols-[224px_minmax(0,1.25fr)_minmax(0,0.9fr)]">
        <div className="border-r border-sand px-3.5 py-2.5">空间位置（原朝向定位）</div>
        <div className="border-r border-sand px-4 py-2.5">希望解决的具体问题</div>
        <div className="bg-avoid-bg/85 px-4 py-2.5 text-avoid-ink">不希望发生的情况（避坑清单）</div>
      </div>

      <div className="divide-y divide-sand">
        {rooms.map((r) => (
          <article
            key={r.id}
            id={`room-${r.id}`}
            className="scroll-mt-20 grid md:grid-cols-[224px_minmax(0,1.25fr)_minmax(0,0.9fr)]"
          >
            {/* 左栏：红框户型缩略图 + 空间名与面积 */}
            <div className="border-b border-sand/80 bg-paper/45 p-3.5 md:border-b-0 md:border-r md:border-sand">
              <div className="mb-2 flex items-baseline justify-between gap-2">
                <h4 className="text-[14.5px] font-semibold text-ink">{r.name}</h4>
                {r.area && (
                  <span className="shrink-0 rounded bg-white border border-sand px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-walnut">
                    {r.area}
                  </span>
                )}
              </div>
              <FloorPlanHighlight planFile={mapPlan} boxes={r.mapBoxes} roomName={r.name} area={r.area} />
              {r.where && <div className="mt-2 text-[11.5px] leading-snug text-ink-mute tabular-nums">{r.where}</div>}
            </div>

            {/* 中栏：希望解决的具体问题 */}
            <div className="border-b border-sand/80 bg-white p-4 md:border-b-0 md:border-r md:border-sand">
              <div className="mb-1.5 text-[11.5px] font-semibold text-ink-mute md:hidden">希望解决的具体问题</div>
              {r.summary && <p className="text-[13.5px] font-medium leading-relaxed text-ink">{r.summary}</p>}
              {r.points.length > 0 && (
                <ul className={`${r.summary ? 'mt-2.5' : ''} space-y-1.5`}>
                  {r.points.map((p, k) => (
                    <li key={k} className="flex gap-2 text-[13.5px] leading-relaxed text-ink-soft">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-walnut-light" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              )}
              {r.pending && (
                <div className="mt-3 rounded-lg border border-dashed border-stone-400/70 bg-paper px-3 py-2 text-[12.5px] leading-relaxed text-ink-mute">
                  <span className="mr-1.5 inline-block rounded bg-linen px-1.5 py-0.5 text-[11px] font-semibold text-walnut">待确认</span>
                  {r.pendingNote || '内部具体配置与细节待与设计师当面沟通 / 现场复尺后确认。'}
                </div>
              )}
            </div>

            {/* 右栏：极浅陶土红底避坑清单 */}
            <div className="bg-avoid-bg/85 p-4">
              <div className="mb-1.5 text-[11.5px] font-semibold text-avoid-ink md:hidden">不希望发生的情况（避坑清单）</div>
              {r.avoid && r.avoid.length > 0 ? (
                <ul className="space-y-1.5">
                  {r.avoid.map((a, k) => (
                    <li key={k} className="flex gap-2 text-[13px] leading-relaxed text-avoid-ink">
                      <span className="mt-[2px] shrink-0 text-[11px] font-bold">✕</span>
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-[12.5px] text-avoid-ink/70">
                  {r.pending ? '待与设计师当面沟通 / 现场复尺后补充确认。' : '暂无额外避坑项。'}
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
