import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import type { DriveStatus, FileEntry, HubState } from '../shared/types';
import { CONTEXT_FILENAME } from '../shared/constants';
import type { AppConfig } from './config';
import { buildContextMarkdown } from './markdown';
import { createSeedState, SEED_ASSETS, SEED_TIME } from './seed';
import { Store, writeFileAtomic } from './store';
import { StorageRouter } from './storage';
import type { FetchLike } from './storage/gdrive';

export interface HubOptions {
  fetchImpl?: FetchLike;
  /** 网盘同步的防抖时间，测试里设为 0 */
  syncDelayMs?: number;
}

export class Hub {
  readonly store: Store;
  readonly storage: StorageRouter;
  private syncTimer: NodeJS.Timeout | null = null;
  private syncing: Promise<void> | null = null;
  private syncQueued = false;

  constructor(
    readonly config: AppConfig,
    private opts: HubOptions = {},
  ) {
    this.store = new Store(config.dataDir, createSeedState);
    this.storage = new StorageRouter(config, opts.fetchImpl);
  }

  get contextFile(): string {
    return path.join(this.config.dataDir, CONTEXT_FILENAME);
  }

  async init(): Promise<void> {
    const { created } = await this.store.init();
    await fsp.mkdir(path.join(this.config.dataDir, 'uploads'), { recursive: true });
    await fsp.mkdir(path.join(this.config.dataDir, 'tmp'), { recursive: true });
    await this.installSeedFiles(created);
    this.store.onChange(async (state) => {
      await this.writeContext(state);
      this.scheduleDriveSync();
    });
    await this.writeContext(this.store.get());
    if (this.storage.drive) this.scheduleDriveSync();
  }

  /**
   * 第一次启动时登记通用示例文件；已有 hub-state.json 时不动任何登记内容，
   * 只把登记了但大小为 0、后来才放进 uploads/ 的本地文件（比如用 rsync 传上来的视频）补上大小。
   */
  private async installSeedFiles(firstRun: boolean): Promise<void> {
    const local = this.storage.local;
    const toAdd: FileEntry[] = [];
    if (firstRun) {
      for (const asset of SEED_ASSETS) {
        const src = path.join(this.config.seedDir, asset.source);
        const dest = local.resolve(asset.entry.key)!;
        let size = 0;
        try {
          await fsp.mkdir(path.dirname(dest), { recursive: true });
          if (!fs.existsSync(dest)) await fsp.copyFile(src, dest);
          size = (await fsp.stat(dest)).size;
        } catch {
          console.warn(`[seed] 找不到示例文件 ${src}，跳过`);
          continue;
        }
        toAdd.push({ ...asset.entry, size, storage: 'local', source: 'seed', createdAt: SEED_TIME, updatedAt: SEED_TIME });
      }
    }
    const state = this.store.get();
    const stale = state.files.filter((f) => f.storage === 'local' && f.size === 0 && local.isAvailable(f));
    if (toAdd.length === 0 && stale.length === 0) return;
    await this.store.update(
      async (draft) => {
        draft.files.push(...toAdd);
        for (const f of draft.files) {
          if (f.storage === 'local' && f.size === 0 && local.isAvailable(f)) {
            f.size = (await fsp.stat(local.resolve(f.key)!)).size;
          }
        }
      },
      { silent: true, touch: false },
    );
  }

  renderContext(state: HubState = this.store.get()): string {
    return buildContextMarkdown(state, { publicBaseUrl: this.config.publicBaseUrl, storageMode: this.storage.mode });
  }

  async writeContext(state: HubState): Promise<void> {
    await writeFileAtomic(this.contextFile, this.renderContext(state));
  }

  scheduleDriveSync(): void {
    if (!this.storage.contextSync) return;
    if (this.syncTimer) clearTimeout(this.syncTimer);
    this.syncTimer = setTimeout(() => {
      this.syncTimer = null;
      void this.syncDriveNow().catch(() => undefined);
    }, this.opts.syncDelayMs ?? 3000);
    this.syncTimer.unref?.();
  }

  /** 立即把上下文推到网盘；正在推送时排队一次 */
  async syncDriveNow(): Promise<void> {
    const sync = this.storage.contextSync;
    if (!sync) return;
    if (this.syncing) {
      this.syncQueued = true;
      return this.syncing;
    }
    this.syncing = (async () => {
      try {
        const state = this.store.get();
        const id = await sync.syncContext(this.renderContext(state), state.drive.contextFileId);
        await this.store.update(
          (d) => {
            d.drive = { contextFileId: id, lastSyncAt: new Date().toISOString(), lastError: null };
          },
          { silent: true, touch: false },
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        console.error('[drive] 同步失败', message);
        await this.store.update(
          (d) => {
            d.drive = { ...d.drive, lastError: message.slice(0, 500) };
          },
          { silent: true, touch: false },
        );
        throw err;
      } finally {
        this.syncing = null;
        if (this.syncQueued) {
          this.syncQueued = false;
          this.scheduleDriveSync();
        }
      }
    })();
    return this.syncing;
  }

  driveStatus(): DriveStatus {
    const d = this.store.get().drive;
    return {
      configured: !!this.storage.drive,
      mode: this.storage.mode,
      lastSyncAt: d.lastSyncAt,
      lastError: d.lastError,
      contextFileId: d.contextFileId,
      syncing: !!this.syncing,
    };
  }

  async idle(): Promise<void> {
    if (this.syncTimer) {
      clearTimeout(this.syncTimer);
      this.syncTimer = null;
      await this.syncDriveNow().catch(() => undefined);
    }
    if (this.syncing) await this.syncing.catch(() => undefined);
  }
}
