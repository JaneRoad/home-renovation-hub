import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { BANNED_PHRASES, findRedlines } from '../shared/redlines';
import { createSeedState, SEED_ASSETS } from '../server/seed';
import { buildBriefText, buildContextMarkdown } from '../server/markdown';
import { toBriefView } from '../server/views';
import { DESIGNER_CODE, FAMILY_CODE, login, makeHub, ROOT, walk, type TestCtx } from './helpers';

const REQUIRED_SAMPLES = ['设计假设', '已知事实', '尚未封口', '核心优势', 'V8'];

describe('文案红线', () => {
  it('红线规则本身能识别要求列出的禁用词', () => {
    for (const w of REQUIRED_SAMPLES) expect(findRedlines(`这里有${w}字样`), w).not.toHaveLength(0);
    // 不误伤正常内容
    expect(findRedlines('示例楼栋 1201，车位 B2-018，140㎡，2026-01-01')).toEqual([]);
  });

  it('种子数据不含禁用词', () => {
    const seed = JSON.stringify({ state: createSeedState(), assets: SEED_ASSETS });
    expect(findRedlines(seed)).toEqual([]);
  });

  it('导出 Markdown 和设计师纯文本需求书不含禁用词', () => {
    const state = createSeedState();
    const md = buildContextMarkdown(state, { publicBaseUrl: 'https://house.example.com', storageMode: 'local' });
    expect(findRedlines(md)).toEqual([]);
    const text = buildBriefText(toBriefView(state, () => true), 'https://house.example.com/share/abc');
    expect(findRedlines(text)).toEqual([]);
  });

  it('前后端源码、配置和文档不含禁用词', () => {
    const files = [
      ...walk(path.join(ROOT, 'src'), ['.ts', '.tsx', '.css']),
      ...walk(path.join(ROOT, 'server'), ['.ts']),
      ...walk(path.join(ROOT, 'shared'), ['.ts']).filter((f) => !f.endsWith('redlines.ts')),
      ...walk(path.join(ROOT, 'scripts'), ['.mjs', '.sh']),
      ...['index.html', 'README.md', '.env.example', 'Dockerfile', 'docker-compose.yml', 'Caddyfile.example'].map((f) => path.join(ROOT, f)).filter((f) => fs.existsSync(f)),
    ];
    expect(files.length).toBeGreaterThan(20);
    const hits = files.flatMap((f) => findRedlines(fs.readFileSync(f, 'utf8')).map((h) => `${path.relative(ROOT, f)}: ${h}`));
    expect(hits).toEqual([]);
  });

  it('构建后的前端产物不含禁用中文词（如果已构建）', () => {
    const dist = path.join(ROOT, 'dist', 'client');
    if (!fs.existsSync(dist)) return;
    const text = walk(dist, ['.js', '.html', '.css']).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
    const hits = BANNED_PHRASES.filter((w) => text.includes(w));
    expect(hits).toEqual([]);
  });
});

describe('接口实际返回的文案', () => {
  let ctx: TestCtx;
  beforeAll(async () => {
    ctx = await makeHub();
  });
  afterAll(async () => {
    await ctx.cleanup();
  });

  it('家人 state、设计师需求包、Agent 上下文都不含禁用词', async () => {
    const family = await login(ctx.app, FAMILY_CODE);
    const designer = await login(ctx.app, DESIGNER_CODE);
    const state = await (await ctx.app.request('/api/state', { headers: { cookie: family } })).text();
    const brief = await (await ctx.app.request('/api/brief', { headers: { cookie: designer } })).text();
    const md = await (await ctx.app.request('/api/agent/context', { headers: { authorization: `Bearer ${'agent-token-for-tests-0123456789'}` } })).text();
    const onDisk = fs.readFileSync(path.join(ctx.dataDir, '00-Agent同步上下文.md'), 'utf8');
    for (const [name, text] of Object.entries({ state, brief, md, onDisk })) expect(findRedlines(text), name).toEqual([]);
  });

  it('旧页面路径不存在专门的路由，只回到前端外壳', async () => {
    for (const p of ['/legacy', '/viewings', '/home-model']) {
      const res = await ctx.app.request(p);
      expect([200, 503]).toContain(res.status);
      const t = await res.text();
      expect(BANNED_PHRASES.filter((w) => t.includes(w))).toEqual([]);
    }
  });
});
