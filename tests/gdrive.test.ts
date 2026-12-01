import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FileEntry, FileView } from '../shared/types';
import { GoogleDriveStorage, type FetchLike } from '../server/storage/gdrive';
import { FAMILY_CODE, jsonReq, login, makeHub } from './helpers';

interface DriveFile {
  id: string;
  name: string;
  parents: string[];
  mimeType: string;
  content: Buffer;
}

/** 内存版 Google Drive，只实现站点用到的接口 */
class FakeDrive {
  files = new Map<string, DriveFile>();
  calls: { method: string; url: string }[] = [];
  tokenCalls = 0;
  failNextWith401 = false;
  private seq = 0;

  constructor(readonly root = 'root-folder-id') {}

  byName(name: string) {
    return [...this.files.values()].find((f) => f.name === name);
  }

  fetch: FetchLike = async (input, init = {}) => {
    const url = new URL(input);
    const method = (init.method ?? 'GET').toUpperCase();
    this.calls.push({ method, url: input });
    const body = init.body ? Buffer.from(await new Response(init.body as BodyInit).arrayBuffer()) : Buffer.alloc(0);
    const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });

    if (url.host === 'oauth2.googleapis.com') {
      this.tokenCalls += 1;
      const params = new URLSearchParams(body.toString());
      if (params.get('grant_type') !== 'refresh_token' || params.get('refresh_token') !== 'refresh-123') return json({ error: 'invalid_grant' }, 400);
      return json({ access_token: `access-${this.tokenCalls}`, expires_in: 3600 });
    }

    const auth = new Headers(init.headers).get('authorization');
    if (!auth?.startsWith('Bearer access-')) return json({ error: 'unauthorized' }, 401);
    if (this.failNextWith401) {
      this.failNextWith401 = false;
      return json({ error: 'expired' }, 401);
    }

    const m = url.pathname.match(/^\/(upload\/)?drive\/v3\/files(?:\/([^/]+))?$/);
    if (!m) return json({ error: 'not found' }, 404);
    const isUpload = !!m[1];
    const id = m[2] ? decodeURIComponent(m[2]) : null;

    if (!isUpload && !id && method === 'GET') {
      const q = url.searchParams.get('q') ?? '';
      const name = q.match(/name='((?:[^'\\]|\\.)*)'/)?.[1]?.replace(/\\'/g, "'");
      const parent = q.match(/'([^']+)' in parents/)?.[1];
      const folderOnly = q.includes("mimeType='application/vnd.google-apps.folder'");
      const found = [...this.files.values()].filter(
        (f) => (!name || f.name === name) && (!parent || f.parents.includes(parent)) && (!folderOnly || f.mimeType === 'application/vnd.google-apps.folder'),
      );
      return json({ files: found.map((f) => ({ id: f.id, name: f.name })) });
    }
    if (!isUpload && !id && method === 'POST') {
      const meta = JSON.parse(body.toString());
      const f: DriveFile = { id: `folder-${++this.seq}`, name: meta.name, parents: meta.parents, mimeType: meta.mimeType, content: Buffer.alloc(0) };
      this.files.set(f.id, f);
      return json({ id: f.id });
    }
    if (isUpload && !id && method === 'POST') {
      expect(url.searchParams.get('uploadType')).toBe('multipart');
      const ct = new Headers(init.headers).get('content-type') ?? '';
      const boundary = ct.match(/boundary=(.+)$/)?.[1];
      if (!boundary) return json({ error: 'no boundary' }, 400);
      const text = body.toString('latin1');
      const parts = text.split(`--${boundary}`).slice(1, -1);
      const metaPart = parts[0].split('\r\n\r\n')[1].replace(/\r\n$/, '');
      const meta = JSON.parse(Buffer.from(metaPart, 'latin1').toString('utf8'));
      const dataPart = parts[1];
      const headerEnd = dataPart.indexOf('\r\n\r\n');
      const mime = dataPart.slice(0, headerEnd).match(/content-type: (.+)/i)?.[1] ?? '';
      const content = Buffer.from(dataPart.slice(headerEnd + 4, -2), 'latin1');
      const f: DriveFile = { id: `file-${++this.seq}`, name: meta.name, parents: meta.parents ?? [], mimeType: mime, content };
      this.files.set(f.id, f);
      return json({ id: f.id, size: String(content.length) });
    }
    if (isUpload && id && method === 'PATCH') {
      const f = this.files.get(id);
      if (!f) return json({ error: 'gone' }, 404);
      f.content = body;
      return json({ id });
    }
    if (!isUpload && id) {
      const f = this.files.get(id);
      if (!f) return json({ error: 'gone' }, 404);
      if (method === 'GET' && url.searchParams.get('alt') === 'media') return new Response(new Uint8Array(f.content), { status: 200 });
      if (method === 'DELETE') {
        this.files.delete(id);
        return new Response(null, { status: 204 });
      }
      if (method === 'PATCH') {
        Object.assign(f, JSON.parse(body.toString()));
        return json({ id });
      }
    }
    return json({ error: 'unsupported' }, 400);
  };
}

