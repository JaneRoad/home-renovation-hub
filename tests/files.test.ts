import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FileView, HubState } from '../shared/types';
import { STATE_FILENAME } from '../shared/constants';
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

function bytes(n: number): Uint8Array<ArrayBuffer> {
  const b = new Uint8Array(new ArrayBuffer(n));
  for (let i = 0; i < n; i++) b[i] = i % 251;
  return b;
}

async function upload(fields: Record<string, string>, files: { name: string; type: string; data: Uint8Array<ArrayBuffer> }[]) {
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.append(k, v);
  for (const f of files) form.append('files', new File([f.data], f.name, { type: f.type }));
  return ctx.app.request('/api/files', { method: 'POST', headers: { cookie }, body: form });
}

describe('文件上传与管理', () => {
  it('一次上传多个文件，按分类默认公开/私密，可覆盖', async () => {
    const res = await upload({ category: '03-现场与验房实拍', note: '验房当天' }, [
      { name: '北窗淋水.mp4', type: 'video/mp4', data: bytes(200_000) },
      { name: '卫生间闭水.jpg', type: 'image/jpeg', data: bytes(3000) },
    ]);
    expect(res.status).toBe(201);
    const { files } = (await res.json()) as { files: FileView[] };
    expect(files).toHaveLength(2);
    expect(files.map((f) => f.name)).toEqual(['北窗淋水.mp4', '卫生间闭水.jpg']);
    expect(files.every((f) => f.visibility === 'public' && f.note === '验房当天' && f.available)).toBe(true);
    expect(files[0].size).toBe(200_000);
    // 文件真的落在 uploads/<分类>/ 下
    const st = JSON.parse(fs.readFileSync(path.join(ctx.dataDir, STATE_FILENAME), 'utf8')) as HubState;
    const entry = st.files.find((f) => f.id === files[0].id)!;
    expect(entry.key.startsWith('03-现场与验房实拍/')).toBe(true);
    expect(fs.statSync(path.join(ctx.dataDir, 'uploads', entry.key)).size).toBe(200_000);

    const contract = await upload({ category: '01-合同与费用' }, [{ name: '购房合同.pdf', type: 'application/pdf', data: bytes(1000) }]);
    const c = ((await contract.json()) as { files: FileView[] }).files[0];
    expect(c.visibility).toBe('private');

    const forced = await upload({ category: '05-预算与报价', visibility: 'public' }, [{ name: '公开的报价.xlsx', type: '', data: bytes(10) }]);
    const f = ((await forced.json()) as { files: FileView[] }).files[0];
    expect(f.visibility).toBe('public');
    expect(f.mime).toBe('application/octet-stream');
  });

  it('没有分类或超过大小上限时拒绝', async () => {
    const noCat = await upload({}, [{ name: 'a.jpg', type: 'image/jpeg', data: bytes(10) }]);
    expect(noCat.status).toBe(400);
    const big = await upload({ category: '04-灵感参考图' }, [{ name: 'big.mov', type: 'video/quicktime', data: bytes(5 * 1024 * 1024 + 10) }]);
    expect(big.status).toBe(413);
    // 临时文件被清理
    expect(fs.readdirSync(path.join(ctx.dataDir, 'tmp'))).toHaveLength(0);
  });

  it('改名、改备注、切换公开/私密、删除', async () => {
    const res = await upload({ category: '04-灵感参考图' }, [{ name: 'IMG_0001.jpg', type: 'image/jpeg', data: bytes(500) }]);
    const file = ((await res.json()) as { files: FileView[] }).files[0];

    const p = await ctx.app.request(`/api/files/${file.id}`, jsonReq('PATCH', { name: '胡桃木餐边柜.jpg', note: '柜门无拉手', visibility: 'private' }, cookie));
    expect(p.status).toBe(200);
    const updated = ((await p.json()) as { file: FileView }).file;
    expect(updated).toMatchObject({ name: '胡桃木餐边柜.jpg', note: '柜门无拉手', visibility: 'private' });

    const content = await ctx.app.request(`/api/files/${file.id}/content?download=1`, { headers: { cookie } });
    expect(content.status).toBe(200);
    expect(content.headers.get('content-disposition')).toContain("attachment; filename=");
    expect(content.headers.get('content-disposition')).toContain(encodeURIComponent('胡桃木餐边柜.jpg'));
    expect(new Uint8Array(await content.arrayBuffer())).toHaveLength(500);

    const del = await ctx.app.request(`/api/files/${file.id}`, { method: 'DELETE', headers: { cookie } });
    expect(del.status).toBe(200);
    const st = JSON.parse(fs.readFileSync(path.join(ctx.dataDir, STATE_FILENAME), 'utf8')) as HubState;
    expect(st.files.find((f) => f.id === file.id)).toBeUndefined();
    expect(fs.readdirSync(path.join(ctx.dataDir, 'uploads', '04-灵感参考图'))).toHaveLength(0);
    expect((await ctx.app.request(`/api/files/${file.id}/content`, { headers: { cookie } })).status).toBe(404);
  });

  it('Range: bytes=0-1023 返回 206 Partial Content', async () => {
    const data = bytes(300_000);
    const res = await upload({ category: '03-现场与验房实拍' }, [{ name: '毛坯走一圈.mp4', type: 'video/mp4', data }]);
    const file = ((await res.json()) as { files: FileView[] }).files[0];

    const r = await ctx.app.request(file.url, { headers: { cookie, range: 'bytes=0-1023' } });
    expect(r.status).toBe(206);
    expect(r.headers.get('content-range')).toBe('bytes 0-1023/300000');
    expect(r.headers.get('content-length')).toBe('1024');
    expect(r.headers.get('accept-ranges')).toBe('bytes');
    expect(r.headers.get('content-type')).toBe('video/mp4');
    const got = new Uint8Array(await r.arrayBuffer());
    expect(got).toHaveLength(1024);
    expect(Array.from(got.slice(0, 5))).toEqual(Array.from(data.slice(0, 5)));

    // Safari 先探 0-1
    const probe = await ctx.app.request(file.url, { headers: { cookie, range: 'bytes=0-1' } });
    expect(probe.status).toBe(206);
    expect((await probe.arrayBuffer()).byteLength).toBe(2);

    // 中间段和后缀段
    const mid = await ctx.app.request(file.url, { headers: { cookie, range: 'bytes=150000-' } });
    expect(mid.status).toBe(206);
    expect(mid.headers.get('content-range')).toBe('bytes 150000-299999/300000');
    const tail = await ctx.app.request(file.url, { headers: { cookie, range: 'bytes=-100' } });
    expect(tail.headers.get('content-range')).toBe('bytes 299900-299999/300000');
    expect(Array.from(new Uint8Array(await tail.arrayBuffer()))).toEqual(Array.from(data.slice(299900)));

    const bad = await ctx.app.request(file.url, { headers: { cookie, range: 'bytes=400000-500000' } });
    expect(bad.status).toBe(416);
    expect(bad.headers.get('content-range')).toBe('bytes */300000');

    const full = await ctx.app.request(file.url, { headers: { cookie } });
    expect(full.status).toBe(200);
    expect(full.headers.get('content-length')).toBe('300000');
  });

  it('登记了但还没放进 uploads 的视频，文件到位后自动可用并支持 Range', async () => {
    await ctx.hub.store.update((d) => {
      d.files.push({
        id: 'video-walkthrough',
        category: '03-现场与验房实拍',
        name: '实拍视频.mp4',
        note: '',
        mime: 'video/mp4',
        size: 0,
        visibility: 'public',
        storage: 'local',
        key: '03-现场与验房实拍/实拍视频.mp4',
        source: 'seed',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      });
    });
    const video = ctx.hub.store.get().files.find((f) => f.id === 'video-walkthrough')!;
    expect(ctx.hub.storage.isAvailable(video)).toBe(false);
    const missing = await ctx.app.request('/api/files/video-walkthrough/content', { headers: { cookie } });
    expect(missing.status).toBe(404);

    const target = path.join(ctx.dataDir, 'uploads', video.key);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, bytes(4096));
    const r = await ctx.app.request('/api/files/video-walkthrough/content', { headers: { cookie, range: 'bytes=0-1023' } });
    expect(r.status).toBe(206);
    expect(r.headers.get('content-range')).toBe('bytes 0-1023/4096');

    // 重启时补上大小
    const again = await makeHub({}, {}, ctx.dataDir);
    expect(again.hub.store.get().files.find((f) => f.id === 'video-walkthrough')!.size).toBe(4096);
    await again.hub.idle();
  });
});
