import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { HubState } from '../shared/types';
import { STATE_FILENAME } from '../shared/constants';
import { CONCEPT_RENDERS, CONCEPT_RENDERS_FOOTNOTE } from '../shared/concept-renders.mjs';
import { FLOORPLAN_3D_ROOMS, FLOORPLAN_3D_VIEWS } from '../shared/floorplan3d-engine.mjs';
import { buildBriefText, buildContextMarkdown } from '../server/markdown';
import { applyLatestLayoutDecisions } from '../server/migrations';
import { createSeedState } from '../server/seed';
import { toBriefView } from '../server/views';
import { makeHub, type TestCtx } from './helpers';

const dirs: string[] = [];
let ctx: TestCtx | null = null;

afterEach(async () => {
  await ctx?.hub.idle();
  ctx = null;
  for (const d of dirs) fs.rmSync(d, { recursive: true, force: true });
  dirs.length = 0;
});

describe('最新拍板口径、小红书收藏共识与攻略避坑一致性', () => {
  const seed = createSeedState();

  it('覆盖阳台三段式+玻璃猫房、卧室 D 西墙柜、主卧方案 B、次卧 B 方案 A1 与玄关细则', () => {
    const master = seed.rooms.find((r) => r.id === 'r-master')!;
    const masterAll = [master.name, master.where, master.summary, ...master.points, ...(master.avoid ?? []), master.pendingNote ?? ''].join(' ');
    for (const must of [
      '方案 B',
      'L 型单排布局',
      '明确不采用南北双排 0.60m 柜',
      '次净衣挂区',
      '下置抽拉脏衣篮',
      '1.05m × 0.48m',
      'CRI≥95',
      '绝不向南侧睡眠区反光',
      '轻量柔性隔断',
      '睡眠、更衣、梳妆、起夜',
      '开放钢架+防尘帘',
      '简化无厚床头极简高脚架空床',
      '暂不配床尾凳',
      '智能电动床不绑死布局',
      '5–7cm 真隔音构造',
      '绝不以木饰面替代隔音',
      '封闭换季/被褥通顶柜',
      '≥1.00m',
      '不再放梳妆台',
      '保留原飘窗为基准方案',
      '木地板',
      '全屋通铺浅暖灰柔光大砖',
      '完成面净尺',
      '四态碰撞',
      '双台盆',
      '不让猫进',
    ]) {
      expect(masterAll, `master: ${must}`).toContain(must);
    }
    expect(master.pending).toBe(true);
    expect(master.pendingNote).toContain('现场激光复尺');

    const roomD = seed.rooms.find((r) => r.id === 'r-bedroom-d')!;
    expect(roomD.area).toBe('12.2㎡');
    expect(roomD.summary).toContain('紧贴沙发靠背平行放置');
    expect(roomD.summary).toContain('3.68m');
    expect(roomD.points.join(' ')).toContain('2.2m–2.6m');
    expect(roomD.points.join(' ')).toContain('默认完全敞开');

    const roomB = seed.rooms.find((r) => r.id === 'r-bedroom-b')!;
    const roomBAll = [roomB.where, roomB.summary, ...roomB.points, ...(roomB.avoid ?? [])].join(' ');
    expect(roomB.area).toBe('10.7㎡');
    for (const must of ['方案 A1', '0.85m', '1.5m', '18cm', '1.45m', '0.90m+', '0.95m', '水渍渗漏']) {
      expect(roomBAll, `roomB: ${must}`).toContain(must);
    }

    const roomA = seed.rooms.find((r) => r.id === 'r-bedroom-a')!;
    expect(roomA.area).toBe('10.4㎡');
    expect(roomA.summary).toContain('力量健身房');
    expect(roomA.summary).toContain('龙门架/深蹲架');
    expect(roomA.summary).toContain('不再包含跑步机');

    const living = seed.rooms.find((r) => r.id === 'r-living')!;
    const livingAll = [living.where, living.summary, ...living.points, ...(living.avoid ?? [])].join(' ');
    for (const must of [
      '63.0㎡',
      '一体式封闭暖白防晒家政区',
      '叠放洗烘',
      '洗衣台盆',
      '扫地机器人上下水基站',
      '污水管',
      '3.4m–3.8m',
      '玻璃猫房',
      '预埋玻璃槽',
      '静音换气扇',
      '≥3 个五孔插座',
      '轻盈白纱帘',
      '强反光镜面膜',
    ]) {
      expect(livingAll, `living: ${must}`).toContain(must);
    }

    const entry = seed.rooms.find((r) => r.id === 'r-entry')!;
    const entryAll = [entry.where, entry.summary, ...entry.points, ...(entry.avoid ?? [])].join(' ');
    for (const must of [
      '实体墙',
      '感应筒灯',
      '窄边框全身镜',
      '90°',
      '公共消防走廊',
      '15–18cm',
      '百叶门',
      '除臭杀菌',
      '35–45cm',
      '可调节活动层板',
      '硅藻泥除湿块',
    ]) {
      expect(entryAll, `entry: ${must}`).toContain(must);
    }

    const winSys = seed.systems.find((s) => s.id === 's-window')!;
    expect(winSys.included).toBe(true);
    expect(winSys.note).toContain('40 万');
    expect(winSys.note).toContain('玻璃猫房');
    expect(seed.budget.publicNote).toContain('合并综合单价');
    expect(seed.budget.publicNote).toContain('书面锁定增项上浮上限');
    expect(seed.budget.ceiling).toContain('35 万');
    expect(seed.budget.ceiling).toContain('5 万');

    // 第五章风格共识
    expect(seed.style.summary).toContain('滚涂不兑水');
    expect(seed.style.summary).toContain('深胡桃木');
    expect(seed.style.lighting).toContain('3500K');
    expect(seed.style.lighting).toContain('回字形灯带');
  });

  it('导出 Markdown 和设计师纯文本同步包含新拍板口径与避坑要点', () => {
    const md = buildContextMarkdown(seed, { publicBaseUrl: 'https://house.example.com', storageMode: 'local' });
    const brief = buildBriefText(toBriefView(seed, () => true));
    for (const must of [
      '方案 B',
      '次净衣挂区',
      '轻量柔性隔断',
      '真隔音构造',
      '高脚架空床',
      '不让猫进',
      '玻璃猫房',
      '预埋玻璃槽',
      '紧贴沙发靠背平行放置',
      '方案 A1',
      '力量健身房',
      '跑步机',
      '63.0㎡',
      '轻盈白纱帘',
      '合并综合单价',
      '3500K',
    ]) {
      expect(md, `md: ${must}`).toContain(must);
    }
    for (const must of ['方案 B', '次净衣挂区', '轻量柔性隔断', '高脚架空床', '不让猫进', '玻璃猫房', '紧贴沙发靠背平行放置', '方案 A1', '力量健身房', '跑步机', '63.0㎡']) {
      expect(brief, `brief: ${must}`).toContain(must);
    }
  });
});

