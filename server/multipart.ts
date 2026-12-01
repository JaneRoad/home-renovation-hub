import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { Readable } from 'node:stream';
import busboy from 'busboy';

export interface UploadedTemp {
  tempPath: string;
  filename: string;
  mime: string;
  size: number;
}

export interface ParsedUpload {
  fields: Record<string, string>;
  files: UploadedTemp[];
}

export class UploadError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

/** 流式解析 multipart，文件直接写到临时目录，不占内存 */
export async function parseMultipart(req: Request, opts: { tmpDir: string; maxBytes: number; maxFiles?: number }): Promise<ParsedUpload> {
  const contentType = req.headers.get('content-type') || '';
  if (!contentType.toLowerCase().startsWith('multipart/form-data')) throw new UploadError('请用 multipart/form-data 上传', 400);
  if (!req.body) throw new UploadError('没有收到文件', 400);
  await fsp.mkdir(opts.tmpDir, { recursive: true });

  return new Promise<ParsedUpload>((resolve, reject) => {
    const fields: Record<string, string> = {};
    const files: UploadedTemp[] = [];
    const writes: Promise<void>[] = [];
    let failed: UploadError | null = null;
    const bb = busboy({
      headers: { 'content-type': contentType },
      defParamCharset: 'utf8',
      limits: { fileSize: opts.maxBytes, files: opts.maxFiles ?? 30, fields: 50, fieldSize: 64 * 1024 },
    });

    const cleanup = () => Promise.all(files.map((f) => fsp.rm(f.tempPath, { force: true })));

    bb.on('field', (name, value) => {
      fields[name] = value;
    });
    bb.on('file', (_name, stream, info) => {
      const filename = (info.filename || 'file').normalize('NFC');
      const tempPath = path.join(opts.tmpDir, `up-${Date.now()}-${crypto.randomBytes(6).toString('hex')}`);
      const entry: UploadedTemp = { tempPath, filename, mime: info.mimeType || 'application/octet-stream', size: 0 };
      files.push(entry);
      const out = fs.createWriteStream(tempPath);
      stream.on('data', (chunk: Buffer) => {
        entry.size += chunk.length;
      });
      stream.on('limit', () => {
        failed = new UploadError(`“${filename}”超过了 ${Math.round(opts.maxBytes / 1024 / 1024)} MB 的上限`, 413);
      });
      writes.push(
        new Promise<void>((res, rej) => {
          out.on('finish', () => res());
          out.on('error', rej);
          stream.pipe(out);
        }),
      );
    });
    bb.on('filesLimit', () => {
      failed = new UploadError('一次上传的文件太多了', 413);
    });
    bb.on('error', (err) => {
      cleanup().finally(() => reject(err instanceof UploadError ? err : new UploadError('上传数据解析失败', 400)));
    });
    bb.on('close', () => {
      Promise.all(writes)
        .then(async () => {
          if (failed) {
            await cleanup();
            reject(failed);
            return;
          }
          resolve({ fields, files });
        })
        .catch(async (err) => {
          await cleanup();
          reject(err);
        });
    });

    Readable.fromWeb(req.body as never).on('error', (err) => bb.destroy(err)).pipe(bb);
  });
}
