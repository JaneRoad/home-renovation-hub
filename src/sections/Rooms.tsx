import type { Room } from '../../shared/types';
import { Icon, LinesField, TextField } from '../components/ui';
import { uid } from '../lib/format';

function move<T>(list: T[], i: number, d: number): T[] {
  const j = i + d;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

export function RoomList({ rooms, edit, onChange }: { rooms: Room[]; edit?: boolean; onChange?: (r: Room[]) => void }) {
  if (edit && onChange) {
    const set = (i: number, patch: Partial<Room>) => onChange(rooms.map((r, j) => (j === i ? { ...r, ...patch } : r)));
    return (
      <div className="space-y-5">
        {rooms.map((r, i) => (
          <div key={r.id} className="card space-y-3 p-4 sm:p-5">
            <div className="grid gap-3 sm:grid-cols-[1fr_240px]">
              <TextField label="房间" value={r.name} onChange={(v) => set(i, { name: v })} />
              <TextField label="位置" value={r.where} onChange={(v) => set(i, { where: v })} />
            </div>
            <TextField label="现状和打算" multiline rows={2} value={r.summary} onChange={(v) => set(i, { summary: v })} />
            <LinesField label="具体想法" value={r.points} onChange={(v) => set(i, { points: v })} />
            <div className="flex items-center justify-end gap-1">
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
        <button type="button" className="btn" onClick={() => onChange([...rooms, { id: uid('r'), name: '新房间', where: '', summary: '', points: [] }])}>
          <Icon name="plus" /> 加一个房间
        </button>
      </div>
    );
  }
  return (
    <div className="grid gap-x-10 gap-y-2 lg:grid-cols-2">
      {rooms.map((r, i) => (
        <article key={r.id} className="border-t border-sand py-6">
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-sm text-walnut-light">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="display text-xl sm:text-[22px]">{r.name}</h3>
          </div>
          {r.where && <div className="mt-1 pl-8 text-xs tracking-wide text-ink-mute">{r.where}</div>}
          <p className="mt-3 pl-8 text-[15px] leading-relaxed text-ink-soft">{r.summary}</p>
          {r.points.length > 0 && (
            <ul className="mt-3 space-y-2 pl-8">
              {r.points.map((p, k) => (
                <li key={k} className="relative pl-4 text-[14.5px] leading-relaxed text-ink-soft before:absolute before:left-0 before:top-[0.8em] before:h-px before:w-2 before:bg-walnut-light">
                  {p}
                </li>
              ))}
            </ul>
          )}
        </article>
      ))}
    </div>
  );
}
