import { useCallback, useEffect, useRef, useState } from 'react';
import type { BriefResponse, FamilyStateResponse, Role, SectionKey, SessionResponse } from '../shared/types';
import { HubProvider, useHub } from './hub';
import { api } from './lib/api';
import { copyText } from './lib/format';
import { navigate, usePath } from './lib/router';
import { LightboxProvider } from './components/Lightbox';
import { DocTopBar } from './components/TopBar';
import { SidebarToc } from './components/SidebarToc';
import { SettingsDrawer } from './components/SettingsDrawer';
import { Icon } from './components/ui';
import { LoginPage } from './pages/Login';
import { DocumentPage } from './pages/DocumentPage';

function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="no-print pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex justify-center px-4 pb-safe">
      <div className="animate-fade mb-2 max-w-md rounded-full bg-ink px-4 py-2 text-center text-[13px] text-paper shadow-lg">{message}</div>
    </div>
  );
}

function CopySheet({ text, onClose }: { text: string; onClose: () => void }) {
  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4" role="dialog" aria-modal onClick={onClose}>
      <div className="w-full max-w-2xl rounded-2xl border border-sand bg-paper p-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-2.5 flex items-center justify-between gap-2 text-xs text-ink-mute">
          <span>当前浏览器限制自动复制，请长按全选下方文本手动复制</span>
          <button type="button" className="btn py-1 text-xs" onClick={onClose}>
            关闭
          </button>
        </div>
        <textarea readOnly value={text} className="field h-[52vh] resize-none text-[13px]" />
      </div>
    </div>
  );
}

function FamilyWorkspace({ onLogout, toast }: { onLogout: () => void; toast: (m: string) => void }) {
  const path = usePath();
  const { state, edit, setSection } = useHub();
  const [desktopToc, setDesktopToc] = useState(true);
  const [mobileToc, setMobileToc] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [designerPreview, setDesignerPreview] = useState(false);
  const [briefData, setBriefData] = useState<BriefResponse | null>(null);
  const [copySheetText, setCopySheetText] = useState<string | null>(null);

  useEffect(() => {
    if (path === '/settings') setSettingsOpen(true);
    else if (path === '/brief') setDesignerPreview(true);
    else if (path === '/progress') {
      requestAnimationFrame(() => document.getElementById('sec-todos')?.scrollIntoView({ behavior: 'smooth' }));
    } else if (path === '/files') {
      requestAnimationFrame(() => document.getElementById('sec-files')?.scrollIntoView({ behavior: 'smooth' }));
    }
  }, [path]);

  useEffect(() => {
    if (!designerPreview) return;
    api.get<BriefResponse>('/api/brief').then(setBriefData).catch(() => undefined);
  }, [designerPreview]);

  const handleToggleSidebar = () => {
    if (window.innerWidth >= 1024) setDesktopToc((v) => !v);
    else setMobileToc((v) => !v);
  };

  const handleCopyBrief = async () => {
    try {
      const res = await api.get<BriefResponse>('/api/brief');
      const ok = await copyText(res.text);
      if (ok) toast('纯文本需求书已复制，可直接发给设计师');
      else setCopySheetText(res.text);
    } catch {
      toast('获取需求文本失败，请稍后重试');
    }
  };

  const title = state.house.name || '家庭装修需求与总控';

  return (
    <div className="min-h-screen bg-paper">
      <DocTopBar
        title={title}
        canEdit={!designerPreview}
        onToggleSidebar={handleToggleSidebar}
        onCopyBrief={() => void handleCopyBrief()}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {designerPreview && (
        <div className="no-print border-b border-sand bg-ink px-4 py-2 text-center text-[13px] text-paper">
          <span>正在预览设计师只读视角（已隐藏预算分项、私密待办、私密文件与内部备忘）</span>
          <button
            type="button"
            className="ml-3 rounded-md bg-white/15 px-2.5 py-0.5 text-xs hover:bg-white/25"
            onClick={() => {
              setDesignerPreview(false);
              if (path === '/brief') navigate('/', true);
            }}
          >
            返回完整视图
          </button>
        </div>
      )}

      <div className="flex min-h-[calc(100vh-52px)]">
        <SidebarToc title={title} desktopOpen={desktopToc} mobileOpen={mobileToc} onCloseMobile={() => setMobileToc(false)} />
        <main className="min-w-0 flex-1">
          {designerPreview ? (
            briefData ? (
              <DocumentPage mode="designer" briefView={briefData.brief} />
            ) : (
              <div className="py-24 text-center text-sm text-ink-mute">正在加载设计师视图…</div>
            )
          ) : (
            <DocumentPage
              mode="family"
              edit={edit}
              familyState={state}
              onPatchSection={(k, v) => setSection(k as SectionKey, v as never)}
            />
          )}
        </main>
      </div>

      <SettingsDrawer
        open={settingsOpen}
        onClose={() => {
          setSettingsOpen(false);
          if (path === '/settings') navigate('/', true);
        }}
        onLogout={onLogout}
        onPreviewDesigner={() => setDesignerPreview(true)}
      />
      {copySheetText && <CopySheet text={copySheetText} onClose={() => setCopySheetText(null)} />}
    </div>
  );
}

