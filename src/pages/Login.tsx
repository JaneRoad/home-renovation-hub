import { useState } from 'react';
import type { Role } from '../../shared/types';
import { api } from '../lib/api';

export function LoginPage({ onLogin }: { onLogin: (role: Role) => void }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(() =>
    new URLSearchParams(window.location.search).get('share') === 'invalid' ? '这个分享链接已经停用了，请联系获取新链接。' : null,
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
    <div className="flex min-h-[100svh] flex-col justify-between bg-paper px-6 pb-safe pt-[max(3rem,env(safe-area-inset-top))]">
      <div />
      <form onSubmit={submit} className="mx-auto w-full max-w-[360px] rounded-2xl border border-sand bg-white p-7 shadow-card">
        <div className="mb-3 h-[2px] w-7 bg-walnut" />
        <div className="eyebrow">家庭装修协同站</div>
        <h1 className="mt-1.5 text-[22px] font-semibold tracking-tight text-ink">装修需求与总控</h1>
        <p className="mt-1.5 text-[13.5px] text-ink-mute">请输入口令查看或编辑装修文档与资料。</p>
        <label className="mt-7 block">
          <span className="field-label">访问口令</span>
          <input
            className="field py-2.5 text-[16px] tracking-wider"
            type="password"
            autoComplete="current-password"
            autoFocus
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
        </label>
        {error && <p className="mt-2.5 text-[13px] text-rust">{error}</p>}
        <button type="submit" className="btn-dark mt-5 w-full py-2.5 text-[14px]" disabled={busy || !code.trim()}>
          {busy ? '正在进入…' : '进入'}
        </button>
        <p className="mt-5 text-[12px] leading-relaxed text-stone-500">设计师请直接打开分享链接，或输入受邀访客口令。</p>
      </form>
      <div className="pt-8 text-center text-[11.5px] text-stone-400">仅供家人和受邀设计师使用</div>
    </div>
  );
}
