import { useCallback, useEffect, useRef, useState } from 'react';
import type { FamilyStateResponse, Role, SessionResponse } from '../shared/types';
import { HubProvider } from './hub';
import { api } from './lib/api';
import { navigate, usePath } from './lib/router';
import { LightboxProvider } from './components/Lightbox';
import { FamilyTopBar, GuestTopBar } from './components/TopBar';
import { LoginPage } from './pages/Login';
import { OverviewPage } from './pages/Overview';
import { ProgressPage } from './pages/Progress';
import { LibraryPage } from './pages/Library';
import { BriefPage } from './pages/Brief';
import { SettingsPage } from './pages/Settings';

function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex justify-center px-4 pb-safe">
      <div className="animate-fade mb-2 max-w-md rounded-full bg-ink px-4 py-2.5 text-center text-sm text-paper shadow-lg">{message}</div>
    </div>
  );
}

function Footer({ updatedAt, title }: { updatedAt?: string; title?: string }) {
  return (
    <footer className="mx-auto mt-10 max-w-6xl border-t border-sand px-5 py-8 pb-safe text-xs text-stone-400">
      {title || '家庭装修协同站'}
      {updatedAt && <span className="ml-2">内容更新于 {new Date(updatedAt).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false })}</span>}
    </footer>
  );
}

function FamilyShell({ onLogout, toast }: { onLogout: () => void; toast: (m: string) => void }) {
  const path = usePath();
  const [data, setData] = useState<FamilyStateResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api.get<FamilyStateResponse>('/api/state').then(setData).catch((e: Error) => setError(e.message));
  }, []);
  if (error) return <div className="py-24 text-center text-sm text-ink-mute">{error}</div>;
  if (!data) return <div className="py-24 text-center text-sm text-ink-mute">正在打开…</div>;

  const page =
    path === '/progress' ? (
      <ProgressPage />
    ) : path === '/files' ? (
      <LibraryPage />
    ) : path === '/brief' ? (
      <BriefPage preview onToast={toast} />
    ) : path === '/settings' ? (
      <SettingsPage onLogout={onLogout} />
    ) : (
      <OverviewPage />
    );

  return (
    <HubProvider initial={data} onToast={toast}>
      <FamilyTopBar path={path} />
      <main className="mx-auto max-w-6xl px-5">{page}</main>
      <Footer updatedAt={data.state.updatedAt} title={[data.state.house.name, data.state.house.area].filter(Boolean).join(' · ')} />
    </HubProvider>
  );
}

export function App() {
  const [session, setSession] = useState<SessionResponse | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const toast = useCallback((m: string) => {
    setToastMsg(m);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2600);
  }, []);

  const loadSession = useCallback(() => {
    api
      .get<SessionResponse>('/api/session')
      .then(setSession)
      .catch(() => setSession({ role: null, viaShare: false }));
  }, []);
  useEffect(loadSession, [loadSession]);

  const logout = useCallback(async () => {
    await api.post('/api/auth/logout').catch(() => undefined);
    setSession({ role: null, viaShare: false });
    navigate('/', true);
  }, []);

  const onLogin = useCallback((role: Role) => {
    if (role === 'designer') navigate('/brief', true);
    else if (window.location.search) navigate(window.location.pathname, true);
    loadSession();
  }, [loadSession]);

  let body: React.ReactNode;
  if (!session) body = <div className="py-32 text-center text-sm text-ink-mute">正在打开…</div>;
  else if (!session.role) body = <LoginPage onLogin={onLogin} />;
  else if (session.role === 'designer') {
    if (window.location.pathname !== '/brief') window.history.replaceState(null, '', '/brief');
    body = (
      <>
        <GuestTopBar
          right={
            session.viaShare ? null : (
              <button type="button" className="btn-ghost" onClick={() => void logout()}>
                退出
              </button>
            )
          }
        />
        <main className="mx-auto max-w-6xl px-5">
          <BriefPage onToast={toast} />
        </main>
        <Footer />
      </>
    );
  } else body = <FamilyShell onLogout={() => void logout()} toast={toast} />;

  return (
    <LightboxProvider>
      {body}
      <Toast message={toastMsg} />
    </LightboxProvider>
  );
}
