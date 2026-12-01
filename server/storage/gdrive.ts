import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import type { FileEntry } from '../../shared/types';
import { CONTEXT_FILENAME } from '../../shared/constants';
import type { DriveConfig } from '../config';
import { moveFile } from './local';
import type { ContextSync, SaveInput, SavedObject, StorageProvider } from './types';

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const API = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3';
const FOLDER_MIME = 'application/vnd.google-apps.folder';

export type FetchLike = (input: string, init?: RequestInit & { duplex?: 'half' }) => Promise<Response>;

export class DriveError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

function q(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

/**
 * Google Drive REST v3。浏览器永远只访问本站，文件由服务端代理并缓存到本地，
 * 这样国内网络也能直接看图、拖动视频。
 */
export class GoogleDriveStorage implements StorageProvider, ContextSync {
  readonly mode = 'gdrive' as const;
  private accessToken: string | null = null;
  private tokenExpiresAt = 0;
  private folders = new Map<string, string>();
  private folderPending = new Map<string, Promise<string>>();
  private downloads = new Map<string, Promise<string>>();
  readonly cacheDir: string;

  constructor(
    private cfg: DriveConfig,
    dataDir: string,
    private fetchImpl: FetchLike = fetch as FetchLike,
  ) {
    this.cacheDir = path.join(dataDir, 'cache', 'gdrive');
  }

  async getAccessToken(force = false): Promise<string> {
    if (!force && this.accessToken && Date.now() < this.tokenExpiresAt - 60_000) return this.accessToken;
    const body = new URLSearchParams({
      client_id: this.cfg.clientId,
      client_secret: this.cfg.clientSecret,
      refresh_token: this.cfg.refreshToken,
      grant_type: 'refresh_token',
    });
    const res = await this.fetchImpl(TOKEN_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body,
    });
    if (!res.ok) throw new DriveError(`刷新 Google 访问令牌失败（${res.status}）：${await res.text()}`, res.status);
    const json = (await res.json()) as { access_token: string; expires_in?: number };
    this.accessToken = json.access_token;
    this.tokenExpiresAt = Date.now() + (json.expires_in ?? 3600) * 1000;
    return this.accessToken;
  }

  /** 带鉴权的请求，401 时刷新一次令牌重试（流式请求体无法重放，不重试） */
  private async call(url: string, init: RequestInit & { duplex?: 'half' } = {}, retry = true): Promise<Response> {
    const token = await this.getAccessToken();
    const headers = new Headers(init.headers);
    headers.set('authorization', `Bearer ${token}`);
    const res = await this.fetchImpl(url, { ...init, headers });
    if (res.status === 401 && retry) {
      await this.getAccessToken(true);
      return this.call(url, init, false);
    }
    return res;
  }

  private async json<T>(url: string, init: RequestInit = {}): Promise<T> {
    const res = await this.call(url, init);
    if (!res.ok) throw new DriveError(`Google Drive 请求失败（${res.status}）：${await res.text()}`, res.status);
    return (await res.json()) as T;
  }

  async ensureFolder(name: string): Promise<string> {
    const cached = this.folders.get(name);
    if (cached) return cached;
    const pending = this.folderPending.get(name);
    if (pending) return pending;
    const p = (async () => {
      const query = `name='${q(name)}' and mimeType='${FOLDER_MIME}' and '${q(this.cfg.rootFolderId)}' in parents and trashed=false`;
      const found = await this.json<{ files: { id: string }[] }>(
        `${API}/files?q=${encodeURIComponent(query)}&fields=files(id,name)&supportsAllDrives=true&includeItemsFromAllDrives=true`,
      );
      let id = found.files[0]?.id;
      if (!id) {
        const created = await this.json<{ id: string }>(`${API}/files?fields=id&supportsAllDrives=true`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ name, mimeType: FOLDER_MIME, parents: [this.cfg.rootFolderId] }),
        });
        id = created.id;
      }
      this.folders.set(name, id);
      return id;
    })();
    this.folderPending.set(name, p);
    try {
      return await p;
    } finally {
      this.folderPending.delete(name);
    }
  }

  /** multipart/related 上传，文件内容按流发送，不整块读进内存 */
  async uploadMultipart(meta: Record<string, unknown>, content: Readable | Buffer, mime: string): Promise<{ id: string }> {
    const boundary = `hub-${crypto.randomBytes(12).toString('hex')}`;
    const head = Buffer.from(
      `--${boundary}\r\ncontent-type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${boundary}\r\ncontent-type: ${mime}\r\n\r\n`,
    );
    const tail = Buffer.from(`\r\n--${boundary}--\r\n`);
    async function* parts() {
      yield head;
      if (Buffer.isBuffer(content)) yield content;
      else for await (const chunk of content) yield chunk as Buffer;
      yield tail;
    }
    const body = Readable.toWeb(Readable.from(parts())) as unknown as ReadableStream;
    const res = await this.call(
      `${UPLOAD}/files?uploadType=multipart&fields=id,size&supportsAllDrives=true`,
      { method: 'POST', headers: { 'content-type': `multipart/related; boundary=${boundary}` }, body, duplex: 'half' },
      false,
    );
    if (!res.ok) throw new DriveError(`上传到 Google Drive 失败（${res.status}）：${await res.text()}`, res.status);
    return (await res.json()) as { id: string };
  }

  cachePath(driveId: string): string {
    return path.join(this.cacheDir, driveId.replace(/[^A-Za-z0-9_-]/g, '_'));
  }

  async save(input: SaveInput): Promise<SavedObject> {
    const folderId = await this.ensureFolder(input.category);
    const created = await this.uploadMultipart(
      { name: input.name, parents: [folderId], appProperties: { hubFileId: input.fileId } },
      fs.createReadStream(input.tempPath),
      input.mime,
    );
    await moveFile(input.tempPath, this.cachePath(created.id));
    return { storage: 'gdrive', key: created.id };
  }

  isAvailable(): boolean {
    return true;
  }

  async localPath(file: FileEntry): Promise<string | null> {
    const target = this.cachePath(file.key);
    if (fs.existsSync(target)) return target;
    const running = this.downloads.get(file.key);
    if (running) return running;
    const p = (async () => {
      const res = await this.call(`${API}/files/${encodeURIComponent(file.key)}?alt=media&supportsAllDrives=true`);
      if (res.status === 404) throw new DriveError('网盘里找不到这个文件', 404);
      if (!res.ok || !res.body) throw new DriveError(`从 Google Drive 下载失败（${res.status}）`, res.status);
      await fsp.mkdir(this.cacheDir, { recursive: true });
      const tmp = `${target}.part-${crypto.randomBytes(4).toString('hex')}`;
      await pipeline(Readable.fromWeb(res.body as never), fs.createWriteStream(tmp));
      await fsp.rename(tmp, target);
      return target;
    })();
    this.downloads.set(file.key, p);
    try {
      return await p;
    } catch (err) {
      if (err instanceof DriveError && err.status === 404) return null;
      throw err;
    } finally {
      this.downloads.delete(file.key);
    }
  }

  async remove(file: FileEntry): Promise<void> {
    const res = await this.call(`${API}/files/${encodeURIComponent(file.key)}?supportsAllDrives=true`, { method: 'DELETE' });
    if (!res.ok && res.status !== 404) throw new DriveError(`删除网盘文件失败（${res.status}）`, res.status);
    await fsp.rm(this.cachePath(file.key), { force: true });
  }

  async rename(file: FileEntry, newName: string): Promise<void> {
    await this.json(`${API}/files/${encodeURIComponent(file.key)}?fields=id&supportsAllDrives=true`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: newName }),
    });
  }

  /** 把 00-Agent同步上下文.md 放到网盘根目录，存在就覆盖内容 */
  async syncContext(markdown: string, existingId: string | null): Promise<string> {
    const content = Buffer.from(markdown, 'utf8');
    let id = existingId;
    if (!id) {
      const query = `name='${q(CONTEXT_FILENAME)}' and '${q(this.cfg.rootFolderId)}' in parents and trashed=false`;
      const found = await this.json<{ files: { id: string }[] }>(
        `${API}/files?q=${encodeURIComponent(query)}&fields=files(id)&supportsAllDrives=true&includeItemsFromAllDrives=true`,
      );
      id = found.files[0]?.id ?? null;
    }
    if (id) {
      const res = await this.call(`${UPLOAD}/files/${encodeURIComponent(id)}?uploadType=media&fields=id&supportsAllDrives=true`, {
        method: 'PATCH',
        headers: { 'content-type': 'text/markdown; charset=UTF-8' },
        body: content,
      });
      if (res.ok) return id;
      if (res.status !== 404) throw new DriveError(`更新网盘上下文失败（${res.status}）：${await res.text()}`, res.status);
    }
    const created = await this.uploadMultipart(
      { name: CONTEXT_FILENAME, parents: [this.cfg.rootFolderId], mimeType: 'text/markdown' },
      content,
      'text/markdown; charset=UTF-8',
    );
    return created.id;
  }
}
