import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { MediaItem, SiteContent } from '../types';
import { DEFAULT_CONTENT, normalizeContent } from '../data/defaults';
import { api } from './api';

interface Toast {
  id: number;
  kind: 'ok' | 'error';
  text: string;
}

interface AdminContextValue {
  draft: SiteContent;
  published: SiteContent;
  loading: boolean;
  dirty: boolean;
  saving: boolean;
  updatedAt: number | null;
  isDefaultPassword: boolean;
  setDefaultPassword: (v: boolean) => void;
  set: <K extends keyof SiteContent>(key: K, value: SiteContent[K]) => void;
  patch: <K extends keyof SiteContent>(key: K, value: Partial<SiteContent[K]>) => void;
  replaceAll: (content: SiteContent) => void;
  upsertMedia: (url: string, details: Partial<MediaItem>) => void;
  publish: () => Promise<void>;
  discard: () => void;
  reload: () => Promise<void>;
  toast: (text: string, kind?: 'ok' | 'error') => void;
  toasts: Toast[];
  logout: () => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({
  children,
  onLogout,
  initialDefaultPassword,
}: {
  children: ReactNode;
  onLogout: () => void;
  initialDefaultPassword: boolean;
}) {
  const [published, setPublished] = useState<SiteContent>(DEFAULT_CONTENT);
  const [draft, setDraft] = useState<SiteContent>(DEFAULT_CONTENT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isDefaultPassword, setDefaultPassword] = useState(initialDefaultPassword);
  const toastId = useRef(0);

  const toast = useCallback((text: string, kind: 'ok' | 'error' = 'ok') => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, kind, text }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api<{ content: unknown; updatedAt: number | null }>('/api/admin/site');
      const c = data.content ? normalizeContent(data.content) : DEFAULT_CONTENT;
      setPublished(c);
      setDraft(c);
      setUpdatedAt(data.updatedAt);
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    reload();
  }, [reload]);

  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(published), [draft, published]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const set = useCallback(<K extends keyof SiteContent>(key: K, value: SiteContent[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
  }, []);

  const patch = useCallback(<K extends keyof SiteContent>(key: K, value: Partial<SiteContent[K]>) => {
    setDraft((d) => ({ ...d, [key]: { ...(d[key] as object), ...value } }));
  }, []);

  const upsertMedia = useCallback((url: string, details: Partial<MediaItem>) => {
    setDraft((d) => {
      const idx = d.media.findIndex((m) => m.url === url);
      const media = [...d.media];
      if (idx >= 0) media[idx] = { ...media[idx], ...details };
      else media.unshift({ url, title: '', alt: '', caption: '', tags: '', addedAt: Date.now(), ...details });
      return { ...d, media };
    });
  }, []);

  const publish = useCallback(async () => {
    setSaving(true);
    try {
      const res = await api<{ updatedAt: number }>('/api/admin/site', { method: 'PUT', body: { content: draft } });
      setPublished(draft);
      setUpdatedAt(res.updatedAt);
      toast('Changes published to the live site');
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  }, [draft, toast]);

  const discard = useCallback(() => setDraft(published), [published]);
  const replaceAll = useCallback((c: SiteContent) => setDraft(normalizeContent(c)), []);

  const value: AdminContextValue = {
    draft,
    published,
    loading,
    dirty,
    saving,
    updatedAt,
    isDefaultPassword,
    setDefaultPassword,
    set,
    patch,
    replaceAll,
    upsertMedia,
    publish,
    discard,
    reload,
    toast,
    toasts,
    logout: onLogout,
  };

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used inside AdminProvider');
  return ctx;
}
