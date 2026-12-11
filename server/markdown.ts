import type { BriefView, FileEntry, HubState } from '../shared/types';
import { CATEGORIES, visibleHouseFields } from '../shared/constants';
import { computeTimelineSchedule, TIMELINE_STATUS_LABELS } from '../shared/timeline.mjs';

const STATUS_LABEL = { done: '已完成', doing: '进行中', todo: '还没开始' } as const;

export function formatSize(bytes: number): string {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function shanghaiTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(d);
}

function line(text: string): string {
  return text.replace(/\s*\n\s*/g, ' ').trim();
}

export interface ContextOptions {
  publicBaseUrl: string;
  storageMode: 'local' | 'gdrive';
  generatedAt?: string;
}

export function fileUrl(base: string, file: FileEntry): string {
  return `${base}/api/agent/files/${encodeURIComponent(file.id)}`;
}

/** 给本地 Agent 和网盘看的完整上下文，包含私密内容 */
export function buildContextMarkdown(state: HubState, opts: ContextOptions): string {
  const generatedAt = opts.generatedAt ?? new Date().toISOString();
  const out: string[] = [];
  const h = state.house;
  out.push(`# ${h.name}（${h.area}）装修协同上下文`);
  out.push('');
  out.push(`生成时间：${shanghaiTime(generatedAt)}（北京时间）　内容更新：${shanghaiTime(state.updatedAt)}`);
  out.push('');
  out.push('这份文件由家庭装修协同站自动生成，每次在站点里保存都会刷新。标着“仅家人”的内容不要转给设计师或施工方。');
  out.push('');

  out.push('## 房子');
  out.push('');
  for (const f of visibleHouseFields(h)) out.push(`- ${f.label}：${line(h[f.key] ?? '') || '—'}`);
  if (h.deliveryHighlights?.length) {
    out.push('');
    out.push('交付与复尺要点：');
    for (const d of h.deliveryHighlights) out.push(`- ${line(d)}`);
  }
  out.push('');

  if (state.basics) {
    out.push('## 装修基本情况');
    out.push('');
    if (state.basics.propertyTypes.selected.length) out.push(`- 房屋属性：${state.basics.propertyTypes.selected.join('、')}`);
    if (state.basics.usageTypes.selected.length) out.push(`- 装修用途：${state.basics.usageTypes.selected.join('、')}`);
    if (state.basics.renovationRules.length) {
      out.push('');
      out.push('改造底线：');
      for (const r of state.basics.renovationRules) out.push(`- ${line(r)}`);
    }
    if (state.basics.budgetPriorities.length) {
      out.push('');
      out.push('预算投入优先级：');
      state.basics.budgetPriorities.forEach((p, i) => out.push(`${i + 1}. ${line(p)}`));
    }
    out.push('');
  }

  out.push('## 家里的人');
  out.push('');
  for (const p of state.people) out.push(`- **${p.name}**（${p.role}）：${line(p.note)}`);
  if (state.occupancy?.length) {
    out.push('');
    out.push('未来用房动态考虑：');
    for (const o of state.occupancy) out.push(`- ${o.period}：${line(o.plan)}（用床：${line(o.beds)}）`);
  }
  out.push('');

  out.push('## 预算');
  out.push('');
  out.push(`- 目标：${state.budget.target}`);
  out.push(`- 上限：${state.budget.ceiling}`);
  if (state.budget.publicNote) out.push(`- 给设计师的说明：${line(state.budget.publicNote)}`);
  out.push(`- 设计师能否看到预算目标：${state.budget.shareWithDesigner ? '能' : '不能'}`);
  if (state.budget.privateNote) out.push(`- 自己的备注（仅家人）：${line(state.budget.privateNote)}`);
  out.push('');
  out.push('分项（仅家人）：');
  out.push('');
  out.push('| 分项 | 金额（万元） | 备注 |');
  out.push('|---|---|---|');
  let total = 0;
  for (const l of state.budget.lines) {
    if (typeof l.amount === 'number') total += l.amount;
    out.push(`| ${l.label} | ${typeof l.amount === 'number' ? l.amount : '待定'} | ${line(l.note) || ''} |`);
  }
  out.push(`| 合计 | ${total ? Math.round(total * 100) / 100 : '—'} | |`);
  out.push('');

  out.push('## 舒适系统与封窗');
  out.push('');
  for (const s of state.systems) out.push(`- [${s.included ? 'x' : ' '}] **${s.label}**：${line(s.note)}`);
  out.push('');

  if (state.livingHabits?.length) {
    out.push('## 高频生活诉求');
    out.push('');
    for (const hItem of state.livingHabits) {
      out.push(`- **${hItem.category}**：${hItem.items.map(line).join('；')}`);
    }
    out.push('');
  }

  out.push('## 房间与格局想法');
  out.push('');
  for (const r of state.rooms) {
    out.push(`### ${r.name}${r.area ? `（${r.area}）` : ''}`);
    out.push('');
    out.push(`位置：${r.where}`);
    out.push('');
    if (r.summary) {
      out.push(line(r.summary));
      out.push('');
    }
    if (r.plans?.length) {
      for (const plan of r.plans) {
        out.push(`#### ${line(plan.label)}${plan.tag ? `（${line(plan.tag)}）` : ''}`);
        out.push('');
        if (plan.summary) {
          out.push(line(plan.summary));
          out.push('');
        }
        for (const p of plan.points) out.push(`- ${line(p)}`);
        out.push('');
      }
    }
    if (r.pending && r.pendingNote) {
      out.push(`> ${line(r.pendingNote)}`);
      out.push('');
    }
    if (r.points.length) {
      if (r.plans?.length) {
        out.push('共用水电、验房与全屋联动要点：');
      }
      for (const p of r.points) out.push(`- ${line(p)}`);
    }
    if (r.avoid?.length) {
      out.push('');
      out.push('重点规避（装修避坑项）：');
      for (const a of r.avoid) out.push(`- [避坑] ${line(a)}`);
    }
    out.push('');
  }

  out.push('## 风格');
  out.push('');
  out.push(line(state.style.summary));
  out.push('');
  if (state.style.chipGroups?.length) {
    for (const g of state.style.chipGroups) {
      if (g.selected.length) out.push(`- ${g.label}：${g.selected.join('、')}`);
    }
  }
  out.push(`- 配色：${state.style.palette.map((p) => `${p.name} ${p.hex}`).join('、')}`);
  out.push(`- 灯光：${line(state.style.lighting)}`);
  out.push('');
  out.push('材质：');
  for (const m of state.style.materials) out.push(`- ${line(m)}`);
  out.push('');
  out.push('家务省力：');
  for (const m of state.style.housework) out.push(`- ${line(m)}`);
  out.push('');
  if (state.style.catFriendly.length) {
    out.push('宠物友好：');
    for (const m of state.style.catFriendly) out.push(`- ${line(m)}`);
    out.push('');
  }

  out.push('## 毛坯实拍记下的');
  out.push('');
  for (const n of state.siteNotes) {
    out.push(`- **${n.title}**（视频 ${n.time}）${n.attention ? '【要留意】' : ''}：${line(n.body)}`);
  }
  out.push('');

  out.push('## 时间节点');
  out.push('');
  for (const m of state.schedule) {
    out.push(`- ${m.when}　${m.label}（${STATUS_LABEL[m.status]}）${m.note ? `：${line(m.note)}` : ''}`);
  }
  out.push('');

  if (state.timeline && state.timeline.phases.length > 0) {
    const computed = computeTimelineSchedule(state.timeline);
    out.push('## 装修时间计划表');
    out.push('');
    out.push(`- 预计拿钥匙日期：${computed.keyHandoverLabel}（${line(state.timeline.keyHandoverNote)}）`);
    out.push(`- 计划正式开工日期：${computed.constructionStartLabel}（${line(state.timeline.constructionStartNote)}）`);
    out.push(`- 预计入住目标：${computed.estimatedMoveInLabel}（${computed.estimatedMoveInDate.replace(/-/g, '.')}）`);
    out.push(`- 当前进度：${computed.currentPhaseTitle} · 清单已完成 ${computed.doneItems} / ${computed.totalItems} 项（${computed.progressPercent}%）`);
    out.push('');
    for (const p of computed.phases) {
      const rainTag = p.overlapsPlumRain ? `【江南梅雨高湿控湿提醒：${p.plumRainWindow}】` : '';
      out.push(`### 阶段 ${p.order} · ${p.title}（${p.dateRangeLabel}，${p.durationLabel} · ${TIMELINE_STATUS_LABELS[p.status]}）${rainTag}`);
      out.push('');
      if (p.goal) out.push(`- 核心目标：${line(p.goal)}`);
      if (p.focus) out.push(`- 关注重点：${line(p.focus)}`);
      if (p.deliverable) out.push(`- 交付节点：${line(p.deliverable)}`);
      for (const item of p.checklist) {
        out.push(`- [${item.done ? 'x' : ' '}] ${line(item.text)}`);
      }
      if (p.note.trim()) out.push(`- 阶段备注：${line(p.note)}`);
      out.push('');
    }
  }

  out.push('## 待办');
  out.push('');
  if (state.todos.length === 0) out.push('暂无。');
  for (const t of state.todos) {
    out.push(`- [${t.done ? 'x' : ' '}] ${line(t.title)}${t.visibility === 'private' ? '（仅家人）' : ''}${t.note ? `：${line(t.note)}` : ''}`);
  }
  out.push('');

  out.push('## 验房与沟通记录');
  out.push('');
  if (state.records.length === 0) out.push('暂无。');
  for (const r of [...state.records].sort((a, b) => b.date.localeCompare(a.date))) {
    out.push(`- ${r.date}【${r.kind}】${line(r.title)}${r.visibility === 'private' ? '（仅家人）' : ''}：${line(r.body)}`);
  }
  out.push('');

  if (state.privateMemo.trim()) {
    out.push('## 私密备忘（仅家人）');
    out.push('');
    out.push(state.privateMemo.trim());
    out.push('');
  }

  out.push('## 文件清单');
  out.push('');
  out.push(`存储：${opts.storageMode === 'gdrive' ? 'Google Drive（经站点代理访问）' : '服务器本地磁盘'}。下载需要带上 Agent Token。`);
  out.push('');
  for (const c of CATEGORIES) {
    const files = state.files.filter((f) => f.category === c.id);
    out.push(`### ${c.id}（${files.length}）`);
    out.push('');
    if (files.length === 0) {
      out.push('暂无。');
      out.push('');
      continue;
    }
    for (const f of files) {
      const url = opts.publicBaseUrl ? fileUrl(opts.publicBaseUrl, f) : `/api/agent/files/${encodeURIComponent(f.id)}`;
      out.push(`- [${f.name}](${url})　${formatSize(f.size)}　${f.visibility === 'public' ? '公开' : '私密'}${f.note ? `　${line(f.note)}` : ''}`);
    }
    out.push('');
  }
  return out.join('\n');
}