describe('线上已有 hub-state.json 幂等平滑升级', () => {
  function makeOldOnlineState(): HubState {
    const s = createSeedState();
    s.house.name = '实测装修协同';
    s.budget.ceiling = '不超过 40 万';
    s.budget.publicNote = '40 万全包，地暖空调新风一起算。';
    s.budget.lines = [
      { id: 'b-hvac', label: '中央空调 + 水地暖 + 新风', amount: 8.8, note: '已收初稿报价' },
      { id: 'b-window', label: '阳台封窗', amount: 2.6, note: '旧备注' },
      { id: 'b-reserve', label: '机动金', amount: 5, note: '' },
    ];
    s.systems = [
      { id: 's-ac', label: '中央空调', included: true, note: '沿梁排布' },
      { id: 's-floor', label: '水地暖', included: true, note: '找平一起算' },
      { id: 's-window', label: '阳台封窗', included: false, note: '先看预算再定' },
    ];
    s.rooms = [
      { id: 'r-entry', name: '玄关', where: '入户', summary: '自定义玄关说明', points: ['换鞋凳'], mapBoxes: [{ x: 51, y: 9, w: 12, h: 15 }] },
      { id: 'r-living', name: '客厅', where: '南面', summary: '旧版客厅描述', points: ['留电视插座'], mapBoxes: [{ x: 31, y: 39, w: 35, h: 48 }] },
      { id: 'r-d', name: '左下角卧室 D', area: '12.2㎡', where: '左下角', summary: '靠左实墙布置 2m+ 长电竞桌', points: ['靠左实墙摆电竞桌'], mapBoxes: [{ x: 8, y: 51, w: 20, h: 38 }] },
      { id: 'r-b', name: '右上角卧室 B', area: '10.7㎡', where: '右上角 双面采光', summary: '待定健身房或客卧', points: ['双面窗'], mapBoxes: [{ x: 71, y: 10, w: 21, h: 30 }] },
      { id: 'r-a', name: '左上角卧室 A', area: '10.4㎡', where: '左上角', summary: '健身房（含跑步机与哑铃）', points: ['摆跑步机和哑铃'], mapBoxes: [{ x: 7, y: 10, w: 20, h: 30 }] },
      { id: 'r-master', name: '主卧', area: '19.2㎡', where: '右下角', summary: '带主卫主卧', points: ['待沟通'], mapBoxes: [{ x: 71, y: 47, w: 22, h: 41 }] },
    ];
    s.style.summary = '旧版风格概述';
    s.style.lighting = '旧版灯光';
    s.todos = [
      { id: 't-custom', title: '用户自定义待办：联系物业确认封窗颜色', note: '保留不能丢', done: false, visibility: 'public', createdAt: s.updatedAt, updatedAt: s.updatedAt },
    ];
    s.records = [
      { id: 'rec-custom', date: '2026-05-01', kind: '验房', title: '用户自定义验房记录', body: '已拍照留底', visibility: 'public', createdAt: s.updatedAt, updatedAt: s.updatedAt },
    ];
    s.files = [
      {
        id: 'up-real-plan',
        category: '02-户型与复尺',
        name: '实测图纸.svg',
        note: '用户已上传',
        mime: 'image/svg+xml',
        size: 1200,
        visibility: 'public',
        storage: 'local',
        key: '02-户型与复尺/实测图纸.svg',
        source: 'upload',
        createdAt: s.updatedAt,
        updatedAt: s.updatedAt,
      },
    ];
    return s;
  }

  it('首次加载安全同步纠偏后的最新口径，保留用户文件/待办/记录/金额/红框坐标，二次加载完全幂等', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hub-upgrade-'));
    dirs.push(dir);
    const old = makeOldOnlineState();
    fs.writeFileSync(path.join(dir, STATE_FILENAME), JSON.stringify(old, null, 2));

    ctx = await makeHub({}, {}, dir);
    const upgraded = ctx.hub.store.get();

    // 用户资产原样保留
    expect(upgraded.house.name).toBe('实测装修协同');
    expect(upgraded.files.map((f) => f.id)).toEqual(['up-real-plan']);
    expect(upgraded.todos.map((t) => t.id)).toEqual(['t-custom']);
    expect(upgraded.records.map((r) => r.id)).toEqual(['rec-custom']);
    expect(upgraded.budget.lines.find((l) => l.id === 'b-window')!.amount).toBe(2.6);
    expect(upgraded.budget.lines.find((l) => l.id === 'b-hvac')!.amount).toBe(8.8);

    // 纠偏后的房间口径同步，红框坐标与原房间 id 保留
    const roomD = upgraded.rooms.find((r) => r.id === 'r-d')!;
    expect(roomD.mapBoxes).toEqual([{ x: 8, y: 51, w: 20, h: 38 }]);
    expect(roomD.summary).toContain('紧贴沙发靠背平行放置');
    expect(roomD.summary).toContain('最左西墙');

    const master = upgraded.rooms.find((r) => r.id === 'r-master')!;
    expect(master.mapBoxes).toEqual([{ x: 71, y: 47, w: 22, h: 41 }]);
    expect(master.summary).toContain('方案 B');
    expect(master.summary).toContain('柔性隔断');
    expect(master.summary).toContain('不让猫进');
    expect(master.points.join(' ')).toContain('次净衣挂区');
    expect(master.points.join(' ')).toContain('真隔音构造');
    expect(master.points.join(' ')).toContain('高脚架空床');
    expect(master.pending).toBe(true);

    const roomA = upgraded.rooms.find((r) => r.id === 'r-a')!;
    expect(roomA.summary).toContain('龙门架/深蹲架');
    expect(roomA.summary).toContain('不再包含跑步机');

    const roomB = upgraded.rooms.find((r) => r.id === 'r-b')!;
    expect(roomB.summary).toContain('方案 A1');
    expect(roomB.points.join(' ')).toContain('水渍渗漏');

    const living = upgraded.rooms.find((r) => r.id === 'r-living')!;
    expect(living.summary).toContain('63.0㎡');
    expect(living.points.join(' ')).toContain('轻盈白纱帘');
    expect(living.points.join(' ')).toContain('玻璃猫房');
    expect(living.points.join(' ')).toContain('扫地机器人上下水基站');

    const entry = upgraded.rooms.find((r) => r.id === 'r-entry')!;
    expect(entry.mapBoxes).toEqual([{ x: 51, y: 9, w: 12, h: 15 }]);
    expect(entry.points.join(' ')).toContain('15–18cm');
    expect(entry.points.join(' ')).toContain('90°');
    expect(entry.points.join(' ')).toContain('除臭杀菌');
    expect(entry.avoid!.join(' ')).toContain('公共消防走廊');

    expect(upgraded.style.lighting).toContain('3500K');
    expect(upgraded.systems.find((s) => s.id === 's-window')!.included).toBe(true);

    // 幂等性校验
    const second = applyLatestLayoutDecisions(upgraded);
    expect(second.changed).toBe(false);
    const onDisk1 = fs.readFileSync(path.join(dir, STATE_FILENAME), 'utf8');
    const again = await makeHub({}, {}, dir);
    await again.hub.idle();
    expect(fs.readFileSync(path.join(dir, STATE_FILENAME), 'utf8')).toBe(onDisk1);
  });

  it('旧版大横厅合并行（r-hall 51.4㎡ 含双红框）升级时自动补入独立卧室 D 行并保留双红框坐标', () => {
    const legacy = createSeedState();
    legacy.rooms = [
      {
        id: 'r-hall',
        name: '大横厅（客厅影音 + 后方电竞区）',
        area: '51.4㎡',
        where: '南面中左 · 面宽 6.68m（客厅 39.2㎡ + 原南次卧 12.2㎡）',
        summary: '旧版合并横厅',
        points: [],
        avoid: [],
        mapBoxes: [
          { x: 36.2, y: 31.2, w: 18.2, h: 48.5 },
          { x: 23, y: 55.2, w: 13.5, h: 24.5 },
        ],
      },
      { id: 'r-corner', name: '北边最亮双面采光房（卧室 + 书房）', area: '10.7㎡', where: '东北', summary: '旧版', points: [], avoid: [] },
      { id: 'r-gym', name: '健身房', area: '10.4㎡', where: '西北', summary: '旧版', points: [], avoid: [] },
      { id: 'r-master', name: '主卧', area: '19.2㎡', where: '东南', summary: '旧版', points: [], avoid: [] },
      { id: 'r-master-bath', name: '主卫', area: '7.0㎡', where: '东南', summary: '旧版主卫', points: [], avoid: [] },
      { id: 'r-bath', name: '公卫', area: '4.7㎡', where: '正北', summary: '旧版公卫', points: [], avoid: [] },
    ];
    const first = applyLatestLayoutDecisions(legacy);
    expect(first.changed).toBe(true);
    const living = first.state.rooms.find((r) => r.id === 'r-hall')!;
    const bedD = first.state.rooms.find((r) => r.id === 'r-bedroom-d')!;
    const master = first.state.rooms.find((r) => r.id === 'r-master')!;
    const masterBath = first.state.rooms.find((r) => r.id === 'r-master-bath')!;
    const pubBath = first.state.rooms.find((r) => r.id === 'r-bath')!;
    expect(living.mapBoxes).toEqual([{ x: 36.2, y: 31.2, w: 18.2, h: 48.5 }]);
    expect(living.points.join(' ')).toContain('一体式封闭暖白防晒家政区');
    expect(living.points.join(' ')).toContain('3.4m–3.8m');
    expect(living.points.join(' ')).toContain('玻璃猫房');
    expect(bedD).toBeTruthy();
    expect(bedD.summary).toContain('紧贴沙发靠背平行放置');
    expect(bedD.mapBoxes).toEqual([{ x: 23, y: 55.2, w: 13.5, h: 24.5 }]);
    expect(master.summary).toContain('方案 B');
    expect(master.summary).toContain('双台盆');
    expect(masterBath.summary).toContain('双台盆');
    expect(pubBath.summary).toContain('干湿二分离');
    expect(pubBath.points.join(' ')).toContain('外置独立悬空洗手台');
    expect(applyLatestLayoutDecisions(first.state).changed).toBe(false);
  });

  it('既有线上态（含 Issue #1、Issues #2/#4、玻璃猫房、主卧方案 A、私有字段与 9 条上传附件）无损升级至主卧方案 B 且幂等', () => {
    const online = createSeedState();
    online.house = {
      ...online.house,
      name: '示例线上协同站',
      community: '示例私密小区名',
      unit: '示例 3 栋 1202',
      parking: 'B2-108',
    };
    online.housePrivate = { price: '320 万', contract: 'HT-2026-001', propertyFee: '3.2 元/平', notes: '私有备注保留' };
    online.privateMemo = '仅家人可见私密备忘';
    online.shares = [{ id: 'sh-online', token: 'tok-online-keep', note: '设计师分享', active: true, createdAt: online.updatedAt, lastUsedAt: null }];
    online.drive = { contextFileId: 'drv-keep-001', lastSyncAt: online.updatedAt, lastError: null };
    online.files = Array.from({ length: 9 }, (_, i) => ({
      id: `up-att-${i + 1}`,
      category: i < 2 ? '02-户型与复尺' : '03-现场与验房实拍',
      name: `现场附件-${i + 1}.svg`,
      note: `保留附件 ${i + 1}`,
      mime: 'image/svg+xml',
      size: 1024 + i,
      visibility: 'public' as const,
      storage: 'local' as const,
      key: `uploads/att-${i + 1}.svg`,
      source: 'upload' as const,
      createdAt: online.updatedAt,
      updatedAt: online.updatedAt,
    }));

    // 模拟上一版（方案 A）主卧与生活诉求/材质口径
    const masterIdx = online.rooms.findIndex((r) => r.id === 'r-master');
    online.rooms[masterIdx] = {
      ...online.rooms[masterIdx],
      name: '右下角 · 主卧套房（含 7.0㎡ 双台盆主卫）',
      summary: '按不可砸飘窗稳妥基准采用床向方案 A，东南 L 型飘窗延伸悬空抽屉梳妆台，主卧不让猫进。',
      points: ['南段东西向摆放加隔音层，北段步入式更衣区配主卫门，飘窗延伸悬空抽屉梳妆台，7.0㎡ 双台盆主卫。'],
      avoid: ['旧版主卧避坑'],
      mapBoxes: [{ x: 70.5, y: 46.5, w: 23.5, h: 43.5 }],
    };
    const sleepHabit = online.livingHabits!.find((h) => h.id === 'hab-sleep')!;
    sleepHabit.items[0] = '主卧按床向方案 A 东西向摆放，飘窗延伸悬空抽屉梳妆台，主卧不让猫进';
    online.style.materials[3] = '公区浅暖灰/米柔光大砖通铺（贴合水地暖导热且易打理），卧室铺温润木色地板，力量房铺深灰橡胶减振地垫';

    const first = applyLatestLayoutDecisions(online);
    expect(first.changed).toBe(true);

    // 主卧与生活诉求/材质平滑升级为方案 B，红框保留
    const master = first.state.rooms.find((r) => r.id === 'r-master')!;
    expect(master.mapBoxes).toEqual([{ x: 70.5, y: 46.5, w: 23.5, h: 43.5 }]);
    const masterText = [master.name, master.summary, ...master.points, ...(master.avoid ?? [])].join(' ');
    expect(masterText).toContain('方案 B');
    expect(masterText).toContain('次净衣挂区');
    expect(masterText).toContain('轻量柔性隔断');
    expect(masterText).toContain('真隔音构造');
    expect(masterText).toContain('高脚架空床');
    expect(masterText).toContain('不再放梳妆台');
    expect(masterText).toContain('双台盆');
    expect(masterText).toContain('不让猫进');
    expect(first.state.livingHabits!.find((h) => h.id === 'hab-sleep')!.items[0]).toContain('方案 B');
    expect(first.state.style.materials.join(' ')).toContain('全屋通铺浅暖灰柔光大砖');

    // Issue #1 玄关、Issues #2/#4 客厅/猫房/卧室 D/B/A 完整保留
    expect(first.state.rooms.find((r) => r.id === 'r-entry')!.points.join(' ')).toContain('15–18cm');
    expect(first.state.rooms.find((r) => r.id === 'r-living')!.points.join(' ')).toContain('玻璃猫房');
    expect(first.state.rooms.find((r) => r.id === 'r-bedroom-d')!.summary).toContain('3.68m');
    expect(first.state.rooms.find((r) => r.id === 'r-bedroom-b')!.summary).toContain('方案 A1');
    expect(first.state.rooms.find((r) => r.id === 'r-bedroom-a')!.summary).toContain('力量健身房');

    // 真实私有字段与全部 9 条上传附件零丢失
    expect(first.state.house.community).toBe('示例私密小区名');
    expect(first.state.house.unit).toBe('示例 3 栋 1202');
    expect(first.state.house.parking).toBe('B2-108');
    expect(first.state.housePrivate).toEqual(online.housePrivate);
    expect(first.state.privateMemo).toBe('仅家人可见私密备忘');
    expect(first.state.shares).toEqual(online.shares);
    expect(first.state.drive).toEqual(online.drive);
    expect(first.state.files).toHaveLength(9);
    expect(first.state.files.map((f) => f.id)).toEqual(online.files.map((f) => f.id));

    // 二次迁移完全幂等
    expect(applyLatestLayoutDecisions(first.state).changed).toBe(false);
  });

  it('含独立南阳台行（r-balcony）与已升级玄关细则的线上态升级幂等且完整同步三段式+玻璃猫房', () => {
    const prev = createSeedState();
    prev.rooms.push({
      id: 'r-balcony',
      name: '封后南阳台（纳入 63.0㎡ 大横厅）',
      area: '11.6㎡',
      where: '南向双开间 · 6.68m × 1.65m（与客厅贯通）',
      summary: '旧版阳台（仅偏西跑步机）',
      points: ['旧版 3.8m–4.2m 跑步机与封闭防晒柜'],
      avoid: ['旧避坑'],
      mapBoxes: [{ x: 20, y: 82, w: 48, h: 12 }],
    });
    const first = applyLatestLayoutDecisions(prev);
    expect(first.changed).toBe(true);
    const bal = first.state.rooms.find((r) => r.id === 'r-balcony')!;
    expect(bal.mapBoxes).toEqual([{ x: 20, y: 82, w: 48, h: 12 }]);
    expect(bal.points.join(' ')).toContain('一体式封闭暖白防晒家政区');
    expect(bal.points.join(' ')).toContain('扫地机器人上下水基站');
    expect(bal.points.join(' ')).toContain('玻璃猫房');
    expect(bal.points.join(' ')).toContain('预埋玻璃槽');
    expect(bal.points.join(' ')).toContain('≥3 个五孔插座');
    const entry = first.state.rooms.find((r) => r.id === 'r-entry')!;
    expect(entry.points.join(' ')).toContain('15–18cm');
    expect(entry.points.join(' ')).toContain('除臭杀菌');
    expect(applyLatestLayoutDecisions(first.state).changed).toBe(false);
  });
});

