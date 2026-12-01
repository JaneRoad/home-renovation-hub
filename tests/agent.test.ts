import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AGENT_TOKEN, FAMILY_CODE, jsonReq, login, makeHub, type TestCtx } from './helpers';

let ctx: TestCtx;
const auth = { authorization: `Bearer ${AGENT_TOKEN}` };

beforeEach(async () => {
  ctx = await makeHub();
});
afterEach(async () => {
  await ctx.cleanup();
});

describe('Agent 只读接口', () => {
  it('没有或错误的 Token 返回 401，家人 Cookie 也不行', async () => {
    expect((await ctx.app.request('/api/agent/context')).status).toBe(401);
    expect((await ctx.app.request('/api/agent/context', { headers: { authorization: 'Bearer nope' } })).status).toBe(401);
    const cookie = await login(ctx.app, FAMILY_CODE);
    expect((await ctx.app.request('/api/agent/context', { headers: { cookie } })).status).toBe(401);
    expect((await ctx.app.request('/api/agent/files/sample-floor-plan')).status).toBe(401);
  });

  it('没配置 AGENT_API_TOKEN 时接口关闭', async () => {
    const other = await makeHub({ AGENT_API_TOKEN: '' });
    try {
      expect((await other.app.request('/api/agent/context', { headers: { authorization: 'Bearer ' } })).status).toBe(503);
    } finally {
      await other.cleanup();
    }
  });

  it('Markdown 上下文包含最新改动和完整文件清单', async () => {
    const cookie = await login(ctx.app, FAMILY_CODE);
    await ctx.app.request('/api/todos', jsonReq('POST', { title: '跟物业约收房时间', visibility: 'private' }, cookie));
    const res = await ctx.app.request('/api/agent/context?format=markdown', { headers: auth });
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/markdown');
    const md = await res.text();
    expect(md).toContain('# 示例新家（140㎡）装修协同上下文');
    expect(md).toContain('跟物业约收房时间（仅家人）');
    expect(md).toContain('## 文件清单');
    expect(md).toContain('### 01-合同与费用');
    expect(md).toContain('https://house.example.com/api/agent/files/sample-floor-plan');
    // 只围绕装修参数：没有购房费用、空的位置信息和宠物板块
    expect(md).toContain('- 面积：140㎡');
    expect(md).toContain('- 交付现状：毛坯交付');
    for (const gone of ['购房与费用', '成交价', '物业费', '小区：', '楼栋房号：', '车位：', '宠物友好']) expect(md).not.toContain(gone);
  });

  it('JSON 上下文带完整 state 和下载地址，不含分享 token', async () => {
    const cookie = await login(ctx.app, FAMILY_CODE);
    const share = await (await ctx.app.request('/api/shares', jsonReq('POST', { note: '给设计师' }, cookie))).json();
    const res = await ctx.app.request('/api/agent/context?format=json', { headers: auth });
    expect(res.status).toBe(200);
    const raw = await res.text();
    expect(raw).not.toContain(share.share.token);
    const body = JSON.parse(raw);
    expect(body.state.house.name).toBe('示例新家');
    expect(body.state.shares).toHaveLength(1);
    expect(body.files.length).toBeGreaterThanOrEqual(2);
    const plan = body.files.find((f: { id: string }) => f.id === 'sample-floor-plan');
    expect(plan.downloadUrl).toBe('https://house.example.com/api/agent/files/sample-floor-plan');
  });

  it('按 id 拉取文件，私密文件也能拿到，并支持 Range', async () => {
    const cookie = await login(ctx.app, FAMILY_CODE);
    const form = new FormData();
    form.append('category', '01-合同与费用');
    form.append('files', new File([new TextEncoder().encode('合同正文')], '合同.txt', { type: 'text/plain' }));
    const up = await (await ctx.app.request('/api/files', { method: 'POST', headers: { cookie }, body: form })).json();
    const id = up.files[0].id;
    const res = await ctx.app.request(`/api/agent/files/${id}`, { headers: auth });
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('合同正文');
    const img = await ctx.app.request('/api/agent/files/sample-floor-plan', { headers: { ...auth, range: 'bytes=0-1023' } });
    expect(img.status).toBe(206);
    expect((await ctx.app.request('/api/agent/files/nope', { headers: auth })).status).toBe(404);
  });
});
