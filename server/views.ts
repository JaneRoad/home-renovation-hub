import type { BriefView, FileEntry, FileView, HubState, PublicFileView, Room } from '../shared/types';

export type AvailabilityCheck = (file: FileEntry) => boolean;

export function toFileView(file: FileEntry, available: AvailabilityCheck): FileView {
  return {
    id: file.id,
    category: file.category,
    name: file.name,
    note: file.note,
    mime: file.mime,
    size: file.size,
    visibility: file.visibility,
    storage: file.storage,
    source: file.source,
    createdAt: file.createdAt,
    updatedAt: file.updatedAt,
    available: available(file),
    url: `/api/files/${encodeURIComponent(file.id)}/content`,
  };
}

export function toPublicFileView(file: FileEntry, available: AvailabilityCheck): PublicFileView {
  return {
    id: file.id,
    category: file.category,
    name: file.name,
    note: file.note,
    mime: file.mime,
    size: file.size,
    createdAt: file.createdAt,
    updatedAt: file.updatedAt,
    available: available(file),
    url: `/api/files/${encodeURIComponent(file.id)}/content`,
  };
}

function copyRoom(r: Room): Room {
  const out: Room = { id: r.id, name: r.name, where: r.where, summary: r.summary, points: [...r.points] };
  if (r.plans !== undefined) {
    out.plans = r.plans.map((p) => ({
      id: p.id,
      label: p.label,
      ...(p.tag !== undefined ? { tag: p.tag } : {}),
      ...(p.summary !== undefined ? { summary: p.summary } : {}),
      points: [...p.points],
    }));
  }
  if (r.area !== undefined) out.area = r.area;
  if (r.avoid !== undefined) out.avoid = [...r.avoid];
  if (r.mapBoxes !== undefined) out.mapBoxes = r.mapBoxes.map((b) => ({ x: b.x, y: b.y, w: b.w, h: b.h }));
  if (r.pending !== undefined) out.pending = r.pending;
  if (r.pendingNote !== undefined) out.pendingNote = r.pendingNote;
  return out;
}

/**
 * 设计师看到的需求包。逐字段白名单拷贝，
 * 合同、预算分项、私密备忘、私密待办和私密文件都不会进来（旧版购房费用字段也不会）。
 */
export function toBriefView(state: HubState, available: AvailabilityCheck): BriefView {
  const publicFiles = state.files.filter((f) => f.visibility === 'public');
  const publicFileIds = new Set(publicFiles.map((f) => f.id));
  const style = structuredClone(state.style);
  if (style.references) {
    style.references = style.references.map((ref) => ({
      ...ref,
      fileId: ref.fileId && publicFileIds.has(ref.fileId) ? ref.fileId : null,
    }));
  }
  const view: BriefView = {
    updatedAt: state.updatedAt,
    house: structuredClone(state.house),
    people: state.people.map((p) => ({
      id: p.id,
      name: p.name,
      role: p.role,
      note: p.note,
      ...(p.traits ? { traits: p.traits.map((t) => ({ label: t.label, value: t.value })) } : {}),
    })),
    schedule: state.schedule.map((m) => ({ id: m.id, label: m.label, when: m.when, status: m.status, note: m.note })),
    budget: state.budget.shareWithDesigner
      ? { target: state.budget.target, ceiling: state.budget.ceiling, note: state.budget.publicNote }
      : null,
    systems: state.systems.map((s) => ({ id: s.id, label: s.label, included: s.included, note: s.note })),
    rooms: state.rooms.map(copyRoom),
    style,
    siteNotes: state.siteNotes.map((n) => ({
      id: n.id,
      time: n.time,
      title: n.title,
      body: n.body,
      attention: n.attention,
      fileId: n.fileId && publicFileIds.has(n.fileId) ? n.fileId : null,
    })),
    todos: state.todos
      .filter((t) => t.visibility === 'public')
      .map((t) => ({ id: t.id, title: t.title, note: t.note, done: t.done })),
    records: state.records
      .filter((r) => r.visibility === 'public')
      .map((r) => ({ id: r.id, date: r.date, kind: r.kind, title: r.title, body: r.body })),
    files: publicFiles.map((f) => toPublicFileView(f, available)),
  };
  if (state.basics) view.basics = structuredClone(state.basics);
  if (state.occupancy) view.occupancy = structuredClone(state.occupancy);
  if (state.livingHabits) view.livingHabits = structuredClone(state.livingHabits);
  if (state.timeline) view.timeline = structuredClone(state.timeline);
  return view;
}
