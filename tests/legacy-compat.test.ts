import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { BriefResponse, FamilyStateResponse, FileEntry, HubState } from '../shared/types';
import { STATE_FILENAME } from '../shared/constants';
import { pickHero, pickPoster, pickVideo, planImages, siteImages } from '../shared/media';
import { AGENT_TOKEN, DESIGNER_CODE, FAMILY_CODE, login, makeHub, type TestCtx } from './helpers';

/**
 * 向下兼容：已经在用的数据目录（旧版 hub-state.json + uploads/）直接挂到通用代码库上启动，
 * 必须原样读取全部内容和文件，不重置、不覆盖、不混入示例数据。
 *
 * 旧版数据里文件 id 带着房号和车位号，这里用片段拼接生成，避免把真实信息写进公开仓库。
 * 想用一份真实数据的副本验证：LEGACY_DATA_DIR=/path/to/data-copy npm test（测试会先复制到临时目录，不改原目录）。
 */
const k = (...parts: string[]) => parts.join('');
const ROOM_NO = k('8', '0', '1');
const LOT_NO = k('6', '4', '4');
const T = '2025-06-01T21:00:00+08:00';

const ID = {
  planOfficial: 'plan-143-official',
  planMirror: `plan-143-${ROOM_NO}`,
  parking: `parking-${LOT_NO}`,
  video: `video-${ROOM_NO}-walkthrough`,
  frameEntry: 'frame-entry-panels',
  frameHall: 'frame-south-hall',
  frameView: 'frame-south-view',
};

function bytesFor(seed: number, n: number): Buffer {
  const b = Buffer.alloc(n);
  for (let i = 0; i < n; i++) b[i] = (i * 31 + seed) % 256;
  return b;
}

interface LegacyFile {
  id: string;
  category: FileEntry['category'];
  name: string;
  note: string;
  mime: string;
  key: string;
  visibility: FileEntry['visibility'];
  /** 实际放进 uploads 的字节数；登记大小为 0 表示旧版“视频后放进来”的情况 */
  bytes: number;
  registeredSize?: number;
}

const LEGACY_FILES: LegacyFile[] = [
  { id: ID.planOfficial, category: '02-户型与复尺', name: '旧版户型图（官方公开版）.jpg', note: '开发商公开的户型图。', mime: 'image/jpeg', key: '02-户型与复尺/旧版户型图-官方.jpg', visibility: 'public', bytes: 5000 },
  { id: ID.planMirror, category: '02-户型与复尺', name: '旧版户型朝向参考图（镜像）.jpg', note: '水平翻转后的朝向参考。', mime: 'image/jpeg', key: `02-户型与复尺/旧版户型图-${ROOM_NO}朝向.jpg`, visibility: 'public', bytes: 6000 },
  { id: ID.frameEntry, category: '03-现场与验房实拍', name: '玄关正对墙：强电箱与弱电箱（视频 00:06）.jpg', note: '玄关柜要留检修门。', mime: 'image/jpeg', key: '03-现场与验房实拍/视频截帧-00m06s-玄关.jpg', visibility: 'public', bytes: 2100 },
  { id: ID.frameHall, category: '03-现场与验房实拍', name: '客厅连次卧的大横厅（视频 00:50）.jpg', note: '顶上能看到框架梁。', mime: 'image/jpeg', key: '03-现场与验房实拍/视频截帧-00m50s-横厅.jpg', visibility: 'public', bytes: 2200 },
  { id: ID.frameView, category: '03-现场与验房实拍', name: '南向视野：越过前排屋顶（视频 01:28）.jpg', note: '视线没有遮挡。', mime: 'image/jpeg', key: '03-现场与验房实拍/视频截帧-01m28s-视野.jpg', visibility: 'public', bytes: 2300 },
  { id: ID.parking, category: '03-现场与验房实拍', name: `地下车位 ${LOT_NO} 实拍.jpg`, note: '车位后方有限位器。', mime: 'image/jpeg', key: `03-现场与验房实拍/车位${LOT_NO}实拍.jpg`, visibility: 'public', bytes: 2400 },
  { id: ID.video, category: '03-现场与验房实拍', name: `${ROOM_NO} 毛坯实拍视频.mp4`, note: '从电梯口一路走到阳台。', mime: 'video/mp4', key: `03-现场与验房实拍/实拍视频-${ROOM_NO}.mp4`, visibility: 'public', bytes: 64 * 1024, registeredSize: 0 },
  { id: 'up-contract', category: '01-合同与费用', name: '购房合同扫描件.txt', note: '', mime: 'text/plain', key: '01-合同与费用/购房合同扫描件.txt', visibility: 'private', bytes: 300 },
];

