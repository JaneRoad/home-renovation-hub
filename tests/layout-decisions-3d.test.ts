import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { HubState } from '../shared/types';
import { STATE_FILENAME } from '../shared/constants';
import { CONCEPT_RENDERS, CONCEPT_RENDERS_FOOTNOTE } from '../shared/concept-renders.mjs';
import {
  FLOORPLAN_3D_ROOMS,
  FLOORPLAN_3D_VIEWS,
  INTERIOR_CAMERA_VIEWS,
  mountFloorPlan3D,
} from '../shared/floorplan3d-engine.mjs';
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

  it('覆盖阳台三段式+玻璃猫房、卧室 D 西墙柜、主卧方案 B、次卧 B 主方案 B2 与玄关细则', () => {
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
      '彻底零衣柜',
      '1.60m',
      '100% 可逆',
      '40cm 窄斗柜',
      '55cm 顶柜',
      '40–45cm 深到顶吊柜',
      '非承重轻体墙',
      '西移 20–30cm',
      '约 2.0m',
      '全屋换季二级分流',
      '玄关通顶除味鞋柜挂衣区',
      '北向卧室 B 轻衣柜',
      '卧室 D 西墙 3.68m 通顶大柜',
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
    for (const forbidden of ['东墙南段', '封闭换季/被褥通顶柜', '两排衣柜', '3.25m+']) {
      expect(masterAll, `master forbidden: ${forbidden}`).not.toContain(forbidden);
    }
    expect(master.pending).toBe(true);
    expect(master.pendingNote).toContain('现场激光复尺');
    expect(master.pendingNote).toContain('西移 20–30cm');

    const roomD = seed.rooms.find((r) => r.id === 'r-bedroom-d')!;
    expect(roomD.area).toBe('12.2㎡');
    expect(roomD.summary).toContain('紧贴沙发靠背平行放置');
    expect(roomD.summary).toContain('3.68m');
    expect(roomD.points.join(' ')).toContain('2.2m–2.6m');
    expect(roomD.points.join(' ')).toContain('默认完全敞开');

    const roomB = seed.rooms.find((r) => r.id === 'r-bedroom-b')!;
    const roomBPlansText = (roomB.plans ?? []).flatMap((p) => [p.label, p.tag ?? '', p.summary ?? '', ...p.points]).join(' ');
    const roomBAll = [roomB.name, roomB.where, roomB.summary, roomBPlansText, ...roomB.points, ...(roomB.avoid ?? []), roomB.pendingNote ?? ''].join(' ');
    expect(roomB.area).toBe('10.7㎡');
    expect(roomB.plans).toHaveLength(2);
    expect(roomB.plans![0].id).toBe('plan-b2');
    expect(roomB.plans![1].id).toBe('plan-a1');
    expect(roomB.pending).toBe(true);
    for (const must of [
      '方案 B2',
      '当前默认主方案',
      '100% 灵活可逆',
      '双核并存',
      '1.65–1.75m',
      '柔光白纱帘',
      '1.40–1.45m',
      '25–30cm',
      '0.65m × 0.35m',
      '1.10–1.25m',
      '0.58m',
      '折叠沙发床',
      '0.90m',
      '1.7m+',
      '30 秒展平',
      '双联五孔',
      '双超六类网口',
      '桌下理线槽',
      '备用常电五孔',
      '水渍渗漏',
      '3.68m',
      '方案 A1',
      '远期可逆备选',
      '0.85m',
      '18cm',
      '0.90m+',
    ]) {
      expect(roomBAll, `roomB: ${must}`).toContain(must);
    }
    for (const forbidden of ['投影', '冰吧', '电竞影音', '重度多屏', '重度电竞']) {
      expect(roomBAll, `roomB forbidden: ${forbidden}`).not.toContain(forbidden);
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

    // 厨房 179cm 高低台面 + 餐厅方案 A（西墙 2.11m 咖啡水吧 + 居中餐岛一体）
    const dining = seed.rooms.find((r) => r.id === 'r-dining')!;
    const diningAll = [dining.name, dining.where, dining.summary, ...dining.points, ...(dining.avoid ?? []), dining.pendingNote ?? ''].join(' ');
    for (const must of [
      '方案 A',
      '179cm',
      '93–95cm',
      '84–85cm',
      '13–16 套全嵌洗碗机',
      '162–165cm',
      '32–35cm',
      '7 字型',
      '8–10cm',
      '极窄黑框三联动玻璃移门',
      '159cm',
      '2.11m',
      '85–86cm',
      '55–60cm',
      '4㎡ 专线',
      'PE 净水直饮管',
      '25–30cm 迷你洗杯槽',
      '0.85m × 0.85m',
      '86–88cm',
      '1.45m × 0.85m',
      '2.30m',
      '0.95–1.10m+',
    ]) {
      expect(diningAll, `dining: ${must}`).toContain(must);
    }
    expect(dining.pending).toBe(true);
    expect(dining.pendingNote).toContain('PE 净水直饮管');
    expect(dining.pendingNote).toContain('4㎡ 专线');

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
      '方案 B2',
      '折叠沙发床',
      '1.10–1.25m',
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
    expect(md).not.toContain('迷你冰吧');
    for (const must of ['方案 B', '次净衣挂区', '轻量柔性隔断', '高脚架空床', '不让猫进', '玻璃猫房', '紧贴沙发靠背平行放置', '方案 B2', '折叠沙发床', '1.10–1.25m', '方案 A1', '力量健身房', '跑步机', '63.0㎡']) {
      expect(brief, `brief: ${must}`).toContain(must);
    }
    expect(brief).not.toContain('迷你冰吧');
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
    expect(roomB.summary).toContain('方案 B2');
    expect(roomB.plans).toHaveLength(2);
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

  it('当前线上最新版（已含旧版主卧方案 B 东墙南段换季柜与第六章 timeline 用户改动）迁移至主卧睡眠区零衣柜且 100% 保留 timeline、其余空间、私有字段与 9 条附件', () => {
    const online = createSeedState();
    online.house = {
      ...online.house,
      name: '示例线上最新协同站',
      community: '示例私密小区名',
      unit: '示例 5 栋 901',
      parking: 'B1-206',
    };
    online.housePrivate = { price: '310 万', contract: 'HT-2026-009', propertyFee: '3.1 元/平', notes: '私有备注完整保留' };
    online.privateMemo = '仅家人可见最新备忘';
    online.shares = [{ id: 'sh-v6', token: 'tok-v6-keep', note: '设计师只读链接', active: true, createdAt: online.updatedAt, lastUsedAt: null }];
    online.drive = { contextFileId: 'drv-v6-keep', lastSyncAt: online.updatedAt, lastError: null };
    online.files = Array.from({ length: 9 }, (_, i) => ({
      id: `up-v6-att-${i + 1}`,
      category: i < 2 ? '02-户型与复尺' : '03-现场与验房实拍',
      name: `现场附件-${i + 1}.svg`,
      note: `保留附件 ${i + 1}`,
      mime: 'image/svg+xml',
      size: 2048 + i,
      visibility: 'public' as const,
      storage: 'local' as const,
      key: `uploads/v6-att-${i + 1}.svg`,
      source: 'upload' as const,
      createdAt: online.updatedAt,
      updatedAt: online.updatedAt,
    }));

    // 模拟线上已存在的第六章 timeline 用户编辑态（自定义开工日、已勾选节点与备注）
    online.timeline!.constructionStartDate = '2026-09-10';
    online.timeline!.phases[0].checklist[0].done = true;
    online.timeline!.phases[0].checklist[1].done = true;
    online.timeline!.phases[2].note = '用户自定义水电备注：开工前复尺核验主卫门墙体';
    const expectedTimeline = structuredClone(online.timeline);

    // 补齐独立的南阳台与主卫两行，模拟线上完整 10 空间（含主卧 + 其余 9 空间）
    online.rooms.push(
      {
        id: 'r-balcony',
        name: '封后南阳台（三段式 · 纳入 63.0㎡ 大横厅）',
        area: '11.6㎡',
        where: '南向双开间 · 6.68m × 1.65m（西端家政 / 中偏西跑步机 / 东端玻璃猫房）',
        summary: '确认封南阳台（11.6㎡）纳入 63.0㎡ 大横厅，按三段式落位。',
        points: ['一体式封闭暖白防晒家政区', '3.4m–3.8m 跑步机', '玻璃猫房与预埋玻璃槽'],
        avoid: ['洗衣污水误接纯雨水管'],
      },
      {
        id: 'r-master-bath',
        name: '主卫（7.0㎡ 大明卫 · 双台盆）',
        area: '7.0㎡',
        where: '东南套房内 · 3.75m × 1.85m',
        summary: '1.6m–1.8m 双台盆 + 独立马桶 + 独立淋浴。',
        points: ['双台盆 + 双抽拉龙头'],
        avoid: ['只做单台盆'],
      },
    );
    const otherRoomsBefore = structuredClone(online.rooms.filter((r) => r.id !== 'r-master'));

    // 模拟上一版（含东墙南段换季柜）主卧方案 B、生活诉求与成员属性
    const masterIdx = online.rooms.findIndex((r) => r.id === 'r-master');
    online.rooms[masterIdx] = {
      ...online.rooms[masterIdx],
      summary:
        '采用主卧「适我化」方案 B：南段东西向摆 1.8m×2.0m 简化高脚架空床（西墙 5–7cm 真隔音、不配床尾凳、东墙南段补换季柜，床尾净过道 ≥1.00m）；7.0㎡ 双台盆；主卧不让猫进。',
      points: [
        '北段 L 型单排更衣与次净衣挂区、轻量柔性隔断、5–7cm 真隔音构造、高脚架空床、东墙南段补做约 1.40–1.50m 封闭换季/被褥通顶柜，两排衣柜合计提供 3.25m+ 收纳量。',
      ],
      avoid: ['选用厚床头或配置床尾凳挤占床尾 ≥1.00m 净过道'],
      mapBoxes: [{ x: 70.2, y: 46.2, w: 23.8, h: 43.6 }],
    };
    const sleepHabit = online.livingHabits!.find((h) => h.id === 'hab-sleep')!;
    sleepHabit.items[0] =
      '主卧方案 B：北段次净衣挂区 + 轻量柔性隔断 + 南段高脚架空床 + 东墙南段补 1.40–1.50m 封闭换季柜仍保床尾 ≥1.00m 通道，主卧不让猫进';
    online.people[1].traits![0].value =
      '主卧方案 B：北段 L 型更衣+东墙悬空梳妆零打扰闭环（含次净衣挂区与抽拉脏衣篮）+ 东墙南段封闭换季柜';

    const first = applyLatestLayoutDecisions(online);
    expect(first.changed).toBe(true);

    // 主卧精准升级为睡眠区零衣柜新版，彻底清除东墙南段换季柜残留，红框原样保留
    const master = first.state.rooms.find((r) => r.id === 'r-master')!;
    expect(master.mapBoxes).toEqual([{ x: 70.2, y: 46.2, w: 23.8, h: 43.6 }]);
    const masterText = [master.name, master.summary, ...master.points, ...(master.avoid ?? []), master.pendingNote ?? ''].join(' ');
    expect(masterText).toContain('彻底零衣柜');
    expect(masterText).toContain('1.60m');
    expect(masterText).toContain('全屋换季二级分流');
    expect(masterText).toContain('西移 20–30cm');
    expect(masterText).not.toContain('东墙南段');
    expect(masterText).not.toContain('3.25m+');
    expect(masterText).not.toContain('封闭换季/被褥通顶柜');

    // livingHabits 与 people 同步无残留
    const upgradedSleepHabit = first.state.livingHabits!.find((h) => h.id === 'hab-sleep')!.items[0];
    expect(upgradedSleepHabit).toContain('彻底零衣柜');
    expect(upgradedSleepHabit).toContain('西移 20–30cm');
    expect(upgradedSleepHabit).not.toContain('东墙南段');
    expect(first.state.people[1].traits![0].value).toContain('睡眠区零衣柜');
    expect(first.state.people[1].traits![0].value).not.toContain('东墙南段');

    // 第六章 timeline 用户状态、其余 9 空间、私有字段与 9 条附件 100% 无损保留
    expect(first.state.timeline).toEqual(expectedTimeline);
    expect(first.state.rooms.filter((r) => r.id !== 'r-master')).toEqual(otherRoomsBefore);
    expect(first.state.house.community).toBe('示例私密小区名');
    expect(first.state.house.unit).toBe('示例 5 栋 901');
    expect(first.state.housePrivate).toEqual(online.housePrivate);
    expect(first.state.privateMemo).toBe('仅家人可见最新备忘');
    expect(first.state.shares).toEqual(online.shares);
    expect(first.state.drive).toEqual(online.drive);
    expect(first.state.files).toHaveLength(9);

    // 二次迁移完全幂等
    expect(applyLatestLayoutDecisions(first.state).changed).toBe(false);
  });

  it('已含主卧方案 B 零衣柜与第六章 timeline 的线上最新态升级餐厨方案 A（高低台面 + 西墙咖啡水吧 + 居中餐岛一体）无损且幂等', () => {
    const online = createSeedState();
    online.house = {
      ...online.house,
      name: '示例最新线上站',
      community: '示例私密小区名',
      unit: '示例 2 栋 602',
    };
    online.timeline!.constructionStartDate = '2026-09-18';
    online.timeline!.phases[1].checklist[0].done = true;
    const expectedTimeline = structuredClone(online.timeline);
    const expectedMaster = structuredClone(online.rooms.find((r) => r.id === 'r-master')!);

    // 模拟旧版厨房与餐厅卡片与净水条目
    const diningIdx = online.rooms.findIndex((r) => r.id === 'r-dining');
    online.rooms[diningIdx] = {
      id: 'r-dining',
      name: '厨房与餐厅区',
      area: '厨房 6.8㎡',
      where: '正北墙带窗 · 与公卫 B 直接紧邻',
      summary: '旧版厨房描述',
      points: ['旧版嵌入式家电排布'],
      avoid: ['旧版避坑'],
      mapBoxes: [{ x: 35.5, y: 7.5, w: 21, h: 25 }],
    };
    const waterSys = online.systems.find((s) => s.id === 's-water')!;
    waterSys.note = '进户装前置过滤，厨房水槽下留净水机的位置和插座。';
    const cleanHab = online.livingHabits!.find((h) => h.id === 'hab-clean')!;
    cleanHab.items = cleanHab.items.filter((x) => !x.includes('93–95cm') && !x.includes('咖啡水吧'));

    const first = applyLatestLayoutDecisions(online);
    expect(first.changed).toBe(true);

    const upgradedDining = first.state.rooms.find((r) => r.id === 'r-dining')!;
    expect(upgradedDining.mapBoxes).toEqual([{ x: 35.5, y: 7.5, w: 21, h: 25 }]);
    const dText = [upgradedDining.name, upgradedDining.summary, ...upgradedDining.points, ...(upgradedDining.avoid ?? []), upgradedDining.pendingNote ?? ''].join(' ');
    for (const must of ['方案 A', '93–95cm', '84–85cm', '162–165cm', '三联动玻璃移门', '咖啡水吧', '餐岛一体', 'PE 净水直饮管', '4㎡ 专线']) {
      expect(dText, must).toContain(must);
    }
    expect(first.state.systems.find((s) => s.id === 's-water')!.note).toContain('PE 净水直饮管');
    expect(first.state.livingHabits!.find((h) => h.id === 'hab-clean')!.items.join(' ')).toContain('咖啡水吧');

    // 主卧方案 B 零衣柜与第六章 timeline 100% 完整保留
    expect(first.state.rooms.find((r) => r.id === 'r-master')).toEqual(expectedMaster);
    expect(first.state.timeline).toEqual(expectedTimeline);
    expect(first.state.house.community).toBe('示例私密小区名');

    // 幂等性
    expect(applyLatestLayoutDecisions(first.state).changed).toBe(false);
  });

  it('已含主卧方案 B 零衣柜+投影仪、卧室 A 闺蜜机、餐厨方案 A、独立阳台、第六章 timeline 与自定义编辑的线上最新态无损将卧室 B 从 A1 默认切换为主方案 B2 且完全幂等', () => {
    const online = createSeedState();
    online.house = {
      ...online.house,
      name: '示例最新线上站',
      community: '示例私密小区名',
      unit: '示例 6 栋 1102',
      parking: 'B2-302',
    };
    online.housePrivate = { price: '315 万', contract: 'HT-2026-018', propertyFee: '3.2 元/平', notes: '私有备注完整保留' };
    online.privateMemo = '仅家人可见最新备忘';
    online.shares = [{ id: 'sh-b2', token: 'tok-b2-keep', note: '设计师只读链接', active: true, createdAt: online.updatedAt, lastUsedAt: null }];
    online.drive = { contextFileId: 'drv-b2-keep', lastSyncAt: online.updatedAt, lastError: null };
    online.files = Array.from({ length: 9 }, (_, i) => ({
      id: `up-b2-att-${i + 1}`,
      category: i < 2 ? '02-户型与复尺' : '03-现场与验房实拍',
      name: `现场附件-${i + 1}.svg`,
      note: `保留附件 ${i + 1}`,
      mime: 'image/svg+xml',
      size: 2048 + i,
      visibility: 'public' as const,
      storage: 'local' as const,
      key: `uploads/b2-att-${i + 1}.svg`,
      source: 'upload' as const,
      createdAt: online.updatedAt,
      updatedAt: online.updatedAt,
    }));

    // 第六章 timeline 用户编辑态
    online.timeline!.constructionStartDate = '2026-09-22';
    online.timeline!.phases[0].checklist[0].done = true;
    online.timeline!.phases[1].note = '用户自定义复尺备注：重点测北次卧东窗窗帘盒与南墙净宽';
    const expectedTimeline = structuredClone(online.timeline);

    // 独立阳台行
    online.rooms.push({
      id: 'r-balcony',
      name: '封后南阳台（三段式 · 纳入 63.0㎡ 大横厅）',
      area: '11.6㎡',
      where: '南向双开间 · 6.68m × 1.65m（西端家政 / 中偏西跑步机 / 东端玻璃猫房）',
      summary: '确认封南阳台（11.6㎡）纳入 63.0㎡ 大横厅，按三段式落位。',
      points: ['一体式封闭暖白防晒家政区', '3.4m–3.8m 跑步机', '玻璃猫房与预埋玻璃槽'],
      avoid: ['洗衣污水误接纯雨水管'],
    });

    // 用户在其他生活维度做的自定义备注（应原样保留）
    online.livingHabits!.find((h) => h.id === 'hab-smart')!.items.push('用户自定义智能备注：玄关网关留双电源');

    // 将卧室 B 模拟为线上旧版“方案 A1 默认 + 方案 B2 备选（含已否决的投影与迷你冰吧）”
    const roomBIdx = online.rooms.findIndex((r) => r.id === 'r-bedroom-b');
    online.rooms[roomBIdx] = {
      id: 'r-bedroom-b',
      name: '右上角 · 卧室 B（次卧办公 · 方案 A1 / B2 并列）',
      area: '10.7㎡',
      where: '右上角（东北边套）· 3.13m × 3.41m · 北+东双面采光 · 西南内开门 · 方案 A1 默认 / 方案 B2 备选',
      summary: '并列收录「方案 A1（当前默认）」与「方案 B2（复尺备选：投影与迷你冰吧）」。',
      plans: [
        { id: 'plan-a1', label: '方案 A1 · 固定 1.5m 齐边床 + 侧光办公桌', tag: '当前默认', summary: '对角错位', points: ['东南角 1.5m 床'] },
        { id: 'plan-b2', label: '方案 B2 · L 型双升降桌 + 折叠沙发床 + 投影冰吧', tag: '复尺备选', summary: '电竞影音书房', points: ['透明门迷你冰吧与 90–100 寸投影墙'] },
      ],
      points: ['迷你冰吧留独立常电五孔；投影墙下方插座压低至 35cm；验房整改北窗水渍渗漏。'],
      avoid: ['投影墙下方插座高于 35cm', '未整改北窗下方水渍渗漏'],
      pending: true,
      pendingNote: '待拿钥匙激光复尺二选一。',
      mapBoxes: [{ x: 70.5, y: 8.5, w: 23.5, h: 31.5 }],
    };
    const workHabit = online.livingHabits!.find((h) => h.id === 'hab-work')!;
    workHabit.items[1] = '右上角卧室 B 当前默认方案 A1 对角错位布局，同时并列收录备选方案 B2（承接重度多屏主机外设）';
    const sleepHabit = online.livingHabits!.find((h) => h.id === 'hab-sleep')!;
    sleepHabit.items[2] = '右上角卧室 B（10.7㎡）默认方案 A1 放东南角 1.5m 窄框床；备选方案 B2 以折叠沙发床 + 90–100 寸投影墙与迷你冰吧替代';

    const otherRoomsBefore = structuredClone(online.rooms.filter((r) => r.id !== 'r-bedroom-b'));

    const first = applyLatestLayoutDecisions(online);
    expect(first.changed).toBe(true);

    // 卧室 B 精准升级为主方案 B2 + 远期可逆备选 A1，保留原红框坐标并彻底清除投影/冰吧表述
    const upgradedB = first.state.rooms.find((r) => r.id === 'r-bedroom-b')!;
    expect(upgradedB.mapBoxes).toEqual([{ x: 70.5, y: 8.5, w: 23.5, h: 31.5 }]);
    expect(upgradedB.plans).toHaveLength(2);
    expect(upgradedB.plans![0].id).toBe('plan-b2');
    expect(upgradedB.plans![1].id).toBe('plan-a1');
    const bAll = [
      upgradedB.name,
      upgradedB.where,
      upgradedB.summary,
      ...upgradedB.plans!.flatMap((p) => [p.label, p.tag ?? '', p.summary ?? '', ...p.points]),
      ...upgradedB.points,
      ...(upgradedB.avoid ?? []),
      upgradedB.pendingNote ?? '',
    ].join(' ');
    for (const must of [
      '方案 B2',
      '当前默认主方案',
      '1.65–1.75m',
      '1.40–1.45m',
      '25–30cm',
      '0.65m × 0.35m',
      '1.10–1.25m',
      '折叠沙发床',
      '1.7m+',
      '双超六类网口',
      '备用常电五孔',
      '水渍渗漏',
      '方案 A1',
      '远期可逆备选',
    ]) {
      expect(bAll, `migrated roomB: ${must}`).toContain(must);
    }
    for (const forbidden of ['投影', '冰吧', '电竞影音', '重度多屏']) {
      expect(bAll, `migrated roomB forbidden: ${forbidden}`).not.toContain(forbidden);
    }

    // livingHabits 精准同步卧室 B 至主方案 B2 且保留用户自定义智能备注
    const migratedWorkB = first.state.livingHabits!.find((h) => h.id === 'hab-work')!.items[1];
    const migratedSleepB = first.state.livingHabits!.find((h) => h.id === 'hab-sleep')!.items[2];
    expect(migratedWorkB).toContain('主方案 B2');
    expect(migratedWorkB).toContain('1.65–1.75m');
    expect(migratedWorkB).not.toContain('重度多屏');
    expect(migratedSleepB).toContain('主方案 B2');
    expect(migratedSleepB).toContain('1.10–1.25m');
    expect(migratedSleepB).toContain('折叠沙发床');
    expect(migratedSleepB).not.toContain('迷你冰吧');
    expect(migratedSleepB).not.toContain('投影');
    expect(first.state.livingHabits!.find((h) => h.id === 'hab-smart')!.items).toContain('用户自定义智能备注：玄关网关留双电源');

    // 第六章 timeline、其余 9 个房间（含主卧投影仪、卧室 A 闺蜜机、餐厨方案 A、阳台猫房）、私有字段与 9 条附件 100% 原样保留
    expect(first.state.timeline).toEqual(expectedTimeline);
    expect(first.state.rooms.filter((r) => r.id !== 'r-bedroom-b')).toEqual(otherRoomsBefore);
    expect(first.state.house.community).toBe('示例私密小区名');
    expect(first.state.house.unit).toBe('示例 6 栋 1102');
    expect(first.state.housePrivate).toEqual(online.housePrivate);
    expect(first.state.privateMemo).toBe('仅家人可见最新备忘');
    expect(first.state.shares).toEqual(online.shares);
    expect(first.state.drive).toEqual(online.drive);
    expect(first.state.files).toHaveLength(9);

    // 多次运行完全幂等
    const second = applyLatestLayoutDecisions(first.state);
    expect(second.changed).toBe(false);
    expect(second.state).toEqual(first.state);
    const third = applyLatestLayoutDecisions(second.state);
    expect(third.changed).toBe(false);
  });
});

describe('交互式 3D 户型模型数据、6 个室内人眼机位与 3×2 意向效果图画廊', () => {
  it('3D 空间几何严格对齐餐厨方案 A、西侧独立玄关、阳台三段+玻璃猫房、主卧方案 B+主卫门、次卧 B 主方案 B2 与公卫二分离', () => {
    expect(FLOORPLAN_3D_VIEWS.map((v) => v.id)).toEqual([
      'overview',
      'sunlight-context',
      'dining-kitchen',
      'great-hall',
      'esports',
      'study',
      'gym',
      'master',
    ]);
    const byId = Object.fromEntries(FLOORPLAN_3D_ROOMS.map((r) => [r.id, r]));
    // 独立玄关位于中左西墙（卧室 A 下方、卧室 D 上方）
    expect(byId['entry'].cx).toBeLessThan(byId['kitchen'].cx);
    expect(byId['entry'].cz).toBeGreaterThan(byId['bedroom-a'].cz);
    expect(byId['entry'].cz).toBeLessThan(byId['bedroom-d'].cz);
    expect(byId['entry'].note).toContain('西侧独立入户玄关');
    expect(byId['entry'].note).toContain('15–18cm');
    expect(byId['entry'].note).toContain('90°');
    expect(byId['entry'].note).toContain('公共消防走廊');
    // 厨房与公卫 B 直接紧邻排在正北墙，同步方案 A 高低台面、咖啡水吧与居中餐岛一体
    expect(byId['kitchen'].x1).toBeCloseTo(byId['bath'].x0, 2);
    expect(byId['kitchen'].z0).toBeCloseTo(byId['bath'].z0, 2);
    expect(byId['kitchen'].note).toContain('93–95cm');
    expect(byId['kitchen'].note).toContain('84–85cm');
    expect(byId['kitchen'].note).toContain('极窄黑框三联动玻璃移门');
    expect(byId['kitchen'].note).toContain('咖啡水吧');
    expect(byId['kitchen'].note).toContain('0.85m×0.85m');
    expect(byId['kitchen'].note).toContain('1.45m×0.85m');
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
    expect(FLOORPLAN_3D_VIEWS.find((v) => v.id === 'study')?.label).toBe('卧室 B 书房+折叠床');
    expect(byId['bedroom-b'].note).toContain('主方案 B2');
    expect(byId['bedroom-b'].note).toContain('1.65–1.75m');
    expect(byId['bedroom-b'].note).toContain('1.10–1.25m');
    expect(byId['bedroom-b'].note).toContain('折叠沙发床');
    expect(byId['bedroom-b'].note).toContain('1.7m+');
    expect(byId['bedroom-b'].note).not.toContain('投影');
    expect(byId['bedroom-b'].note).not.toContain('冰吧');
    expect(byId['master'].note).toContain('主卧不让猫进');
    expect(byId['master'].note).toContain('方案 B');
    expect(byId['master'].note).toContain('次净衣挂区');
    expect(byId['master'].note).toContain('轻量柔性隔断');
    expect(byId['master'].note).toContain('真隔音构造');
    expect(byId['master'].note).toContain('高脚架空床');
    expect(byId['master'].note).toContain('内开主卫门');
    expect(byId['master'].note).toContain('双台盆');
    expect(byId['master'].note).toContain('彻底零衣柜');
    expect(byId['master'].note).toContain('1.60m');
    expect(byId['master'].note).toContain('100% 可逆');
    expect(byId['master'].note).toContain('到顶吊柜');
    expect(byId['master'].note).toContain('西移 20–30cm');
    expect(byId['master'].note).toContain('全屋分流');
    expect(byId['master'].note).not.toContain('东墙南段');
    expect(byId['master'].note).not.toContain('封闭换季柜');
    // 3D 场景构建源码包含餐厨方案 A 实体、6 机位人眼控制与纯净导出模式，且不再含睡眠区东墙换季柜
    const engineSrc = mountFloorPlan3D.toString();
    expect(engineSrc).not.toContain('东墙南段封闭换季柜');
    expect(engineSrc).not.toContain('东墙南段换季柜');
    expect(engineSrc).not.toContain('封闭换季柜（北扇）');
    expect(engineSrc).not.toContain('方案 A1 对角错位');
    expect(engineSrc).toContain('北窗主升降桌（1.65–1.75m）');
    expect(engineSrc).toContain('西墙副升降桌 + 双层隔板');
    expect(engineSrc).toContain('东北窄高书架柜');
    expect(engineSrc).toContain('东南 1.5m 折叠沙发床');
    expect(engineSrc).toContain('南墙通顶换季衣柜');
    expect(engineSrc).toContain('梳妆台上方通顶吊柜');
    expect(engineSrc).toContain('睡眠区零衣柜 · 东墙留白约 1.60m');
    expect(engineSrc).toContain('高低台厨房（93–95 / 84–85cm）');
    expect(engineSrc).toContain('西墙咖啡水吧柜');
    expect(engineSrc).toContain('居中餐岛一体');
    expect(engineSrc).toContain('极窄黑框三联动玻璃移门');
    expect(engineSrc).toContain('setInteriorCamera');
    expect(engineSrc).toContain('setCleanExportMode');
    expect(engineSrc).toContain('setShowPins');
  });

  it('6 个室内人眼机位（cam-01 ~ cam-06）与 3×2 意向效果图画廊 1:1 同源对齐，参数合理', () => {
    expect(INTERIOR_CAMERA_VIEWS).toHaveLength(6);
    expect(CONCEPT_RENDERS).toHaveLength(6);
    expect(INTERIOR_CAMERA_VIEWS.map((c) => c.id)).toEqual([
      'cam-01',
      'cam-02',
      'cam-03',
      'cam-04',
      'cam-05',
      'cam-06',
    ]);
    expect(CONCEPT_RENDERS.map((r) => r.file)).toEqual([
      '01-wide-hall-behind-sofa.webp',
      '02-dining-coffee-bar-kitchen.webp',
      '03-study-guest-bedroom.webp',
      '04-power-gym-room.webp',
      '05-master-suite-dressing-vanity.webp',
      '06-balcony-glass-cat-room.webp',
    ]);
    expect(CONCEPT_RENDERS.every((r) => r.featured === false)).toBe(true);
    for (let i = 0; i < 6; i++) {
      const cam = INTERIOR_CAMERA_VIEWS[i];
      const rnd = CONCEPT_RENDERS[i];
      expect(cam.renderFile).toBe(rnd.file);
      expect(cam.id).toBe(rnd.cameraId);
      expect(cam.code).toBe(rnd.cameraCode);
      expect(cam.cameraPos[1]).toBeGreaterThanOrEqual(1.40);
      expect(cam.cameraPos[1]).toBeLessThanOrEqual(1.60);
      expect(cam.fov).toBeGreaterThanOrEqual(52);
      expect(cam.fov).toBeLessThanOrEqual(60);
    }
    const studyCam = INTERIOR_CAMERA_VIEWS.find((c) => c.id === 'cam-03')!;
    expect(studyCam.shortLabel).toBe('卧室 B 书房客卧');
    expect(studyCam.cameraPos[0]).toBeGreaterThanOrEqual(8.5);
    expect(studyCam.cameraPos[0]).toBeLessThanOrEqual(9.6);
    expect(studyCam.cameraPos[2]).toBeGreaterThan(4.0);
    expect(studyCam.targetPos[0]).toBeGreaterThan(studyCam.cameraPos[0]);
    expect(studyCam.targetPos[2]).toBeLessThan(studyCam.cameraPos[2]);
    const studyRender = CONCEPT_RENDERS.find((r) => r.id === 'render-study-bedroom')!;
    expect(studyRender.tag).toContain('主方案 B2');
    expect(studyRender.title).toContain('L 型双升降桌书房');
    expect(studyRender.title).toContain('折叠沙发床');
    expect(studyRender.caption).toContain('1.65–1.75m');
    expect(studyRender.caption).toContain('1.10–1.25m');
    expect(studyRender.caption).toContain('1.7m+');
    expect(studyRender.caption).not.toContain('投影');
    expect(studyRender.caption).not.toContain('冰吧');
    const diningRender = CONCEPT_RENDERS.find((r) => r.id === 'render-dining-kitchen')!;
    expect(diningRender.title).toContain('方案 A');
    expect(diningRender.caption).toContain('咖啡水吧');
    expect(diningRender.caption).toContain('93–95cm');
    expect(diningRender.caption).toContain('84–85cm');
    const masterRender = CONCEPT_RENDERS.find((r) => r.id === 'render-master-suite')!;
    expect(masterRender.tag).toContain('方案 B');
    expect(masterRender.title).toContain('方案 B');
    expect(masterRender.caption).toContain('彻底零衣柜');
    expect(masterRender.caption).toContain('1.60m');
    expect(masterRender.caption).toContain('轻量柔性隔断');
    expect(masterRender.caption).toContain('次净衣挂区');
    expect(masterRender.caption).toContain('高脚架空床');
    expect(masterRender.caption).toContain('全屋分流');
    expect(masterRender.caption).not.toContain('东墙南段');
    expect(CONCEPT_RENDERS_FOOTNOTE).toContain('AI 生成，非最终施工图');
    expect(CONCEPT_RENDERS_FOOTNOTE).toContain('现场激光复尺');
    expect(CONCEPT_RENDERS_FOOTNOTE).toContain('机位 01–06');
  });
});
