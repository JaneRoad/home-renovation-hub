import { useEffect, useState } from 'react';
import type { DriveStatus, ShareLink } from '../../shared/types';
import { useHub } from '../hub';
import { api } from '../lib/api';
import { copyText, formatDateTime } from '../lib/format';
import { ConfirmButton, Empty, Icon, Section, Toggle } from '../components/ui';

type ShareView = ShareLink & { url: string };

function shareUrl(s: ShareView) {
  return s.url.startsWith('http') ? s.url : `${window.location.origin}/share/${s.token}`;
}

function Shares() {
  const { edit, run, toast } = useHub();
  const [shares, setShares] = useState<ShareView[] | null>(null);
  const [note, setNote] = useState('');

  useEffect(() => {
    api.get<{ shares: ShareView[] }>('/api/shares').then((r) => setShares(r.shares)).catch(() => setShares([]));
  }, []);

  const create = async () => {
    const r = await run(api.post<{ share: ShareView }>('/api/shares', { note: note.trim() || undefined }));
    setShares((s) => [r.share, ...(s ?? [])]);
    setNote('');
    const ok = await copyText(shareUrl(r.share));
    toast(ok ? '链接已生成并复制' : '链接已生成');
  };
  const patch = async (s: ShareView, p: Partial<ShareLink>) => {
    const r = await run(api.patch<{ share: ShareView }>(`/api/shares/${s.id}`, p));
    setShares((list) => (list ?? []).map((x) => (x.id === s.id ? r.share : x)));
  };
  const remove = async (s: ShareView) => {
    await run(api.del(`/api/shares/${s.id}`));
    setShares((list) => (list ?? []).filter((x) => x.id !== s.id));
  };

  return (
    <Section eyebrow="分享" title="给设计师的只读链接">
      <p className="mb-6 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
        设计师打开链接后只能看到需求包和公开资料，看不到合同、成交价、预算分项、私密待办和私密文件，也改不了任何东西。停用链接后，已经打开的人也会立刻失去访问。
      </p>
      {edit && (
        <div className="card mb-6 flex flex-col gap-3 p-4 sm:flex-row">
          <input className="field flex-1" placeholder="备注，比如：给某某设计工作室" value={note} onChange={(e) => setNote(e.target.value)} />
          <button type="button" className="btn-dark" onClick={() => void create()}>
            <Icon name="link" /> 生成链接
          </button>
        </div>
      )}
      {shares === null ? (
        <div className="text-sm text-ink-mute">正在读取…</div>
      ) : shares.length === 0 ? (
        <Empty>{edit ? '还没有分享链接。' : '还没有分享链接，切到“编辑”可以生成。'}</Empty>
      ) : (
        <ul className="divide-y divide-sand border-y border-sand">
          {shares.map((s) => (
            <li key={s.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <div className={`text-[15px] font-medium ${s.active ? '' : 'text-ink-mute line-through'}`}>{s.note}</div>
                <div className="mt-0.5 truncate text-xs text-ink-mute">{shareUrl(s)}</div>
                <div className="mt-0.5 text-xs text-stone-400">
                  {formatDateTime(s.createdAt)} 生成 · {s.lastUsedAt ? `最近打开 ${formatDateTime(s.lastUsedAt)}` : '还没人打开过'}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="btn"
                  onClick={async () => toast((await copyText(shareUrl(s))) ? '已复制' : '复制失败，请长按链接手动复制')}
                  disabled={!s.active}
                >
                  <Icon name="copy" /> 复制
                </button>
                {edit && (
                  <>
                    <Toggle checked={s.active} onChange={(v) => void patch(s, { active: v })} label={s.active ? '启用' : '已停用'} />
                    <ConfirmButton onConfirm={() => void remove(s)}>
                      <Icon name="trash" className="h-3.5 w-3.5" />
                    </ConfirmButton>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

function Drive() {
  const { edit, toast } = useHub();
  const [status, setStatus] = useState<DriveStatus | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    api.get<DriveStatus>('/api/drive/status').then(setStatus).catch(() => undefined);
  }, []);
  const sync = async () => {
    setBusy(true);
    try {
      const s = await api.post<DriveStatus>('/api/drive/sync');
      setStatus(s);
      toast(s.lastError ? '同步失败，看下面的错误' : '已同步到 Google Drive');
    } catch (e) {
      toast(e instanceof Error ? e.message : '同步失败');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Section eyebrow="存储" title="Google Drive 同步">
      {!status ? (
        <div className="text-sm text-ink-mute">正在读取…</div>
      ) : (
        <div className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className={`flex h-10 w-10 items-center justify-center rounded-full ${status.configured ? 'bg-moss/15 text-moss' : 'bg-linen text-ink-mute'}`}>
                <Icon name="cloud" className="h-5 w-5" />
              </span>
              <div>
                <div className="text-[15px] font-medium">{status.configured ? '已连接 Google Drive' : '没有连接网盘，文件存在服务器本地'}</div>
                <div className="text-xs text-ink-mute">
                  {status.configured
                    ? `新上传的文件放进网盘对应目录，浏览器只经过本站访问。上次同步上下文：${formatDateTime(status.lastSyncAt)}`
                    : '在服务器 .env 里填上 GOOGLE_DRIVE_* 四个变量并重启即可启用。'}
                </div>
              </div>
            </div>
            {status.configured && edit && (
              <button type="button" className="btn" onClick={() => void sync()} disabled={busy}>
                {busy ? '同步中…' : '立即同步'}
              </button>
            )}
          </div>
          {status.lastError && <div className="mt-4 rounded-lg bg-rust/10 px-3 py-2 text-xs text-rust">上次出错：{status.lastError}</div>}
        </div>
      )}
    </Section>
  );
}

function AgentInfo() {
  const { data } = useHub();
  const base = data.publicBaseUrl || window.location.origin;
  return (
    <Section eyebrow="Agent" title="本地助手怎么拿到最新资料">
      <p className="mb-4 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
        每次保存，服务器都会重新生成 <code className="rounded bg-linen px-1.5 py-0.5 text-[13px]">00-Agent同步上下文.md</code>
        （连了网盘也会推到网盘根目录）。本地助手带上 AGENT_API_TOKEN 就能拉取：
      </p>
      <pre className="overflow-x-auto rounded-2xl bg-ink p-4 text-[12.5px] leading-relaxed text-paper/90">
        {`curl -H "Authorization: Bearer $AGENT_API_TOKEN" \\
  "${base}/api/agent/context?format=markdown"

# 或者在 site 目录里：
HUB_URL=${base} AGENT_API_TOKEN=... npm run sync`}
      </pre>
    </Section>
  );
}

export function SettingsPage({ onLogout }: { onLogout: () => void }) {
  return (
    <div className="pt-4">
      <Shares />
      <Drive />
      <AgentInfo />
      <Section eyebrow="账号" title="退出">
        <button type="button" className="btn" onClick={onLogout}>
          退出登录
        </button>
      </Section>
    </div>
  );
}