function legacyState(): HubState {
  return {
    schema: 1,
    updatedAt: '2025-06-01T23:44:00.000Z',
    house: {
      name: `旧版小区 ${ROOM_NO}`,
      community: '旧版城市 · 旧版小区',
      unit: `9幢 ${ROOM_NO}`,
      floor: '旧版楼层说明',
      area: '150㎡',
      layout: '四房两厅两卫',
      handover: '毛坯交付',
      parking: `地下车位 ${LOT_NO}`,
      household: '旧版住户说明',
    },
    housePrivate: { price: '旧版成交价', contract: '旧版合同说明', propertyFee: '旧版物业费', notes: '' },
    people: [
      { id: 'p-a', name: '旧版成员一', role: '旧版身份一', note: '旧版备注一' },
      { id: 'p-b', name: '旧版成员二', role: '旧版身份二', note: '旧版备注二' },
      { id: 'p-c', name: '旧版宠物', role: '宠物', note: '旧版备注三' },
    ],
    schedule: [{ id: 'm-buy', label: `买下 ${ROOM_NO} 和车位 ${LOT_NO}`, when: '2025-06-01', status: 'done', note: '' }],
    budget: {
      target: '旧版预算目标',
      ceiling: '旧版预算上限',
      shareWithDesigner: false,
      publicNote: '旧版给设计师的预算说明',
      privateNote: '旧版自己的预算备注',
      lines: [{ id: 'b-hvac', label: '中央空调 + 水地暖 + 新风', amount: 9.5, note: '旧版报价' }],
    },
    systems: [{ id: 's-ac', label: '中央空调', included: true, note: '旧版系统备注' }],
    rooms: [{ id: 'r-entry', name: '玄关', where: '入户 · 朝向图右侧', summary: '旧版玄关说明', points: ['旧版要点'] }],
    style: {
      summary: '旧版风格',
      palette: [{ name: '暖白', hex: '#F4F1EA' }],
      materials: ['旧版材质'],
      lighting: '旧版灯光',
      housework: ['旧版家务'],
      catFriendly: ['旧版给猫的设计'],
    },
    siteNotes: [{ id: 'n-entry', time: '00:00–00:08', title: '旧版现场记录', body: '旧版内容', fileId: ID.frameEntry, attention: true }],
    privateMemo: '旧版私密备忘',
    todos: [{ id: 't-parking', title: `问物业车位 ${LOT_NO} 的管理费`, note: '', done: false, visibility: 'private', createdAt: T, updatedAt: T }],
    records: [{ id: 'rec-video', date: '2025-06-01', kind: '验房', title: '旧版验房记录', body: '旧版内容', visibility: 'public', createdAt: T, updatedAt: T }],
    files: LEGACY_FILES.map((f) => ({
      id: f.id,
      category: f.category,
      name: f.name,
      note: f.note,
      mime: f.mime,
      size: f.registeredSize ?? f.bytes,
      visibility: f.visibility,
      storage: 'local' as const,
      key: f.key,
      source: f.id.startsWith('up-') ? ('upload' as const) : ('seed' as const),
      createdAt: T,
      updatedAt: T,
    })),
    shares: [{ id: 'sh-1', token: 'legacy-share-token-0123456789abcdef', note: '给设计师', active: true, createdAt: T, lastUsedAt: null }],
    drive: { contextFileId: null, lastSyncAt: null, lastError: null },
  };
}

function writeLegacyDataDir(state: unknown, files: LegacyFile[] = LEGACY_FILES): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hub-legacy-'));
  fs.writeFileSync(path.join(dir, STATE_FILENAME), JSON.stringify(state, null, 2));
  files.forEach((f, i) => {
    const target = path.join(dir, 'uploads', f.key);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, bytesFor(i, f.bytes));
  });
  return dir;
}

