import type { HubState, Room } from '../shared/types';
import { LATEST_LIVING_HABITS, LATEST_ROOMS, LATEST_STYLE_BRIEF } from './seed';

function roomText(r: Room): string {
  return [r.id, r.name, r.area ?? '', r.where, r.summary, ...(r.points ?? []), ...(r.avoid ?? []), r.pendingNote ?? ''].join(' ');
}

function findTemplate(id: string): Room {
  return structuredClone(LATEST_ROOMS.find((r) => r.id === id)!);
}

/** 用最新模板更新指定空间口径，同时保留原房间 id 与已校准的户型图红框坐标 mapBoxes */
function applyRoomTemplate(room: Room, templateId: string): Room {
  const tpl = findTemplate(templateId);
  return {
    ...tpl,
    id: room.id,
    mapBoxes: room.mapBoxes && room.mapBoxes.length > 0 ? room.mapBoxes : tpl.mapBoxes,
  };
}

/**
 * 线上已有 hub-state.json 升级加载时的安全幂等同步：
 * 1. 仅对四房格局（房间数 >= 4 且含客厅与主卧）的老口径数据执行升级，绝不误改精简测试夹具或单房旧文件；
 * 2. 完整保留用户已上传 files、todos、records、siteNotes、shares、drive、house、people、privateMemo、
 *    schedule、已填预算分项金额、已填 catFriendly 及已校准的 mapBoxes；
 * 3. 100% 幂等：重复加载不会再次改写，也不会覆盖已具备最新拍板口径的用户微调。
 */
