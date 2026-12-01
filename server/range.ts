import fs from 'node:fs';
import fsp from 'node:fs/promises';
import { Readable } from 'node:stream';

export interface ServeOptions {
  mime: string;
  name?: string;
  download?: boolean;
  cacheControl?: string;
  method?: string;
}

export type ByteRange = { start: number; end: number };

/** 解析单段 Range；返回 null 表示没有/忽略 Range，'invalid' 表示需要 416 */
export function parseRange(header: string | undefined, size: number): ByteRange | null | 'invalid' {
  if (!header) return null;
  const m = header.trim().match(/^bytes=(\d*)-(\d*)$/i);
  // 多段或格式不认识的 Range 按整文件返回
  if (!m) return null;
  const [, a, b] = m;
  if (a === '' && b === '') return 'invalid';
  let start: number;
  let end: number;
  if (a === '') {
    const suffix = Number(b);
    if (suffix === 0) return 'invalid';
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(a);
    end = b === '' ? size - 1 : Math.min(Number(b), size - 1);
  }
  if (start >= size || start > end) return 'invalid';
  return { start, end };
}

export function contentDisposition(name: string, download: boolean): string {
  const ascii = name.replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_');
  return `${download ? 'attachment' : 'inline'}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name)}`;
}

/** 按 Range 返回文件，支持 206 Partial Content，iPhone Safari 和微信里拖动视频靠它 */
export async function serveFile(req: Request, filePath: string, opts: ServeOptions): Promise<Response> {
  const st = await fsp.stat(filePath);
  const size = st.size;
  const etag = `W/"${size.toString(16)}-${Math.floor(st.mtimeMs).toString(16)}"`;
  const headers = new Headers({
    'accept-ranges': 'bytes',
    'content-type': opts.mime || 'application/octet-stream',
    'cache-control': opts.cacheControl ?? 'private, max-age=3600',
    'last-modified': st.mtime.toUTCString(),
    etag,
    'x-content-type-options': 'nosniff',
  });
  if (opts.name) headers.set('content-disposition', contentDisposition(opts.name, !!opts.download));

  const ifNoneMatch = req.headers.get('if-none-match');
  const rangeHeader = req.headers.get('range') ?? undefined;
  if (ifNoneMatch && ifNoneMatch === etag && !rangeHeader) {
    return new Response(null, { status: 304, headers });
  }

  let range = parseRange(rangeHeader, size);
  const ifRange = req.headers.get('if-range');
  if (range && range !== 'invalid' && ifRange && ifRange !== etag) range = null;

  if (range === 'invalid') {
    headers.set('content-range', `bytes */${size}`);
    headers.delete('content-type');
    return new Response(null, { status: 416, headers });
  }

  const isHead = (opts.method ?? req.method) === 'HEAD';
  if (range) {
    const length = range.end - range.start + 1;
    headers.set('content-range', `bytes ${range.start}-${range.end}/${size}`);
    headers.set('content-length', String(length));
    if (isHead) return new Response(null, { status: 206, headers });
    const stream = fs.createReadStream(filePath, { start: range.start, end: range.end });
    return new Response(Readable.toWeb(stream) as unknown as ReadableStream, { status: 206, headers });
  }

  headers.set('content-length', String(size));
  if (isHead || size === 0) return new Response(isHead ? null : '', { status: 200, headers });
  const stream = fs.createReadStream(filePath);
  return new Response(Readable.toWeb(stream) as unknown as ReadableStream, { status: 200, headers });
}

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.pdf': 'application/pdf',
  '.mp4': 'video/mp4',
  '.mov': 'video/quicktime',
  '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2',
};

export function mimeFor(name: string, fallback = 'application/octet-stream'): string {
  const ext = name.toLowerCase().match(/\.[a-z0-9]+$/)?.[0] ?? '';
  return MIME[ext] ?? fallback;
}
