import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { BriefResponse, FileView } from '../shared/types';
import { createSeedState } from '../server/seed';
import { cookieFrom, DESIGNER_CODE, FAMILY_CODE, jsonReq, login, makeHub, type TestCtx } from './helpers';

let ctx: TestCtx;
let family: string;
let privateFile: FileView;
let publicFile: FileView;

const SECRET_PRICE = '成交价一百六十九万八';
const SECRET_MEMO = '私密备忘：先不告诉设计师我们的心理价位';
const SECRET_TODO = '私密待办：去银行办提前还款';
const SECRET_BUDGET_NOTE = '预算私密备注：暖通最多九万';
const SECRET_LINE = '私密分项：家电返利';

async function upload(category: string, name: string, visibility?: string) {
  const form = new FormData();
  form.append('category', category);
  if (visibility) form.append('visibility', visibility);
  form.append('files', new File([new Uint8Array(2048)], name, { type: 'application/pdf' }));
  const res = await ctx.app.request('/api/files', { method: 'POST', headers: { cookie: family }, body: form });
  return ((await res.json()) as { files: FileView[] }).files[0];
}

beforeEach(async () => {
  ctx = await makeHub();
  family = await login(ctx.app, FAMILY_CODE);
  const s = ctx.hub.store.get();
  await ctx.app.request(
    '/api/state',
    jsonReq(
      'PATCH',
      {
        housePrivate: { ...s.housePrivate, price: SECRET_PRICE },
        privateMemo: SECRET_MEMO,
        budget: { ...s.budget, privateNote: SECRET_BUDGET_NOTE, lines: [{ id: 'b-x', label: SECRET_LINE, amount: 3, note: '' }] },
      },
      family,
    ),
  );
  await ctx.app.request('/api/todos', jsonReq('POST', { title: SECRET_TODO, visibility: 'private' }, family));
  await ctx.app.request('/api/todos', jsonReq('POST', { title: '公开待办：确认空调内机位置', visibility: 'public' }, family));
  await ctx.app.request('/api/records', jsonReq('POST', { date: '2026-12-01', kind: '报价', title: '私密记录：A 公司报价 38 万', visibility: 'private' }, family));
  privateFile = await upload('01-合同与费用', '购房合同-私密.pdf');
  publicFile = await upload('06-设计方案与纪要', '平面方案第一稿.pdf');
});
afterEach(async () => {
  await ctx.cleanup();
});

function assertNoPrivate(text: string) {
  for (const secret of [SECRET_PRICE, SECRET_MEMO, SECRET_TODO, SECRET_BUDGET_NOTE, SECRET_LINE, '私密记录', '购房合同-私密', privateFile.id]) {
    expect(text, `泄露了：${secret}`).not.toContain(secret);
  }
  for (const key of ['housePrivate', 'privateMemo', 'privateNote', '"lines"', '"shares"', '"token"', '"key"', '"visibility"']) {
    expect(text, `出现了私密字段 ${key}`).not.toContain(key);
  }
}

