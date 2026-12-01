import type { FileEntry } from '../../shared/types';

export interface SaveInput {
  tempPath: string;
  fileId: string;
  category: string;
  name: string;
  mime: string;
}

export interface SavedObject {
  storage: 'local' | 'gdrive';
  key: string;
}

export interface StorageProvider {
  readonly mode: 'local' | 'gdrive';
  save(input: SaveInput): Promise<SavedObject>;
  /** 返回可以按字节范围读取的本地路径（网盘文件会先缓存到本地） */
  localPath(file: FileEntry): Promise<string | null>;
  isAvailable(file: FileEntry): boolean;
  remove(file: FileEntry): Promise<void>;
  rename(file: FileEntry, newName: string): Promise<void>;
}

export interface ContextSync {
  syncContext(markdown: string, existingId: string | null): Promise<string>;
}

export function safeFileName(name: string): string {
  const cleaned = name
    .normalize('NFC')
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_')
    .replace(/^\.+/, '')
    .trim();
  return (cleaned || 'file').slice(0, 160);
}