const driveCfg = { rootFolderId: 'root-folder-id', clientId: 'cid', clientSecret: 'secret', refreshToken: 'refresh-123' };

let tmp: string;
let fake: FakeDrive;
beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hub-drive-'));
  fake = new FakeDrive();
});
afterEach(() => {
  fs.rmSync(tmp, { recursive: true, force: true });
});

function tempFile(content: Buffer | string): string {
  const p = path.join(tmp, `in-${Math.random().toString(16).slice(2)}`);
  fs.writeFileSync(p, content);
  return p;
}

describe('GoogleDriveStorage（mock）', () => {
  it('用 refresh token 换 access token 并缓存，401 时自动刷新重试', async () => {
    const drive = new GoogleDriveStorage(driveCfg, tmp, fake.fetch);
    expect(await drive.getAccessToken()).toBe('access-1');
    expect(await drive.getAccessToken()).toBe('access-1');
    expect(fake.tokenCalls).toBe(1);
    fake.failNextWith401 = true;
    await drive.ensureFolder('02-户型与复尺');
    expect(fake.tokenCalls).toBe(2);
  });

  it('refresh token 无效时给出清楚的错误', async () => {
    const drive = new GoogleDriveStorage({ ...driveCfg, refreshToken: 'bad' }, tmp, fake.fetch);
    await expect(drive.getAccessToken()).rejects.toThrow(/刷新 Google 访问令牌失败/);
  });

  it('按分类建子目录，只建一次，已存在则复用', async () => {
    const drive = new GoogleDriveStorage(driveCfg, tmp, fake.fetch);
    const a = await drive.ensureFolder('03-现场与验房实拍');
    const b = await drive.ensureFolder('03-现场与验房实拍');
    expect(a).toBe(b);
    const folders = [...fake.files.values()].filter((f) => f.mimeType === 'application/vnd.google-apps.folder');
    expect(folders).toHaveLength(1);
    expect(folders[0]).toMatchObject({ name: '03-现场与验房实拍', parents: ['root-folder-id'] });
    const again = new GoogleDriveStorage(driveCfg, tmp, fake.fetch);
    expect(await again.ensureFolder('03-现场与验房实拍')).toBe(a);
    expect([...fake.files.values()].filter((f) => f.mimeType === 'application/vnd.google-apps.folder')).toHaveLength(1);
  });

  it('multipart 上传：元数据和文件内容都正确，并留本地缓存', async () => {
    const drive = new GoogleDriveStorage(driveCfg, tmp, fake.fetch);
    const content = Buffer.from(Array.from({ length: 70_000 }, (_, i) => i % 256));
    const saved = await drive.save({ tempPath: tempFile(content), fileId: 'f-1', category: '04-灵感参考图', name: '胡桃木 餐边柜.jpg', mime: 'image/jpeg' });
    expect(saved.storage).toBe('gdrive');
    const remote = fake.files.get(saved.key)!;
    expect(remote.name).toBe('胡桃木 餐边柜.jpg');
    expect(remote.mimeType).toBe('image/jpeg');
    expect(fake.files.get(remote.parents[0])!.name).toBe('04-灵感参考图');
    expect(remote.content.equals(content)).toBe(true);
    expect(fs.readFileSync(drive.cachePath(saved.key)).equals(content)).toBe(true);
  });

  it('缓存不在时从网盘代理下载，删除时网盘和缓存一起清掉', async () => {
    const drive = new GoogleDriveStorage(driveCfg, tmp, fake.fetch);
    const saved = await drive.save({ tempPath: tempFile('平面图 PDF'), fileId: 'f-2', category: '06-设计方案与纪要', name: '方案.pdf', mime: 'application/pdf' });
    fs.rmSync(drive.cachePath(saved.key));
    const entry = { key: saved.key, storage: 'gdrive' } as FileEntry;
    const local = await drive.localPath(entry);
    expect(fs.readFileSync(local!, 'utf8')).toBe('平面图 PDF');
    expect(fake.calls.some((c) => c.url.includes('alt=media'))).toBe(true);

    await drive.rename(entry, '方案-第二版.pdf');
    expect(fake.files.get(saved.key)!.name).toBe('方案-第二版.pdf');

    await drive.remove(entry);
    expect(fake.files.has(saved.key)).toBe(false);
    expect(fs.existsSync(drive.cachePath(saved.key))).toBe(false);
    expect(await drive.localPath(entry)).toBeNull();
  });

  it('同步 Markdown：第一次在根目录新建，之后覆盖内容', async () => {
    const drive = new GoogleDriveStorage(driveCfg, tmp, fake.fetch);
    const id = await drive.syncContext('# 第一版', null);
    const file = fake.files.get(id)!;
    expect(file).toMatchObject({ name: '00-Agent同步上下文.md', parents: ['root-folder-id'] });
    expect(file.content.toString()).toBe('# 第一版');
    const id2 = await drive.syncContext('# 第二版', id);
    expect(id2).toBe(id);
    expect(fake.files.get(id)!.content.toString()).toBe('# 第二版');
    // 状态里没有 id 时，先按名字找到已有文件
    const id3 = await drive.syncContext('# 第三版', null);
    expect(id3).toBe(id);
    expect([...fake.files.values()].filter((f) => f.name === '00-Agent同步上下文.md')).toHaveLength(1);
  });
});