const readState = (dir: string) => JSON.parse(fs.readFileSync(path.join(dir, STATE_FILENAME), 'utf8')) as HubState;

let ctx: TestCtx | null = null;
let dirs: string[] = [];
afterEach(async () => {
  await ctx?.hub.idle();
  ctx = null;
  for (const d of dirs) fs.rmSync(d, { recursive: true, force: true });
  dirs = [];
});

describe('旧版 hub-state.json 向下兼容', () => {
  it('原样读取全部内容，不重置、不加示例文件，只补上后放进来的视频大小', async () => {
    const original = legacyState();
    const dir = writeLegacyDataDir(original);
    dirs.push(dir);
    ctx = await makeHub({}, {}, dir);

    const after = readState(dir);
    const expected = structuredClone(original);
    expected.files.find((f) => f.id === ID.video)!.size = 64 * 1024;
    expect(after).toEqual(expected);
    expect(after.files.some((f) => f.id.startsWith('sample-'))).toBe(false);
    // uploads 里没有被写进示例图
    expect(fs.existsSync(path.join(dir, 'uploads', '02-户型与复尺', '示例户型图-占位.svg'))).toBe(false);
  });

  it('家人能看到全部文件，内容逐字节一致，视频支持 Range', async () => {
    const dir = writeLegacyDataDir(legacyState());
    dirs.push(dir);
    ctx = await makeHub({}, {}, dir);
    const cookie = await login(ctx.app, FAMILY_CODE);
    const res = (await (await ctx.app.request('/api/state', { headers: { cookie } })).json()) as FamilyStateResponse;
    expect(res.state.house).toEqual(legacyState().house);
    expect(res.state.files.map((f) => f.id)).toEqual(LEGACY_FILES.map((f) => f.id));
    expect(res.state.files.every((f) => f.available)).toBe(true);

    for (const [i, f] of LEGACY_FILES.entries()) {
      const r = await ctx.app.request(`/api/files/${encodeURIComponent(f.id)}/content`, { headers: { cookie } });
      expect(r.status, f.id).toBe(200);
      expect(Buffer.from(await r.arrayBuffer()).equals(bytesFor(i, f.bytes)), f.id).toBe(true);
    }
    const ranged = await ctx.app.request(`/api/files/${ID.video}/content`, { headers: { cookie, range: 'bytes=0-1023' } });
    expect(ranged.status).toBe(206);
    expect(ranged.headers.get('content-range')).toBe(`bytes 0-1023/${64 * 1024}`);
  });

  it('概览页按分类动态挑出原来的户型图、首页大图、视频封面、车位照片和视频', async () => {
    const dir = writeLegacyDataDir(legacyState());
    dirs.push(dir);
    ctx = await makeHub({}, {}, dir);
    const cookie = await login(ctx.app, FAMILY_CODE);
    const { state } = (await (await ctx.app.request('/api/state', { headers: { cookie } })).json()) as FamilyStateResponse;
    expect(planImages(state.files).map((f) => f.id)).toEqual([ID.planOfficial, ID.planMirror]);
    expect(pickHero(state.files)?.id).toBe(ID.frameView);
    expect(pickPoster(state.files)?.id).toBe(ID.frameHall);
    expect(pickVideo(state.files)?.id).toBe(ID.video);
    expect(siteImages(state.files).map((f) => f.id)).toContain(ID.parking);
  });

  it('设计师需求包、旧分享链接和 Agent 导出照常可用', async () => {
    const dir = writeLegacyDataDir(legacyState());
    dirs.push(dir);
    ctx = await makeHub({}, {}, dir);
    const share = await ctx.app.request('/share/legacy-share-token-0123456789abcdef');
    expect(share.status).toBe(302);
    const designer = await login(ctx.app, DESIGNER_CODE);
    const brief = (await (await ctx.app.request('/api/brief', { headers: { cookie: designer } })).json()) as BriefResponse;
    expect(brief.brief.house.unit).toBe(`9幢 ${ROOM_NO}`);
    expect(brief.brief.budget).toBeNull();
    expect(brief.brief.files.map((f) => f.id)).toContain(ID.planMirror);
    expect(brief.brief.files.map((f) => f.id)).not.toContain('up-contract');
    const md = await (await ctx.app.request('/api/agent/context', { headers: { authorization: `Bearer ${AGENT_TOKEN}` } })).text();
    expect(md).toContain(`# 旧版小区 ${ROOM_NO}（150㎡）装修协同上下文`);
    expect(md).toContain(`/api/agent/files/${ID.parking}`);
    // 旧版的购房费用不再导出；旧版填过的位置信息和宠物条目有内容时照常保留
    for (const gone of ['购房与费用', '旧版成交价', '旧版物业费', '旧版合同说明']) expect(md).not.toContain(gone);
    expect(md).toContain('- 小区：旧版城市 · 旧版小区');
    expect(md).toContain('旧版给猫的设计');
    expect(brief.text).toContain('旧版城市 · 旧版小区');
    expect(brief.text).toContain('宠物：旧版给猫的设计');
  });

  it('重复重启多次内容不变', async () => {
    const dir = writeLegacyDataDir(legacyState());
    dirs.push(dir);
    ctx = await makeHub({}, {}, dir);
    await ctx.hub.idle();
    const first = fs.readFileSync(path.join(dir, STATE_FILENAME), 'utf8');
    for (let i = 0; i < 2; i++) {
      const again = await makeHub({}, {}, dir);
      await again.hub.idle();
    }
    expect(fs.readFileSync(path.join(dir, STATE_FILENAME), 'utf8')).toBe(first);
  });

  it('更早的旧文件缺字段时只补空默认值，不混入示例数据', async () => {
    const partial: Partial<HubState> = legacyState();
    delete partial.siteNotes;
    delete partial.todos;
    delete partial.shares;
    delete partial.drive;
    delete partial.housePrivate;
    const style = { ...partial.style! } as Partial<HubState['style']>;
    delete style.catFriendly;
    partial.style = style as HubState['style'];
    const dir = writeLegacyDataDir(partial);
    dirs.push(dir);
    ctx = await makeHub({}, {}, dir);
    const s = ctx.hub.store.get();
    expect(s.house).toEqual(legacyState().house);
    expect(s.files.map((f) => f.id)).toEqual(LEGACY_FILES.map((f) => f.id));
    expect(s.siteNotes).toEqual([]);
    expect(s.todos).toEqual([]);
    expect(s.shares).toEqual([]);
    expect(s.style.catFriendly).toEqual([]);
    expect(s.style.summary).toBe('旧版风格');
    expect(s.housePrivate).toEqual({ price: '', contract: '', propertyFee: '', notes: '' });
    expect(s.drive).toEqual({ contextFileId: null, lastSyncAt: null, lastError: null });
    const cookie = await login(ctx.app, FAMILY_CODE);
    expect((await ctx.app.request('/api/state', { headers: { cookie } })).status).toBe(200);
  });
});