/** 设计师需求书纯文本，方便直接粘贴到微信 */
export function buildBriefText(view: BriefView, shareUrl?: string): string {
  const h = view.house;
  const out: string[] = [];
  out.push(`【${h.name}（${h.area}）装修需求】`);
  out.push('');
  const basics = [h.community, h.unit, h.floor, h.layout, h.handover, h.parking].map((x) => line(x ?? '')).filter(Boolean);
  if (basics.length) out.push(`${basics.join('，')}。`);
  out.push(`住的人：${view.people.map((p) => `${p.name}（${p.role}）`).join('、')}。`);
  if (view.budget) {
    out.push('');
    out.push(`预算：${view.budget.target}，${view.budget.ceiling}。${view.budget.note}`);
  }
  out.push('');
  out.push('要做的系统：');
  view.systems
    .filter((s) => s.included)
    .forEach((s, i) => out.push(`${i + 1}. ${s.label}：${line(s.note)}`));
  out.push('');
  out.push('各个房间：');
  for (const r of view.rooms) {
    out.push(`· ${r.name}${r.area ? `（${r.area}）` : ''}：${line(r.summary)}`);
    if (r.plans?.length) {
      for (const plan of r.plans) {
        out.push(`  * ${line(plan.label)}${plan.tag ? `（${line(plan.tag)}）` : ''}${plan.summary ? `：${line(plan.summary)}` : ''}`);
        for (const p of plan.points) out.push(`    - ${line(p)}`);
      }
    }
    for (const p of r.points) out.push(`  - ${line(p)}`);
    if (r.avoid?.length) out.push(`  - 避坑：${r.avoid.map(line).join('；')}`);
    if (r.pending && r.pendingNote) out.push(`  - 说明：${line(r.pendingNote)}`);
  }
  out.push('');
  out.push(`风格：${line(view.style.summary)}`);
  out.push(`灯光：${line(view.style.lighting)}`);
  out.push(`家务：${view.style.housework.map(line).join('；')}`);
  if (view.style.catFriendly.length) out.push(`宠物：${view.style.catFriendly.map(line).join('；')}`);
  const attention = view.siteNotes.filter((n) => n.attention);
  if (attention.length) {
    out.push('');
    out.push('现场要留意：');
    for (const n of attention) out.push(`· ${n.title}：${line(n.body)}`);
  }
  out.push('');
  out.push('户型图和现场照片见资料库，具体尺寸以现场复尺为准。');
  if (shareUrl) out.push(`户型图、实拍视频和资料：${shareUrl}`);
  return out.join('\n');
}