describe('交互式 3D 户型模型数据与 1 主图 + 2×2 意向效果图画廊', () => {
  it('3D 空间几何严格对齐西侧独立玄关、阳台三段+玻璃猫房、主卧方案 B+主卫门、次卧 B 方案 A1 与公卫二分离', () => {
    expect(FLOORPLAN_3D_VIEWS.map((v) => v.id)).toEqual(['overview', 'great-hall', 'esports', 'study', 'gym', 'master']);
    const byId = Object.fromEntries(FLOORPLAN_3D_ROOMS.map((r) => [r.id, r]));
    // 独立玄关位于中左西墙（卧室 A 下方、卧室 D 上方）
    expect(byId['entry'].cx).toBeLessThan(byId['kitchen'].cx);
    expect(byId['entry'].cz).toBeGreaterThan(byId['bedroom-a'].cz);
    expect(byId['entry'].cz).toBeLessThan(byId['bedroom-d'].cz);
    expect(byId['entry'].note).toContain('西侧独立入户玄关');
    expect(byId['entry'].note).toContain('15–18cm');
    expect(byId['entry'].note).toContain('90°');
    expect(byId['entry'].note).toContain('公共消防走廊');
    // 厨房与公卫 B 直接紧邻排在正北墙
    expect(byId['kitchen'].x1).toBeCloseTo(byId['bath'].x0, 2);
    expect(byId['kitchen'].z0).toBeCloseTo(byId['bath'].z0, 2);
    expect(byId['bath'].note).toContain('干湿二分离');
    expect(byId['bath'].note).toContain('外置独立悬空洗手台');
    // 上北下南左西右东
    expect(byId['bedroom-a'].cx).toBeLessThan(byId['bedroom-b'].cx);
    expect(byId['bedroom-a'].cz).toBeLessThan(byId['bedroom-d'].cz);
    expect(byId['bedroom-b'].cz).toBeLessThan(byId['master'].cz);
    expect(byId['bedroom-d'].cx).toBeLessThan(byId['master'].cx);
    expect(byId['bedroom-d'].note).toContain('紧贴沙发靠背平行放置');
    expect(byId['bedroom-d'].note).toContain('3.68m');
    expect(byId['living'].note).toContain('一体式封闭暖白防晒家政区');
    expect(byId['living'].note).toContain('3.4m–3.8m');
    expect(byId['living'].note).toContain('玻璃猫房');
    expect(byId['bedroom-b'].note).toContain('方案 A1');
    expect(byId['bedroom-b'].note).toContain('0.90m+');
    expect(byId['master'].note).toContain('主卧不让猫进');
    expect(byId['master'].note).toContain('方案 B');
    expect(byId['master'].note).toContain('次净衣挂区');
    expect(byId['master'].note).toContain('轻量柔性隔断');
    expect(byId['master'].note).toContain('真隔音构造');
    expect(byId['master'].note).toContain('高脚架空床');
    expect(byId['master'].note).toContain('内开主卫门');
    expect(byId['master'].note).toContain('双台盆');
  });

  it('意向效果图画廊为 1 主视觉横幅 + 2×2 四大空间共 5 张，主卧同步方案 B 且无空白占位卡', () => {
    expect(CONCEPT_RENDERS).toHaveLength(5);
    expect(CONCEPT_RENDERS[0].featured).toBe(true);
    expect(CONCEPT_RENDERS.slice(1).every((r) => r.featured === false)).toBe(true);
    expect(CONCEPT_RENDERS.map((r) => r.file)).toEqual([
      '01-wide-hall-behind-sofa.webp',
      '06-balcony-glass-cat-room.webp',
      '05-master-suite-dressing-vanity.webp',
      '03-study-guest-bedroom.webp',
      '04-power-gym-room.webp',
    ]);
    const masterRender = CONCEPT_RENDERS.find((r) => r.id === 'render-master-suite')!;
    expect(masterRender.tag).toContain('方案 B');
    expect(masterRender.title).toContain('方案 B');
    expect(masterRender.caption).toContain('轻量柔性隔断');
    expect(masterRender.caption).toContain('次净衣挂区');
    expect(masterRender.caption).toContain('高脚架空床');
    expect(CONCEPT_RENDERS_FOOTNOTE).toContain('AI 生成，非最终施工图');
    expect(CONCEPT_RENDERS_FOOTNOTE).toContain('现场激光复尺');
  });
});
