import type { FileEntry } from '../../shared/types';
import type { AppConfig } from '../config';
import { GoogleDriveStorage, type FetchLike } from './gdrive';
import { LocalDiskStorage } from './local';
import type { ContextSync, SaveInput, SavedObject, StorageProvider } from './types';

/**
 * 新文件写到主存储（配置了网盘就是网盘，否则本地）；
 * 已有文件按各自记录的位置读取，种子文件和手动放进 uploads 的视频始终走本地。
 */
export class StorageRouter implements StorageProvider {
  readonly local: LocalDiskStorage;
  readonly drive: GoogleDriveStorage | null;

  constructor(config: Pick<AppConfig, 'dataDir' | 'drive'>, fetchImpl?: FetchLike) {
    this.local = new LocalDiskStorage(config.dataDir);
    this.drive = config.drive ? new GoogleDriveStorage(config.drive, config.dataDir, fetchImpl) : null;
  }

  get mode(): 'local' | 'gdrive' {
    return this.drive ? 'gdrive' : 'local';
  }

  get contextSync(): ContextSync | null {
    return this.drive;
  }

  private pick(file: FileEntry): StorageProvider {
    if (file.storage === 'gdrive') {
      if (!this.drive) throw new Error('这个文件在 Google Drive 上，但当前没有配置网盘');
      return this.drive;
    }
    return this.local;
  }

  save(input: SaveInput): Promise<SavedObject> {
    return (this.drive ?? this.local).save(input);
  }

  localPath(file: FileEntry): Promise<string | null> {
    if (file.storage === 'gdrive' && !this.drive) return Promise.resolve(null);
    return this.pick(file).localPath(file);
  }

  isAvailable(file: FileEntry): boolean {
    if (file.storage === 'gdrive') return !!this.drive;
    return this.local.isAvailable(file);
  }

  remove(file: FileEntry): Promise<void> {
    if (file.storage === 'gdrive' && !this.drive) return Promise.resolve();
    return this.pick(file).remove(file);
  }

  rename(file: FileEntry, newName: string): Promise<void> {
    if (file.storage === 'gdrive' && !this.drive) return Promise.resolve();
    return this.pick(file).rename(file, newName);
  }
}

export { LocalDiskStorage, GoogleDriveStorage };
export type { StorageProvider };
