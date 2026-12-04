import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Promotion, PromoPlacement, SiteContent } from '../types';
import { DEFAULT_CONTENT, normalizeContent } from '../data/defaults';
import { shade } from '../utils/color';

const CACHE_KEY = 'cp_site_cache';

function readCache(): SiteContent | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? normalizeContent(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function applyTheme(theme: SiteContent['theme'], target: HTMLElement = document.documentElement) {
  const s = target.style;
  s.setProperty('--ink', theme.ink);
  s.setProperty('--ink-2', shade(theme.ink, -0.22));
  s.setProperty('--brass', theme.brass);
  s.setProperty('--brass-lt', shade(theme.brass, 0.32));
  s.setProperty('--linen', theme.linen);
  s.setProperty('--linen-2', shade(theme.linen, -0.05));
  s.setProperty('--paper', theme.paper);
  s.setProperty('--charcoal', theme.charcoal);
}

function setMeta(selector: string, attr: string, value: string) {
  const el = document.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

export function isPromoLive(p: Promotion, now = new Date()) {
  if (!p.enabled) return false;
  const today = now.toISOString().slice(0, 10);
  if (p.startDate && today < p.startDate) return false;
  if (p.endDate && today > p.endDate) return false;
  return true;
}

interface SiteContextValue {
  content: SiteContent;
  /** Alt text for an image: media-library details first, then the given fallback. */
  alt: (url: string, fallback: string) => string;
  promos: (placement: PromoPlacement) => Promotion[];
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ children, override }: { children: ReactNode; override?: SiteContent }) {
  const [loaded, setLoaded] = useState<SiteContent>(() => readCache() ?? DEFAULT_CONTENT);
  const content = override ?? loaded;

  useEffect(() => {
    if (override) return;
    let cancelled = false;
    fetch('/api/site')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        const next = data.content ? normalizeContent(data.content) : DEFAULT_CONTENT;
        setLoaded(next);
        try {
          if (data.content) localStorage.setItem(CACHE_KEY, JSON.stringify(data.content));
          else localStorage.removeItem(CACHE_KEY);
        } catch {
          /* storage full / disabled */
        }
      })
      .catch(() => {
        /* API unavailable (static hosting) — keep defaults */
      });
    return () => {
      cancelled = true;
    };
  }, [override]);

  useEffect(() => {
    if (override) return;
    applyTheme(content.theme);
    document.title = content.seo.title;
    setMeta('meta[name="description"]', 'content', content.seo.description);
    setMeta('link[rel="icon"]', 'href', content.brand.favicon);
  }, [content, override]);

  const altMap = useMemo(() => new Map(content.media.map((m) => [m.url, m.alt])), [content.media]);
  const alt = useCallback((url: string, fallback: string) => altMap.get(url) || fallback, [altMap]);
  const promos = useCallback(
    (placement: PromoPlacement) => content.promotions.filter((p) => p.placement === placement && isPromoLive(p)),
    [content.promotions],
  );

  const value = useMemo(() => ({ content, alt, promos }), [content, alt, promos]);
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used within a SiteProvider');
  return ctx;
}
