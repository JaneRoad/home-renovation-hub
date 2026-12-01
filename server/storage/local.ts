import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import type { FileEntry } from '../../shared/types';
import { safeFileName, type SaveInput, type SavedObject, type StorageProvider } from './types';

export async function moveFile(from: string, to: string): Promise<void> {
  await fsp.mkdir(path.dirname(to), { recursive: true });
  try {
    await fsp.rename(from, to);
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== 'EXDEV') throw err;
    await fsp.copyFile(from, to);
    await fsp.unlink(from);
  }
}

/** 没有配置网盘时，文件放在 DATA_DIR/uploads/<分类>/ */
export class LocalDiskStorage implements StorageProvider {
  readonly mode = 'local' as const;
  readonly root: string;

  constructor(dataDir: string) {
    this.root = path.join(dataDir, 'uploads');
  }

  resolve(key: string): string | null {
    const full = path.resolve(this.root, key);
    if (full !== this.root && !full.startsWith(this.root + path.sep)) return null;
    return full;
  }

  async save(input: SaveInput): Promise<SavedObject> {
    const key = `${input.category}/${input.fileId}-${safeFileName(input.name)}`;
    const target = this.resolve(key);
    if (!target) throw new Error('非法路径');
    await moveFile(input.tempPath, target);
    return { storage: 'local', key };
  }

  async localPath(file: FileEntry): Promise<string | null> {
    const full = this.resolve(file.key);
    if (!full) return null;
    try {
      const st = await fsp.stat(full);
      return st.isFile() ? full : null;
    } catch {
      return null;
    }
  }

  isAvailable(file: FileEntry): boolean {
    const full = this.resolve(file.key);
    return !!full && fs.existsSync(full);
  }

  async remove(file: FileEntry): Promise<void> {
    const full = this.resolve(file.key);
    if (!full) return;
    await fsp.rm(full, { force: true });
  }

  async rename(): Promise<void> {
    /* 本地只改显示名，磁盘文件名保持不变，避免链接失效 */
  }
}
