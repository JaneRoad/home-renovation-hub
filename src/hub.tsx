import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { FamilyStateResponse, SectionKey } from '../shared/types';
import { api } from './lib/api';

export type FamilyState = FamilyStateResponse['state'];
export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

interface HubContextValue {
  data: FamilyStateResponse;
  state: FamilyState;
  edit: boolean;
  setEdit: (v: boolean) => void;
  status: SaveStatus;
  savedAt: string | null;
  error: string | null;
  setSection: <K extends SectionKey>(key: K, value: FamilyState[K]) => void;
  mutate: (fn: (s: FamilyState) => FamilyState) => void;
  run: <T>(p: Promise<T>) => Promise<T>;
  reload: () => Promise<void>;
  toast: (msg: string) => void;
}

const HubContext = createContext<HubContextValue | null>(null);

export function useHub(): HubContextValue {
  const v = useContext(HubContext);
  if (!v) throw new Error('useHub 只能在 HubProvider 里用');
  return v;
}

/** 只要求家人身份的组件外，阅读页也可以拿到 toast */
export function useOptionalHub(): HubContextValue | null {
  return useContext(HubContext);
}

const SAVE_DELAY = 700;

export function HubProvider({ initial, children, onToast }: { initial: FamilyStateResponse; children: ReactNode; onToast: (m: string) => void }) {
  const [data, setData] = useState(initial);
  const [edit, setEditRaw] = useState(false);
  const [status, setStatus] = useState<SaveStatus>('idle');
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pending = useRef(new Map<SectionKey, unknown>());
  const timer = useRef<number | null>(null);
  const inflight = useRef(0);

  const flush = useCallback(async () => {
    if (timer.current) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
    if (pending.current.size === 0) return;
    const patch = Object.fromEntries(pending.current);
    pending.current.clear();
    inflight.current += 1;
    setStatus('saving');
    try {
      const res = await api.patch<FamilyStateResponse>('/api/state', patch);
      setData((d) => ({ ...d, state: { ...d.state, updatedAt: res.state.updatedAt } }));
      setSavedAt(res.state.updatedAt);
      setError(null);
      if (inflight.current === 1) setStatus('saved');
    } catch (err) {
      // 失败的改动放回队列，下次一起重试
      for (const [k, v] of Object.entries(patch)) if (!pending.current.has(k as SectionKey)) pending.current.set(k as SectionKey, v);
      setError(err instanceof Error ? err.message : '保存失败');
      setStatus('error');
    } finally {
      inflight.current -= 1;
    }
  }, []);

  const setSection = useCallback(
    <K extends SectionKey>(key: K, value: FamilyState[K]) => {
      setData((d) => ({ ...d, state: { ...d.state, [key]: value } }));
      pending.current.set(key, value);
      setStatus('saving');
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => void flush(), SAVE_DELAY);
    },
    [flush],
  );

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') void flush();
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onHide);
    };
  }, [flush]);

  const mutate = useCallback((fn: (s: FamilyState) => FamilyState) => {
    setData((d) => ({ ...d, state: fn(d.state) }));
  }, []);

  const run = useCallback(async <T,>(p: Promise<T>): Promise<T> => {
    setStatus('saving');
    try {
      const r = await p;
      setStatus('saved');
      setSavedAt(new Date().toISOString());
      setError(null);
      return r;
    } catch (err) {
      setStatus('error');
      const msg = err instanceof Error ? err.message : '操作失败';
      setError(msg);
      onToast(msg);
      throw err;
    }
  }, [onToast]);

  const reload = useCallback(async () => {
    await flush();
    const res = await api.get<FamilyStateResponse>('/api/state');
    setData(res);
  }, [flush]);

  const setEdit = useCallback(
    (v: boolean) => {
      if (!v) void flush();
      setEditRaw(v);
    },
    [flush],
  );

  const value = useMemo<HubContextValue>(
    () => ({ data, state: data.state, edit, setEdit, status, savedAt, error, setSection, mutate, run, reload, toast: onToast }),
    [data, edit, setEdit, status, savedAt, error, setSection, mutate, run, reload, onToast],
  );
  return <HubContext.Provider value={value}>{children}</HubContext.Provider>;
}
