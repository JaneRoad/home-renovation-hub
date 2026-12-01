import type { BriefView, FileEntry, FileView, HubState, PublicFileView } from '../shared/types';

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

/**
 * 设计师看到的需求包。逐字段白名单拷贝，
 * 合同、预算分项、私密备忘、私密待办和私密文件都不会进来（旧版购房费用字段也不会）。
 */
export function toBriefView(state: HubState, available: AvailabilityCheck): BriefView {
  const publicFiles = state.files.filter((f) => f.visibility === 'public');
  const publicFileIds = new Set(publicFiles.map((f) => f.id));
  return {
    updatedAt: state.updatedAt,
    house: { ...state.house },
    people: state.people.map((p) => ({ id: p.id, name: p.name, role: p.role, note: p.note })),
    schedule: state.schedule.map((m) => ({ id: m.id, label: m.label, when: m.when, status: m.status, note: m.note })),
    budget: state.budget.shareWithDesigner
      ? { target: state.budget.target, ceiling: state.budget.ceiling, note: state.budget.publicNote }
      : null,
    systems: state.systems.map((s) => ({ id: s.id, label: s.label, included: s.included, note: s.note })),
    rooms: state.rooms.map((r) => ({ id: r.id, name: r.name, where: r.where, summary: r.summary, points: [...r.points] })),
    style: structuredClone(state.style),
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
}