describe('站点接入 Google Drive', () => {
  const env = {
    GOOGLE_DRIVE_ROOT_FOLDER_ID: 'root-folder-id',
    GOOGLE_DRIVE_CLIENT_ID: 'cid',
    GOOGLE_DRIVE_CLIENT_SECRET: 'secret',
    GOOGLE_DRIVE_REFRESH_TOKEN: 'refresh-123',
  };

  it('上传进网盘、Range 代理、上下文自动同步、前端拿不到网盘外链', async () => {
    const ctx = await makeHub(env, { fetchImpl: fake.fetch, syncDelayMs: 0 });
    try {
      expect(ctx.hub.storage.mode).toBe('gdrive');
      const cookie = await login(ctx.app, FAMILY_CODE);
      const data = Buffer.from(Array.from({ length: 50_000 }, (_, i) => (i * 7) % 256));
      const form = new FormData();
      form.append('category', '03-现场与验房实拍');
      form.append('files', new File([data], '淋水复查.mp4', { type: 'video/mp4' }));
      const up = await ctx.app.request('/api/files', { method: 'POST', headers: { cookie }, body: form });
      expect(up.status).toBe(201);
      const file = ((await up.json()) as { files: FileView[] }).files[0];
      expect(file.storage).toBe('gdrive');
      expect(JSON.stringify(file)).not.toMatch(/google|drive\.google|googleapis/i);
      const remote = fake.byName('淋水复查.mp4')!;
      expect(fake.files.get(remote.parents[0])!.name).toBe('03-现场与验房实拍');

      const r = await ctx.app.request(file.url, { headers: { cookie, range: 'bytes=0-1023' } });
      expect(r.status).toBe(206);
      expect(r.headers.get('content-range')).toBe('bytes 0-1023/50000');

      // 清空缓存后仍能按 Range 返回（先从网盘拉到本地）
      fs.rmSync(path.join(ctx.dataDir, 'cache', 'gdrive'), { recursive: true, force: true });
      const r2 = await ctx.app.request(file.url, { headers: { cookie, range: 'bytes=49000-' } });
      expect(r2.status).toBe(206);
      expect(Buffer.from(await r2.arrayBuffer()).equals(data.subarray(49000))).toBe(true);

      // 保存后自动推送上下文到网盘根目录
      await ctx.app.request('/api/todos', jsonReq('POST', { title: '网盘同步检查待办' }, cookie));
      await new Promise((res) => setTimeout(res, 30));
      await ctx.hub.idle();
      const md = fake.byName('00-Agent同步上下文.md')!;
      expect(md.parents).toEqual(['root-folder-id']);
      expect(md.content.toString()).toContain('网盘同步检查待办');
      const status = await (await ctx.app.request('/api/drive/status', { headers: { cookie } })).json();
      expect(status).toMatchObject({ configured: true, mode: 'gdrive', lastError: null, contextFileId: md.id });
      expect(status.lastSyncAt).toBeTruthy();

      const manual = await ctx.app.request('/api/drive/sync', { method: 'POST', headers: { cookie } });
      expect(manual.status).toBe(200);

      // 种子文件仍在本地，照常可用
      const seed = await ctx.app.request('/api/files/sample-floor-plan/content', { headers: { cookie, range: 'bytes=0-99' } });
      expect(seed.status).toBe(206);

      const del = await ctx.app.request(`/api/files/${file.id}`, { method: 'DELETE', headers: { cookie } });
      expect(del.status).toBe(200);
      expect(fake.byName('淋水复查.mp4')).toBeUndefined();
    } finally {
      await ctx.cleanup();
    }
  });

  it('网盘出错时记录在同步状态里', async () => {
    const broken: FetchLike = async (input, init) => {
      if (input.includes('oauth2')) return new Response('{"error":"invalid_grant"}', { status: 400 });
      return fake.fetch(input, init);
    };
    const ctx = await makeHub(env, { fetchImpl: broken, syncDelayMs: 0 });
    try {
      const cookie = await login(ctx.app, FAMILY_CODE);
      const res = await ctx.app.request('/api/drive/sync', { method: 'POST', headers: { cookie } });
      const status = await res.json();
      expect(status.lastError).toMatch(/刷新 Google 访问令牌失败/);
    } finally {
      await ctx.cleanup();
    }
  });
});