async function designerChecks(cookie: string) {
  const brief = await ctx.app.request('/api/brief', { headers: { cookie } });
  expect(brief.status).toBe(200);
  const raw = await brief.text();
  assertNoPrivate(raw);
  const body = JSON.parse(raw) as BriefResponse;
  expect(body.brief.house.name).toBe('示例新家');
  expect(body.brief.budget?.target).toBe(createSeedState().budget.target);
  expect(body.brief.files.some((f) => f.id === publicFile.id)).toBe(true);
  expect(body.brief.todos.some((t) => t.title.includes('公开待办'))).toBe(true);
  expect(body.text).toContain('中央空调');
  assertNoPrivate(body.text);

  const files = await ctx.app.request('/api/files', { headers: { cookie } });
  const filesRaw = await files.text();
  expect(filesRaw).not.toContain(privateFile.id);
  expect(filesRaw).toContain(publicFile.id);

  expect((await ctx.app.request(`/api/files/${privateFile.id}/content`, { headers: { cookie } })).status).toBe(403);
  expect((await ctx.app.request(`/api/files/${privateFile.id}/content`, { headers: { cookie, range: 'bytes=0-10' } })).status).toBe(403);
  expect((await ctx.app.request(`/api/files/${publicFile.id}/content`, { headers: { cookie } })).status).toBe(200);
  const ranged = await ctx.app.request('/api/files/sample-floor-plan/content', { headers: { cookie, range: 'bytes=0-1023' } });
  expect(ranged.status).toBe(206);

  expect((await ctx.app.request('/api/state', { headers: { cookie } })).status).toBe(403);
  expect((await ctx.app.request('/api/shares', { headers: { cookie } })).status).toBe(403);
  expect((await ctx.app.request('/api/drive/status', { headers: { cookie } })).status).toBe(403);

  // 所有写接口一律 403
  const writes: [string, string, unknown?][] = [
    ['PATCH', '/api/state', { privateMemo: 'x' }],
    ['POST', '/api/todos', { title: 'x' }],
    ['PATCH', '/api/todos/t-drawings', { done: true }],
    ['DELETE', '/api/todos/t-drawings'],
    ['POST', '/api/records', { date: '2026-12-01', kind: '验房', title: 'x' }],
    ['DELETE', `/api/files/${publicFile.id}`],
    ['PATCH', `/api/files/${privateFile.id}`, { visibility: 'public' }],
    ['POST', '/api/shares', { note: 'x' }],
    ['POST', '/api/drive/sync', {}],
  ];
  for (const [method, url, b] of writes) {
    const res = await ctx.app.request(url, b === undefined ? { method, headers: { cookie } } : jsonReq(method, b, cookie));
    expect(res.status, `${method} ${url}`).toBe(403);
  }
  const form = new FormData();
  form.append('category', '04-灵感参考图');
  form.append('files', new File([new Uint8Array(10)], 'x.jpg', { type: 'image/jpeg' }));
  expect((await ctx.app.request('/api/files', { method: 'POST', headers: { cookie }, body: form })).status).toBe(403);
  // 什么都没被改
  expect(ctx.hub.store.get().files.find((f) => f.id === privateFile.id)!.visibility).toBe('private');
}

describe('设计师只读与隔离', () => {
  it('通过 /share/:token 进入：只读、零私密字段', async () => {
    const created = await ctx.app.request('/api/shares', jsonReq('POST', { note: '给张设计师' }, family));
    expect(created.status).toBe(201);
    const { share } = (await created.json()) as { share: { id: string; token: string; url: string } };
    expect(share.url).toBe(`https://house.example.com/share/${share.token}`);

    const enter = await ctx.app.request(`/share/${share.token}`);
    expect(enter.status).toBe(302);
    expect(enter.headers.get('location')).toBe('/brief');
    const cookie = cookieFrom(enter);
    expect(enter.headers.get('set-cookie')).toMatch(/HttpOnly/i);
    const session = await (await ctx.app.request('/api/session', { headers: { cookie } })).json();
    expect(session).toEqual({ role: 'designer', viaShare: true });
    await designerChecks(cookie);

    // 停用后立即失效
    await ctx.app.request(`/api/shares/${share.id}`, jsonReq('PATCH', { active: false }, family));
    expect((await ctx.app.request('/api/brief', { headers: { cookie } })).status).toBe(401);
    const again = await ctx.app.request(`/share/${share.token}`);
    expect(again.headers.get('location')).toBe('/?share=invalid');
  });

  it('通过设计师访客口令进入：同样隔离', async () => {
    const cookie = await login(ctx.app, DESIGNER_CODE);
    await designerChecks(cookie);
  });

  it('无效 token 跳回登录页', async () => {
    const res = await ctx.app.request('/share/not-a-real-token');
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).toBe('/?share=invalid');
    expect(res.headers.get('set-cookie')).toBeNull();
  });

  it('关掉“预算给设计师看”后，需求包里没有预算', async () => {
    const s = ctx.hub.store.get();
    await ctx.app.request('/api/state', jsonReq('PATCH', { budget: { ...s.budget, shareWithDesigner: false } }, family));
    const cookie = await login(ctx.app, DESIGNER_CODE);
    const body = (await (await ctx.app.request('/api/brief', { headers: { cookie } })).json()) as BriefResponse;
    expect(body.brief.budget).toBeNull();
    expect(body.text).not.toContain(createSeedState().budget.target);
  });

  it('分享链接管理：创建、停用、删除', async () => {
    const created = await ctx.app.request('/api/shares', jsonReq('POST', {}, family));
    const { share } = (await created.json()) as { share: { id: string } };
    const list = await (await ctx.app.request('/api/shares', { headers: { cookie: family } })).json();
    expect(list.shares).toHaveLength(1);
    const del = await ctx.app.request(`/api/shares/${share.id}`, { method: 'DELETE', headers: { cookie: family } });
    expect(del.status).toBe(200);
    const after = await (await ctx.app.request('/api/shares', { headers: { cookie: family } })).json();
    expect(after.shares).toHaveLength(0);
  });
});