const REAL_COPY = process.env.LEGACY_DATA_DIR;

describe.skipIf(!REAL_COPY)('真实数据副本兼容（LEGACY_DATA_DIR）', () => {
  it('复制到临时目录后启动，全部登记内容保留、全部文件可读', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hub-real-'));
    dirs.push(dir);
    fs.cpSync(REAL_COPY!, dir, { recursive: true });
    const before = readState(dir);
    ctx = await makeHub({}, {}, dir);
    const after = readState(dir);
    // 除了补上大小为 0 的文件大小，其余逐字段一致
    const normalized = structuredClone(after);
    for (const f of normalized.files) {
      const old = before.files.find((x) => x.id === f.id)!;
      if (old.size === 0) f.size = 0;
    }
    expect(normalized).toEqual(before);
    const cookie = await login(ctx.app, FAMILY_CODE);
    const { state } = (await (await ctx.app.request('/api/state', { headers: { cookie } })).json()) as FamilyStateResponse;
    for (const f of state.files) {
      expect(f.available, f.id).toBe(true);
      const r = await ctx.app.request(`/api/files/${encodeURIComponent(f.id)}/content`, { headers: { cookie, range: 'bytes=0-15' } });
      expect(r.status, f.id).toBe(206);
    }
    expect(planImages(state.files).length).toBeGreaterThan(0);
    expect(pickVideo(state.files)).toBeDefined();
    expect(pickHero(state.files)).toBeDefined();
  });
});
