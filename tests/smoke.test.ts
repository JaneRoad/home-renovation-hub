import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ROOT } from './helpers';

const built = fs.existsSync(path.join(ROOT, 'dist', 'server', 'index.mjs')) && fs.existsSync(path.join(ROOT, 'dist', 'client', 'index.html'));
const port = 3400 + Math.floor(Math.random() * 400);
const base = `http://127.0.0.1:${port}`;
let proc: ChildProcess;
let dataDir: string;
let log = '';

describe.skipIf(!built)('生产构建实际启动', () => {
  beforeAll(async () => {
    dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hub-smoke-'));
    proc = spawn(process.execPath, ['dist/server/index.mjs'], {
      cwd: ROOT,
      env: { ...process.env, NODE_ENV: 'production', PORT: String(port), DATA_DIR: dataDir, AGENT_API_TOKEN: 'smoke-token', DESIGNER_PASSCODE: 'smoke-designer' },
    });
    proc.stdout?.on('data', (d) => (log += d));
    proc.stderr?.on('data', (d) => (log += d));
    for (let i = 0; i < 60; i++) {
      try {
        if ((await fetch(`${base}/api/health`)).ok) return;
      } catch {
        /* 还没起来 */
      }
      await new Promise((r) => setTimeout(r, 100));
    }
    throw new Error(`服务没有启动：${log}`);
  });
  afterAll(() => {
    proc?.kill('SIGTERM');
    fs.rmSync(dataDir, { recursive: true, force: true });
  });

  it('首页、SPA 路由和静态资源', async () => {
    for (const p of ['/', '/progress', '/files', '/brief', '/settings']) {
      const r = await fetch(base + p);
      expect(r.status, p).toBe(200);
      expect(r.headers.get('content-type')).toContain('text/html');
      expect(r.headers.get('x-robots-tag')).toContain('noindex');
      expect(await r.text()).toContain('<div id="root"></div>');
    }
    const html = await (await fetch(base + '/')).text();
    const asset = html.match(/\/assets\/[^"]+\.js/)![0];
    const js = await fetch(base + asset);
    expect(js.status).toBe(200);
    expect(js.headers.get('cache-control')).toContain('immutable');
    expect((await fetch(base + '/favicon.svg')).status).toBe(200);
    // 不再有任何写死的个人图片路径
    expect((await fetch(base + '/plans/')).headers.get('content-type')).toContain('text/html');
    expect((await fetch(base + '/nope.png')).status).toBe(404);
  });

  it('登录、读取示例数据、上传视频后 Range、Agent 导出', async () => {
    const login = await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ passcode: 'demo-family-pass' }) });
    expect(login.status).toBe(200);
    const cookie = login.headers.get('set-cookie')!.split(';')[0];
    const state = await (await fetch(`${base}/api/state`, { headers: { cookie } })).json();
    expect(state.state.house.name).toBe('示例新家');
    const plan = state.state.files.find((f: { id: string }) => f.id === 'sample-floor-plan');
    expect(plan.available).toBe(true);
    const svg = await fetch(base + plan.url, { headers: { cookie } });
    expect(svg.status).toBe(200);
    expect(svg.headers.get('content-type')).toContain('image/svg+xml');

    const form = new FormData();
    form.append('category', '03-现场与验房实拍');
    form.append('files', new File([new Uint8Array(64 * 1024).fill(7)], 'walkthrough.mp4', { type: 'video/mp4' }));
    const up = await fetch(`${base}/api/files`, { method: 'POST', headers: { cookie, origin: base }, body: form });
    expect(up.status).toBe(201);
    const video = (await up.json()).files[0];
    expect(video.available).toBe(true);
    expect(video.size).toBe(64 * 1024);
    const r = await fetch(base + video.url, { headers: { cookie, range: 'bytes=0-1023' } });
    expect(r.status).toBe(206);
    expect(r.headers.get('content-range')).toBe(`bytes 0-1023/${64 * 1024}`);
    expect((await r.arrayBuffer()).byteLength).toBe(1024);

    const md = await fetch(`${base}/api/agent/context?format=markdown`, { headers: { authorization: 'Bearer smoke-token' } });
    expect(md.status).toBe(200);
    expect(await md.text()).toContain('示例新家');
    expect(fs.existsSync(path.join(dataDir, 'hub-state.json'))).toBe(true);
    expect(fs.existsSync(path.join(dataDir, '00-Agent同步上下文.md'))).toBe(true);
  });
});
