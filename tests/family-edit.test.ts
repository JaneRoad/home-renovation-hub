import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FamilyStateResponse, HubState, LogRecord, Todo } from '../shared/types';
import { CONTEXT_FILENAME, STATE_FILENAME } from '../shared/constants';
import { FAMILY_CODE, jsonReq, login, makeHub, type TestCtx } from './helpers';

let ctx: TestCtx;
let cookie: string;
beforeEach(async () => {
  ctx = await makeHub();
  cookie = await login(ctx.app, FAMILY_CODE);
});
afterEach(async () => {
  await ctx.cleanup();
});

const readState = () => JSON.parse(fs.readFileSync(path.join(ctx.dataDir, STATE_FILENAME), 'utf8')) as HubState;
const readContext = () => fs.readFileSync(path.join(ctx.dataDir, CONTEXT_FILENAME), 'utf8');

describe('家人在线编辑', () => {
  it('首次启动写入种子数据和上下文文件', async () => {
    const s = readState();
    expect(s.house.name).toBe('示例新家');
    expect(s.house.area).toBe('140㎡');
    expect(s.house.layout).toBe('四房两厅两卫');
    expect(s.people).toHaveLength(2);
    expect(s.systems.map((x) => x.label)).toEqual(['中央空调', '水地暖', '新风系统', '全屋净水 / 软水', '阳台封窗']);
    // 只登记通用示例 SVG，没有任何视频或照片
    expect(s.files.map((f) => f.id)).toEqual(['sample-floor-plan', 'sample-site-view']);
    expect(s.files.every((f) => f.mime === 'image/svg+xml' && f.size > 0)).toBe(true);
    expect(readContext()).toContain('# 示例新家（140㎡）装修协同上下文');
  });

  it('修改房屋档案、预算、系统和房间后持久化并刷新上下文', async () => {
    const state = (await (await ctx.app.request('/api/state', { headers: { cookie } })).json()) as FamilyStateResponse;
    const house = { ...state.state.house, handover: '毛坯交付，2027 年 3 月交房' };
    const budget = {
      ...state.state.budget,
      privateNote: '暖通报价超过 9 万就再比一家',
      lines: [...state.state.budget.lines.slice(0, 1).map((l) => ({ ...l, amount: 8.5 }))],
    };
    const systems = state.state.systems.map((s) => (s.label === '新风系统' ? { ...s, included: false } : s));
    const rooms = [...state.state.rooms, { id: 'r-new', name: '储藏间', where: '玄关旁', summary: '放行李箱和换季被子', points: ['做到顶的层板'] }];
    const res = await ctx.app.request(
      '/api/state',
      jsonReq('PATCH', { house, budget, systems, rooms, privateMemo: '心理价位先不跟设计师说', housePrivate: { ...state.state.housePrivate, price: '约 100 万' } }, cookie),
    );
    expect(res.status).toBe(200);

    const saved = readState();
    expect(saved.house.handover).toBe('毛坯交付，2027 年 3 月交房');
    expect(saved.budget.lines[0].amount).toBe(8.5);
    expect(saved.systems.find((s) => s.label === '新风系统')!.included).toBe(false);
    expect(saved.rooms.at(-1)!.name).toBe('储藏间');
    expect(saved.privateMemo).toBe('心理价位先不跟设计师说');

    const md = readContext();
    expect(md).toContain('毛坯交付，2027 年 3 月交房');
    expect(md).toContain('- [ ] **新风系统**');
    expect(md).toContain('### 储藏间');
    expect(md).toContain('心理价位先不跟设计师说');
    expect(md).toContain('| 中央空调 + 水地暖 + 新风 | 8.5 |');
    // 旧版购房费用字段仍能保存（兼容旧客户端），但不再出现在导出里
    expect(saved.housePrivate.price).toBe('约 100 万');
    expect(md).not.toContain('约 100 万');
    expect(md).not.toContain('购房与费用');

    // 重新启动后仍在
    const again = await makeHub({}, {}, ctx.dataDir);
    expect(again.hub.store.get().house.handover).toBe('毛坯交付，2027 年 3 月交房');
    await again.hub.idle();
  });

  it('非法数据返回 400 且不写盘', async () => {
    const before = fs.readFileSync(path.join(ctx.dataDir, STATE_FILENAME), 'utf8');
    const res = await ctx.app.request('/api/state', jsonReq('PATCH', { systems: [{ id: 'x', label: 'a', included: 'yes', note: '' }] }, cookie));
    expect(res.status).toBe(400);
    const unknown = await ctx.app.request('/api/state', jsonReq('PATCH', { files: [] }, cookie));
    expect(unknown.status).toBe(400);
    expect(fs.readFileSync(path.join(ctx.dataDir, STATE_FILENAME), 'utf8')).toBe(before);
  });

  it('待办增删改、勾选完成、切换可见范围', async () => {
    const created = await ctx.app.request('/api/todos', jsonReq('POST', { title: '约水电师傅看现场', visibility: 'public' }, cookie));
    expect(created.status).toBe(201);
    const { todo } = (await created.json()) as { todo: Todo };
    expect(todo.done).toBe(false);

    const done = await ctx.app.request(`/api/todos/${todo.id}`, jsonReq('PATCH', { done: true, visibility: 'private', note: '周六上午' }, cookie));
    expect(done.status).toBe(200);
    let saved = readState().todos.find((t) => t.id === todo.id)!;
    expect(saved).toMatchObject({ done: true, visibility: 'private', note: '周六上午' });
    expect(readContext()).toContain('- [x] 约水电师傅看现场（仅家人）：周六上午');

    const del = await ctx.app.request(`/api/todos/${todo.id}`, { method: 'DELETE', headers: { cookie } });
    expect(del.status).toBe(200);
    expect(readState().todos.find((t) => t.id === todo.id)).toBeUndefined();
    const missing = await ctx.app.request(`/api/todos/${todo.id}`, { method: 'DELETE', headers: { cookie } });
    expect(missing.status).toBe(404);
    saved = readState().todos[0];
    expect(saved).toBeDefined();
  });

  it('验房 / 沟通记录增删改', async () => {
    const created = await ctx.app.request(
      '/api/records',
      jsonReq('POST', { date: '2026-12-05', kind: '验房', title: '北边套房淋水', body: '窗框左下角渗水，物业答应重新打胶', visibility: 'public' }, cookie),
    );
    expect(created.status).toBe(201);
    const { record } = (await created.json()) as { record: LogRecord };
    const patched = await ctx.app.request(`/api/records/${record.id}`, jsonReq('PATCH', { kind: '沟通', visibility: 'private' }, cookie));
    expect(patched.status).toBe(200);
    expect(readState().records.find((r) => r.id === record.id)).toMatchObject({ kind: '沟通', visibility: 'private' });
    expect(readContext()).toContain('2026-12-05【沟通】北边套房淋水（仅家人）');
    const bad = await ctx.app.request('/api/records', jsonReq('POST', { date: '12/05', kind: '验房', title: 'x' }, cookie));
    expect(bad.status).toBe(400);
    const del = await ctx.app.request(`/api/records/${record.id}`, { method: 'DELETE', headers: { cookie } });
    expect(del.status).toBe(200);
  });

  it('并发保存按顺序落盘，不丢改动', async () => {
    const reqs = Array.from({ length: 8 }, (_, i) => ctx.app.request('/api/todos', jsonReq('POST', { title: `并发待办 ${i}` }, cookie)));
    const results = await Promise.all(reqs);
    expect(results.every((r) => r.status === 201)).toBe(true);
    const titles = readState().todos.map((t) => t.title);
    for (let i = 0; i < 8; i++) expect(titles).toContain(`并发待办 ${i}`);
  });

  it('跨站请求被拒绝', async () => {
    const res = await ctx.app.request('/api/todos', {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie, origin: 'https://evil.example', host: 'house.example.com' },
      body: JSON.stringify({ title: 'x' }),
    });
    expect(res.status).toBe(403);
  });
});
