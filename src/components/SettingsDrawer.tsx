import { useEffect, useState } from 'react';
import type { DriveStatus, ShareLink } from '../../shared/types';
import { useHub } from '../hub';
import { api } from '../lib/api';
import { copyText, formatDateTime } from '../lib/format';
import { ConfirmButton, Empty, Icon, Toggle } from './ui';

type ShareView = ShareLink & { url: string };

function shareUrl(s: ShareView) {
  return s.url.startsWith('http') ? s.url : `${window.location.origin}/share/${s.token}`;
}

export function SettingsDrawer({
  open,
  onClose,
  onLogout,
  onPreviewDesigner,
}: {
  open: boolean;
  onClose: () => void;
  onLogout: () => void;
  onPreviewDesigner: () => void;
}) {
  const { data, state, setSection, run, toast } = useHub();
  const [shares, setShares] = useState<ShareView[] | null>(null);
  const [note, setNote] = useState('');
  const [drive, setDrive] = useState<DriveStatus | null>(null);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    if (!open) return;
    api.get<{ shares: ShareView[] }>('/api/shares').then((r) => setShares(r.shares)).catch(() => setShares([]));
    api.get<DriveStatus>('/api/drive/status').then(setDrive).catch(() => undefined);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const createShare = async () => {
    const r = await run(api.post<{ share: ShareView }>('/api/shares', { note: note.trim() || undefined }));
    setShares((s) => [r.share, ...(s ?? [])]);
    setNote('');
    const ok = await copyText(shareUrl(r.share));
    toast(ok ? '链接已生成并复制' : '链接已生成');
  };

  const patchShare = async (s: ShareView, p: Partial<ShareLink>) => {
    const r = await run(api.patch<{ share: ShareView }>(`/api/shares/${s.id}`, p));
    setShares((list) => (list ?? []).map((x) => (x.id === s.id ? r.share : x)));
  };

  const removeShare = async (s: ShareView) => {
    await run(api.del(`/api/shares/${s.id}`));
    setShares((list) => (list ?? []).filter((x) => x.id !== s.id));
  };

  const syncDrive = async () => {
    setSyncing(true);
    try {
      const s = await api.post<DriveStatus>('/api/drive/sync');
      setDrive(s);
      toast(s.lastError ? '同步失败，请查看错误说明' : '已同步到 Google Drive');
    } catch (e) {
      toast(e instanceof Error ? e.message : '同步失败');
    } finally {
      setSyncing(false);
    }
  };

  const base = data.publicBaseUrl || window.location.origin;

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal aria-label="站点设置">
      <div className="fixed inset-0 bg-ink/35 backdrop-blur-[1px]" onClick={onClose} />
      <div className="animate-fade relative z-10 flex h-full w-full max-w-[460px] flex-col border-l border-sand bg-paper shadow-drawer">
        <div className="flex h-[52px] shrink-0 items-center justify-between border-b border-sand px-5">
          <div className="flex items-center gap-2 text-[14.5px] font-semibold text-ink">
            <Icon name="settings" className="h-4 w-4 text-walnut" />
            分享、同步与设置
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-ink-mute hover:bg-linen hover:text-ink" aria-label="关闭设置">
            <Icon name="close" className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-7 overflow-y-auto px-5 py-5">
          {/* 设计师分享链接 */}
          <section>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-[14px] font-semibold text-ink">设计师只读链接</h3>
              <button
                type="button"
                className="btn-ghost text-walnut"
                onClick={() => {
                  onClose();
                  onPreviewDesigner();
                }}
              >
                <Icon name="eye" className="h-3.5 w-3.5" /> 预览设计师视角
              </button>
            </div>
            <p className="mb-3 text-[12.5px] leading-relaxed text-ink-mute">
              设计师打开链接后只能看公开内容与公开资料，看不到预算分项、私密待办、私密文件和私密备忘，且无法编辑。停用后立即失效。
            </p>
            <div className="mb-3 rounded-xl border border-sand bg-white p-3">
              <Toggle
                checked={state.budget.shareWithDesigner}
                onChange={(v) => setSection('budget', { ...state.budget, shareWithDesigner: v })}
                label="设计师可见总预算目标与口径说明"
              />
            </div>
            <div className="mb-3 flex gap-2">
              <input
                className="field flex-1"
                placeholder="备注，如：某某设计工作室"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void createShare();
                }}
              />
              <button type="button" className="btn-dark shrink-0" onClick={() => void createShare()}>
                <Icon name="link" className="h-3.5 w-3.5" /> 生成
              </button>
            </div>
            {shares === null ? (
              <div className="text-xs text-ink-mute">读取中…</div>
            ) : shares.length === 0 ? (
              <Empty>还没有生成分享链接。</Empty>
            ) : (
              <ul className="divide-y divide-sand rounded-xl border border-sand bg-white">
                {shares.map((s) => (
                  <li key={s.id} className="space-y-2 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className={`text-[13.5px] font-medium ${s.active ? 'text-ink' : 'text-ink-mute line-through'}`}>{s.note}</div>
                        <div className="mt-0.5 truncate text-[11.5px] text-ink-mute">{shareUrl(s)}</div>
                        <div className="mt-0.5 text-[11px] text-stone-400">
                          {formatDateTime(s.createdAt)} · {s.lastUsedAt ? `最近访问 ${formatDateTime(s.lastUsedAt)}` : '尚无访问'}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn shrink-0 px-2.5 py-1 text-xs"
                        disabled={!s.active}
                        onClick={async () => toast((await copyText(shareUrl(s))) ? '链接已复制' : '复制失败，请手动复制')}
                      >
                        <Icon name="copy" className="h-3 w-3" /> 复制
                      </button>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <Toggle checked={s.active} onChange={(v) => void patchShare(s, { active: v })} label={<span className="text-xs text-ink-mute">{s.active ? '已启用' : '已停用'}</span>} />
                      <ConfirmButton onConfirm={() => void removeShare(s)}>
                        <Icon name="trash" className="h-3.5 w-3.5" /> 删除
                      </ConfirmButton>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Google Drive 同步 */}
          <section className="border-t border-sand pt-5">
            <h3 className="mb-2 text-[14px] font-semibold text-ink">存储与同步</h3>
            {!drive ? (
              <div className="text-xs text-ink-mute">读取中…</div>
            ) : (
              <div className="rounded-xl border border-sand bg-white p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${drive.configured ? 'bg-moss/15 text-moss' : 'bg-linen text-ink-mute'}`}>
                      <Icon name="cloud" className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="text-[13.5px] font-medium text-ink">{drive.configured ? '已连接 Google Drive' : '本地磁盘存储'}</div>
                      <div className="text-[11.5px] text-ink-mute">
                        {drive.configured ? `上次同步：${formatDateTime(drive.lastSyncAt)}` : '所有结构化数据与上传文件存在服务器本地目录'}
                      </div>
                    </div>
                  </div>
                  {drive.configured && (
                    <button type="button" className="btn px-2.5 py-1 text-xs" onClick={() => void syncDrive()} disabled={syncing}>
                      {syncing ? '同步中…' : '立即同步'}
                    </button>
                  )}
                </div>
                {drive.lastError && <div className="mt-2.5 rounded-lg bg-avoid-bg px-3 py-2 text-xs text-avoid-ink">上次出错：{drive.lastError}</div>}
              </div>
            )}
          </section>

          {/* 数据备份与 Agent 同步 */}
          <section className="border-t border-sand pt-5">
            <h3 className="mb-2 text-[14px] font-semibold text-ink">本地备份与 Agent 拉取</h3>
            <p className="mb-2.5 text-[12.5px] leading-relaxed text-ink-mute">
              每次保存都会自动更新 <code className="rounded bg-linen px-1 py-0.5 text-[11.5px]">00-Agent同步上下文.md</code>，可用以下命令拉取最新数据：
            </p>
            <pre className="overflow-x-auto rounded-xl bg-ink p-3 text-[11.5px] leading-relaxed text-paper/90">
              {`curl -H "Authorization: Bearer $AGENT_API_TOKEN" \\
  "${base}/api/agent/context?format=markdown"`}
            </pre>
          </section>

          {/* 退出登录 */}
          <section className="border-t border-sand pt-5 pb-4">
            <button type="button" className="btn w-full justify-center py-2 text-ink" onClick={onLogout}>
              退出当前账号
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
