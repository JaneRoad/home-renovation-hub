import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cookieFrom, DESIGNER_CODE, FAMILY_CODE, makeHub, type TestCtx } from './helpers';

let ctx: TestCtx;
beforeEach(async () => {
  ctx = await makeHub();
});
afterEach(async () => {
  await ctx.cleanup();
});

async function tryLogin(passcode: string) {
  return ctx.app.request('/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ passcode }),
  });
}

describe('分层口令登录', () => {
  it('家人口令拿到 family 会话，Cookie 是 HttpOnly + SameSite=Lax', async () => {
    const res = await tryLogin(FAMILY_CODE);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ role: 'family' });
    const setCookie = res.headers.get('set-cookie')!;
    expect(setCookie).toMatch(/hub_session=/);
    expect(setCookie).toMatch(/HttpOnly/i);
    expect(setCookie).toMatch(/SameSite=Lax/i);
    const session = await ctx.app.request('/api/session', { headers: { cookie: cookieFrom(res) } });
    expect(await session.json()).toEqual({ role: 'family', viaShare: false });
  });

  it('设计师访客口令只拿到 designer 会话', async () => {
    const res = await tryLogin(DESIGNER_CODE);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ role: 'designer' });
    const cookie = cookieFrom(res);
    const state = await ctx.app.request('/api/state', { headers: { cookie } });
    expect(state.status).toBe(403);
    const brief = await ctx.app.request('/api/brief', { headers: { cookie } });
    expect(brief.status).toBe(200);
  });

  it('错误口令返回 401，不设置 Cookie', async () => {
    const res = await tryLogin('not-the-code');
    expect(res.status).toBe(401);
    expect(res.headers.get('set-cookie')).toBeNull();
  });

  it('没配置设计师口令时，空口令或任意口令都不能当设计师', async () => {
    const other = await makeHub({ DESIGNER_PASSCODE: '' });
    try {
      const res = await other.app.request('/api/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ passcode: DESIGNER_CODE }),
      });
      expect(res.status).toBe(401);
    } finally {
      await other.cleanup();
    }
  });

  it('篡改过的 Cookie 视为未登录', async () => {
    const res = await tryLogin(DESIGNER_CODE);
    const [name, value] = cookieFrom(res).split('=');
    const [body, sig] = value.split('.');
    const forged = Buffer.from(JSON.stringify({ r: 'family', e: Date.now() + 1e9 })).toString('base64url');
    expect(body).not.toBe(forged);
    const r = await ctx.app.request('/api/session', { headers: { cookie: `${name}=${forged}.${sig}` } });
    expect(await r.json()).toEqual({ role: null, viaShare: false });
  });

  it('未登录访问数据接口返回 401', async () => {
    expect((await ctx.app.request('/api/state')).status).toBe(401);
    expect((await ctx.app.request('/api/brief')).status).toBe(401);
    expect((await ctx.app.request('/api/files/sample-floor-plan/content')).status).toBe(401);
    const w = await ctx.app.request('/api/todos', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"title":"x"}' });
    expect(w.status).toBe(401);
  });

  it('连续输错会被限流', async () => {
    for (let i = 0; i < 10; i++) await tryLogin('wrong');
    const res = await tryLogin(FAMILY_CODE);
    expect(res.status).toBe(429);
  });

  it('退出后会话清除', async () => {
    const res = await tryLogin(FAMILY_CODE);
    const out = await ctx.app.request('/api/auth/logout', { method: 'POST', headers: { cookie: cookieFrom(res) } });
    expect(out.headers.get('set-cookie')).toMatch(/hub_session=;/);
  });

  it('健康检查不需要登录', async () => {
    const res = await ctx.app.request('/api/health');
    expect(res.status).toBe(200);
    expect((await res.json()).ok).toBe(true);
  });
});
