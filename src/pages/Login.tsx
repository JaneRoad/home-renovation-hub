import { useState } from 'react';
import type { Role } from '../../shared/types';
import { api } from '../lib/api';

export function LoginPage({ onLogin }: { onLogin: (role: Role) => void }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(() =>
    new URLSearchParams(window.location.search).get('share') === 'invalid' ? '这个分享链接已经停用了，请找我们要一个新的。' : null,
  );
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const r = await api.post<{ role: Role }>('/api/auth/login', { passcode: code.trim() });
      onLogin(r.role);
    } catch (err) {
      setError(err instanceof Error ? err.message : '登录失败');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-[100svh] flex-col justify-between px-6 pb-safe pt-[max(3rem,env(safe-area-inset-top))]">
      <div />
      <form onSubmit={submit} className="mx-auto w-full max-w-sm">
        <div className="eyebrow mb-3">家庭装修协同站</div>
        <h1 className="display text-[38px] leading-tight">我们的新家</h1>
        <p className="mt-2 text-[15px] text-ink-mute">装修资料、进度和需求包都在这里。</p>
        <label className="mt-10 block">
          <span className="field-label">口令</span>
          <input
            className="field py-3 text-[17px] tracking-wider"
            type="password"
            autoComplete="current-password"
            autoFocus
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
        </label>
        {error && <p className="mt-3 text-sm text-rust">{error}</p>}
        <button type="submit" className="btn-dark mt-6 w-full py-3 text-[15px]" disabled={busy || !code.trim()}>
          {busy ? '正在进入…' : '进入'}
        </button>
        <p className="mt-6 text-xs leading-relaxed text-stone-400">设计师请直接打开我们发的链接，或者输入访客口令。</p>
      </form>
      <div className="pt-10 text-center text-[11px] text-stone-400">仅供家人和受邀设计师使用</div>
    </div>
  );
}