export function applyLatestLayoutDecisions(input: HubState): { state: HubState; changed: boolean } {
  const rooms = input.rooms ?? [];
  if (rooms.length < 4) return { state: input, changed: false };

  const hasLiving = rooms.some((r) => /客厅|横厅|客餐厅/.test(r.name + r.where));
  const hasMaster = rooms.some((r) => /主卧/.test(r.name));
  const looksLikeFourBed =
    rooms.some((r) => /卧室\s*[ABD]|书房|健身|电竞|阳台|次卧/.test(r.name + r.where + r.summary)) ||
    /40\s*万/.test(input.budget?.target ?? '');

  if (!hasLiving || !hasMaster || !looksLikeFourBed) {
    return { state: input, changed: false };
  }

  let changed = false;
  const draft = structuredClone(input);

  // ---------- 1. 主卧套房：步入式更衣室 + 1.25m 半墙悬空梳妆台 + 7.0㎡ 双台盆主卫，主卧不让猫进 ----------
  const masterIdx = draft.rooms.findIndex((r) => /主卧/.test(r.name));
  if (masterIdx >= 0) {
    const t = roomText(draft.rooms[masterIdx]);
    if (!t.includes('步入式更衣室') || !t.includes('1.25m') || !t.includes('双台盆') || !t.includes('不让猫进')) {
      draft.rooms[masterIdx] = applyRoomTemplate(draft.rooms[masterIdx], 'r-master');
      changed = true;
    }
  }

  // 若旧数据里有独立“主卫”行，同步升级为 7.0㎡ 双台盆配置
  const masterBathIdx = draft.rooms.findIndex((r, idx) => idx !== masterIdx && (r.id === 'r-master-bath' || /^主卫/.test(r.name)));
  if (masterBathIdx >= 0) {
    const mb = draft.rooms[masterBathIdx];
    const t = roomText(mb);
    if (!t.includes('双台盆') || !t.includes('双抽拉龙头')) {
      draft.rooms[masterBathIdx] = {
        ...mb,
        name: '主卫（7.0㎡ 大明卫 · 双台盆）',
        area: '7.0㎡',
        where: mb.where && mb.where.includes('3.75') ? mb.where : '东南套房内 · 3.75m × 1.85m（东向明窗，含排水立管）',
        summary: '充分利用 3.75m 宽大明卫优势，明确配置 1.6m–1.8m 双台盆供两人同时洗漱，同步规划独立马桶区与独立淋浴区。',
        points: [
          '1.6m–1.8m 双台盆长台面 + 双抽拉龙头 + 通长除雾正面补光镜柜，镜柜内藏电动牙刷/剃须刀/吹风机充电位，早晚两人同时洗漱互不打扰。',
          '独立马桶区配感应起夜灯与侧柜收纳；独立淋浴区配大水量恒温花洒与防毛发大流量防臭地漏。',
          '具体洁具与台盆落位结合现场实拍两根排水立管位置激光复尺核定。',
        ],
        avoid: [
          '7.0㎡ 大主卫只做单台盆导致早晚两人洗漱冲突、台面杂乱',
          '镜柜内未预留充电插座导致牙刷/吹风机明线外挂',
          '排水立管未按实测核位或防臭地漏排量不足导致返臭积水',
        ],
        pending: true,
        pendingNote: '1.6m–1.8m 双台盆 + 独立马桶 + 淋浴方案已定型，具体落位以实测排水立管复尺为准。',
      };
      changed = true;
    }
  }

  // 公卫 B：参考 139 户型做干湿二分离（洗手台外置面向过道，中间磨砂/长虹玻璃隔断门，北端独立马桶+淋浴）
  const publicBathIdx = draft.rooms.findIndex(
    (r, idx) => idx !== masterIdx && idx !== masterBathIdx && (r.id === 'r-bath' || /公卫/.test(r.name)),
  );
  if (publicBathIdx >= 0) {
    const t = roomText(draft.rooms[publicBathIdx]);
    if (!t.includes('干湿二分离') || !t.includes('外置独立悬空洗手台')) {
      draft.rooms[publicBathIdx] = applyRoomTemplate(draft.rooms[publicBathIdx], 'r-bath');
      changed = true;
    }
  }

  // 独立入户玄关：正对实体墙隐私缓冲/感应照明/窄框全身镜/90°转弯核查 + 室内透气通顶鞋柜（留空15–18cm/百叶透气/柜内除臭电源/35–45cm台面）
  const entryIdx = draft.rooms.findIndex((r) => r.id === 'r-entry' || /玄关/.test(r.name));
  if (entryIdx >= 0) {
    const t = roomText(draft.rooms[entryIdx]);
    if (
      draft.rooms[entryIdx].where.includes('北侧入户区') ||
      !t.includes('15–18cm') ||
      !t.includes('90°') ||
      !t.includes('公共消防走廊') ||
      !t.includes('35–45cm') ||
      !t.includes('除臭杀菌')
    ) {
      draft.rooms[entryIdx] = applyRoomTemplate(draft.rooms[entryIdx], 'r-entry');
      changed = true;
    }
  }

  // ---------- 2. 客厅 + 封后南阳台（63.0㎡ 大横厅 + 偏西正面看电视跑步机 + 高透玻璃白纱帘 + 洗烘避坑） ----------
  const livingIdx = draft.rooms.findIndex((r) => /客厅|横厅|客餐厅/.test(r.name));
  const origLivingMapBoxes = livingIdx >= 0 ? draft.rooms[livingIdx].mapBoxes : undefined;
  const origLivingMergedEsports =
    livingIdx >= 0 && /电竞|南次卧|51\.4/.test(roomText(draft.rooms[livingIdx]));
  if (livingIdx >= 0) {
    const t = roomText(draft.rooms[livingIdx]);
    if (
      !t.includes('63.0㎡') ||
      !t.includes('偏西开阔窗前') ||
      !t.includes('3.8m–4.2m') ||
      !t.includes('轻盈白纱帘') ||
      !t.includes('全封闭暖白隔热防晒')
    ) {
      draft.rooms[livingIdx] = applyRoomTemplate(draft.rooms[livingIdx], 'r-living');
      if (origLivingMergedEsports && origLivingMapBoxes && origLivingMapBoxes.length >= 2) {
        draft.rooms[livingIdx].mapBoxes = [origLivingMapBoxes[0]];
      }
      changed = true;
    }
  }

  // 若旧数据里单独建了“南阳台 / 阳台”行，也同步为最新封窗 + 偏西正面看电视跑步机 + 洗烘避坑口径
  const balconyIdx = draft.rooms.findIndex((r, idx) => idx !== livingIdx && /南阳台|阳台/.test(r.name));
  if (balconyIdx >= 0) {
    const b = draft.rooms[balconyIdx];
    const t = roomText(b);
    if (
      !t.includes('63.0㎡') ||
      !t.includes('偏西开阔窗前') ||
      !t.includes('3.8m–4.2m') ||
      !t.includes('轻盈白纱帘') ||
      !t.includes('全封闭暖白隔热防晒')
    ) {
      draft.rooms[balconyIdx] = {
        ...b,
        name: '封后南阳台（纳入 63.0㎡ 大横厅）',
        area: '11.6㎡',
        where: b.where && b.where.includes('6.68') ? b.where : '南向双开间 · 6.68m × 1.65m（与客厅贯通）',
        summary: '确认封南阳台（11.6㎡）纳入客厅公区，与完全敞开的沙发背后卧室 D 组成 63.0㎡ 南向大横厅，偏西开阔窗前摆跑步机正面朝东看电视。',
        points: [
          '采用系统断桥铝高透全景大玻璃 + 轻盈白纱帘（避开强反光镜面膜或黑灰沉重膜），费用纳入 40 万全包预算；地暖与空调按 63.0㎡ 公区统筹核算。',
          '哑光黑跑步机移至南阳台偏西开阔窗前（避开东侧柱子与电视墙脚），机身正面朝东（微偏东北约 15°）直对东墙 85 寸大电视，视距约 3.8m–4.2m 爬坡抬头直视不扭脖子；西中段预留专用强电插座与减振静音垫。',
          '洗烘不盲目敞口放阳台暴晒：优先评估公卫干区/厨房旁/过道家政柜上下水；若必须留南阳台左端立管处，必做全封闭暖白隔热防晒家政柜 + 白纱遮阳 + 大管径防返水地漏。',
        ],
        avoid: [
          '把跑步机塞在东侧电视墙角下导致看电视角度过偏、爬坡慢跑易扭脖子',
          '贴强反光镜面膜或黑灰沉重膜导致采光沉闷、映对面楼反光',
          '把洗衣机敞口摆在南阳台暴晒返水、破坏大横厅整洁感',
          '跑步机位未预留专用插座或缺少减振静音垫',
        ],
      };
      changed = true;
    }
  }

  // ---------- 3. 三个核心功能区最终拍板落位：卧室 D（沙发背长电竞桌）、卧室 B（次卧+办公桌）、卧室 A（力量健身房） ----------
  const findRoomIdx = (predicates: ((r: Room) => boolean)[], exclude: Set<number>): number => {
    for (const fn of predicates) {
      const idx = draft.rooms.findIndex((r, i) => !exclude.has(i) && fn(r));
      if (idx >= 0) return idx;
    }
    return -1;
  };

  const used = new Set<number>(
    [masterIdx, masterBathIdx, publicBathIdx, entryIdx, livingIdx, balconyIdx].filter((i) => i >= 0),
  );

  const idxD = findRoomIdx(
    [
      (r) => r.id === 'r-bedroom-d',
      (r) => /卧室\s*D|左下|西南|12\.2|3\.99|南次卧/i.test(roomText(r)),
      (r) => /电竞/.test(r.name),
    ],
    used,
  );
  if (idxD >= 0) used.add(idxD);

  const idxB = findRoomIdx(
    [
      (r) => r.id === 'r-bedroom-b',
      (r) => /卧室\s*B|右上|东北|10\.7|3\.13|3\.41|双面采光|东次卧/i.test(roomText(r)),
      (r) => /次卧/.test(r.name) && /办公|书房/.test(roomText(r)),
    ],
    used,
  );
  if (idxB >= 0) used.add(idxB);

  const idxA = findRoomIdx(
    [
      (r) => r.id === 'r-bedroom-a',
      (r) => /卧室\s*A|左上|西北|10\.4|3\.00|3\.44|无跨中大梁|北向单面窗/i.test(roomText(r)),
      (r) => /健身/.test(r.name),
    ],
    used,
  );
  if (idxA >= 0) used.add(idxA);

  if (idxD >= 0) {
    const t = roomText(draft.rooms[idxD]);
    if (!t.includes('紧贴沙发靠背平行放置') || !t.includes('最左侧西墙') || t.includes('靠左实墙布置 2m+ 长电竞桌')) {
      draft.rooms[idxD] = applyRoomTemplate(draft.rooms[idxD], 'r-bedroom-d');
      changed = true;
    }
  }
  if (idxB >= 0) {
    const t = roomText(draft.rooms[idxB]);
    if (!t.includes('次卧') || !t.includes('办公桌') || !t.includes('1.5m')) {
      draft.rooms[idxB] = applyRoomTemplate(draft.rooms[idxB], 'r-bedroom-b');
      changed = true;
    }
  }
  if (idxA >= 0) {
    const t = roomText(draft.rooms[idxA]);
    const hasMisplacedTreadmill = t.includes('跑步机') && !t.includes('不再包含跑步机') && !t.includes('有氧器械放客厅');
    if (!t.includes('力量健身房') || !t.includes('龙门架') || hasMisplacedTreadmill) {
      draft.rooms[idxA] = applyRoomTemplate(draft.rooms[idxA], 'r-bedroom-a');
      changed = true;
    }
  }

  // 旧版 6 房示例数据（仅有 r-study，尚未拆分卧室 D/B/A）时平滑补齐三间功能房；
  // 或旧版将客厅与电竞区合并在 r-hall 一行（缺独立卧室 D 行）时，在客厅后补入独立卧室 D 行
  if (idxD < 0 && idxB < 0 && idxA < 0) {
    const studyIdx = draft.rooms.findIndex((r, i) => !used.has(i) && (r.id === 'r-study' || r.name === '书房'));
    if (studyIdx >= 0) {
      draft.rooms.splice(
        studyIdx,
        1,
        findTemplate('r-bedroom-d'),
        findTemplate('r-bedroom-b'),
        findTemplate('r-bedroom-a'),
      );
      changed = true;
    }
  } else if (idxD < 0 && livingIdx >= 0 && origLivingMergedEsports) {
    const bedD = findTemplate('r-bedroom-d');
    if (origLivingMapBoxes && origLivingMapBoxes.length >= 2) {
      bedD.mapBoxes = [origLivingMapBoxes[1]];
    }
    draft.rooms.splice(livingIdx + 1, 0, bedD);
    changed = true;
  }

  // ---------- 4. 舒适系统与封窗：确认封南阳台高透大玻璃+白纱帘、纳入 63.0㎡ 公区与 40 万全包预算 ----------
  const sysAc = draft.systems.find((s) => s.id === 's-ac' || /中央空调/.test(s.label));
  if (sysAc && !sysAc.note.includes('63.0㎡')) {
    sysAc.included = true;
    sysAc.note = '极窄黑边线性风口沿梁排布，冷量按封南阳台纳入后的 63.0㎡ 大横厅统筹核算，复尺后定内机位置。';
    changed = true;
  }
  const sysFloor = draft.systems.find((s) => s.id === 's-floor' || /地暖/.test(s.label));
  if (sysFloor && !sysFloor.note.includes('63.0㎡')) {
    sysFloor.included = true;
    sysFloor.note = '水地暖盘管按合并后 63.0㎡ 南向大横厅统筹铺设，配浅暖灰柔光大砖提升导热效率，热源与找平层高一起算。';
    changed = true;
  }
  const sysWin = draft.systems.find((s) => s.id === 's-window' || /封窗|阳台/.test(s.label));
  if (sysWin) {
    if (!sysWin.included || !sysWin.note.includes('63.0㎡') || !sysWin.note.includes('40 万') || !sysWin.note.includes('轻盈白纱帘')) {
      sysWin.included = true;
      sysWin.note =
        '确认封南阳台（11.6㎡，6.68m × 1.65m）纳入客厅组成 63.0㎡ 大横厅；选系统断桥铝高透大玻璃 + 轻盈白纱帘（拒强反光镜面膜/黑灰重膜）并纳入 40 万全包预算；洗烘优先核查室内上下水，若留南阳台左端必做封闭防晒柜 + 防返水地漏。';
      changed = true;
    }
  } else {
    draft.systems.push({
      id: 's-window',
      label: '阳台封窗',
      included: true,
      note: '确认封南阳台（11.6㎡，6.68m × 1.65m）纳入客厅组成 63.0㎡ 大横厅；选系统断桥铝高透大玻璃 + 轻盈白纱帘（拒强反光镜面膜/黑灰重膜）并纳入 40 万全包预算；洗烘优先核查室内上下水，若留南阳台左端必做封闭防晒柜 + 防返水地漏。',
    });
    changed = true;
  }

  // ---------- 5. 40 万全包预算：明确纳入双开间高透封窗 + 报价四原则 + 严守 ≤ 35 万 + 5 万机动金 ----------
  if (/40\s*万/.test(draft.budget?.target ?? '')) {
    if (!draft.budget.ceiling.includes('35 万') || !draft.budget.ceiling.includes('5 万')) {
      draft.budget.ceiling = '签约/下单 ≤ 35 万 + 5 万不可提前动用机动金';
      changed = true;
    }
    if (!draft.budget.publicNote.includes('封窗') || !draft.budget.publicNote.includes('合并综合单价')) {
      draft.budget.publicNote =
        '40 万全包口径统筹地暖、中央空调、新风、双开间南阳台高透断桥铝封窗、硬装与软装；报价按「合并综合单价、按实核量、明列不含项、书面锁定增项上浮上限」四原则核查，严守签约 ≤ 35 万 + 5 万不可提前动用机动金红线。';
      changed = true;
    }
    const winLine = draft.budget.lines.find((l) => l.id === 'b-window' || /封窗/.test(l.label));
    if (winLine) {
      if (!winLine.label.includes('双开间南阳台封窗') || !winLine.note.includes('轻盈白纱帘')) {
        winLine.label = '双开间南阳台封窗（系统断桥铝高透玻璃）';
        winLine.note = '隔热抗风压高透窗 + 轻盈白纱帘，明确纳入 40 万全包预算';
        changed = true;
      }
    } else {
      const insertAt = Math.min(1, draft.budget.lines.length);
      draft.budget.lines.splice(insertAt, 0, {
        id: 'b-window',
        label: '双开间南阳台封窗（系统断桥铝高透玻璃）',
        amount: null,
        note: '隔热抗风压高透窗 + 轻盈白纱帘，明确纳入 40 万全包预算',
      });
      changed = true;
    }
  }

  // ---------- 6. 高频生活诉求与风格材质共识（保留原有 references 和 catFriendly） ----------
  if (Array.isArray(draft.livingHabits) && draft.livingHabits.length > 0) {
    const habitsText = JSON.stringify(draft.livingHabits);
    if (
      !habitsText.includes('紧贴沙发靠背平行放置') ||
      !habitsText.includes('3.8m–4.2m') ||
      !habitsText.includes('步入式更衣室') ||
      !habitsText.includes('双台盆') ||
      !habitsText.includes('干湿二分离') ||
      !habitsText.includes('全封闭暖白隔热防晒') ||
      !habitsText.includes('15–18cm') ||
      !habitsText.includes('感应筒灯')
    ) {
      draft.livingHabits = structuredClone(LATEST_LIVING_HABITS);
      changed = true;
    }
  }

  const styleText = [draft.style?.summary ?? '', draft.style?.lighting ?? '', ...(draft.style?.materials ?? [])].join(' ');
  if (draft.style && (!styleText.includes('3500K') || !styleText.includes('滚涂不兑水'))) {
    draft.style = {
      ...structuredClone(LATEST_STYLE_BRIEF),
      catFriendly: draft.style.catFriendly ?? [],
      references:
        draft.style.references && draft.style.references.length > 0
          ? draft.style.references
          : structuredClone(LATEST_STYLE_BRIEF.references),
    };
    changed = true;
  }

  return { state: changed ? draft : input, changed };
}