function FamilyShell({ onLogout, toast }: { onLogout: () => void; toast: (m: string) => void }) {
  const [data, setData] = useState<FamilyStateResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api.get<FamilyStateResponse>('/api/state').then(setData).catch((e: Error) => setError(e.message));
  }, []);
  if (error) return <div className="py-24 text-center text-sm text-ink-mute">{error}</div>;
  if (!data) return <div className="py-24 text-center text-sm text-ink-mute">正在打开…</div>;

  return (
    <HubProvider initial={data} onToast={toast}>
      <FamilyWorkspace onLogout={onLogout} toast={toast} />
    </HubProvider>
  );
}

function DesignerShell({ viaShare, onLogout, toast }: { viaShare: boolean; onLogout: () => void; toast: (m: string) => void }) {
  const [data, setData] = useState<BriefResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [desktopToc, setDesktopToc] = useState(true);
  const [mobileToc, setMobileToc] = useState(false);
  const [copySheetText, setCopySheetText] = useState<string | null>(null);

  useEffect(() => {
    api.get<BriefResponse>('/api/brief').then(setData).catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <div className="py-24 text-center text-sm text-ink-mute">{error}</div>;
  if (!data) return <div className="py-24 text-center text-sm text-ink-mute">正在打开…</div>;

  const title = data.brief.house.name || '装修设计需求文档';

  const handleToggleSidebar = () => {
    if (window.innerWidth >= 1024) setDesktopToc((v) => !v);
    else setMobileToc((v) => !v);
  };

  const handleCopy = async () => {
    const ok = await copyText(data.text);
    if (ok) toast('纯文本需求书已复制');
    else setCopySheetText(data.text);
  };

  return (
    <div className="min-h-screen bg-paper">
      <DocTopBar
        title={title}
        canEdit={false}
        onToggleSidebar={handleToggleSidebar}
        onCopyBrief={() => void handleCopy()}
        rightExtra={
          viaShare ? null : (
            <button type="button" className="btn-ghost" onClick={onLogout}>
              <Icon name="lock" className="h-3.5 w-3.5" /> 退出
            </button>
          )
        }
      />
      <div className="flex min-h-[calc(100vh-52px)]">
        <SidebarToc title={title} desktopOpen={desktopToc} mobileOpen={mobileToc} onCloseMobile={() => setMobileToc(false)} />
        <main className="min-w-0 flex-1">
          <DocumentPage mode="designer" briefView={data.brief} />
        </main>
      </div>
      {copySheetText && <CopySheet text={copySheetText} onClose={() => setCopySheetText(null)} />}
    </div>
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

  const onLogin = useCallback(
    (role: Role) => {
      if (role === 'designer') navigate('/brief', true);
      else if (window.location.search) navigate(window.location.pathname, true);
      loadSession();
    },
    [loadSession],
  );

  let body: React.ReactNode;
  if (!session) body = <div className="py-32 text-center text-sm text-ink-mute">正在打开…</div>;
  else if (!session.role) body = <LoginPage onLogin={onLogin} />;
  else if (session.role === 'designer') {
    if (window.location.pathname !== '/brief') window.history.replaceState(null, '', '/brief');
    body = <DesignerShell viaShare={session.viaShare} onLogout={() => void logout()} toast={toast} />;
  } else {
    body = <FamilyShell onLogout={() => void logout()} toast={toast} />;
  }

  return (
    <LightboxProvider>
      {body}
      <Toast message={toastMsg} />
    </LightboxProvider>
  );
}
