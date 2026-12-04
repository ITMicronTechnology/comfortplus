import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { QuoteMap } from '../types';

const STORAGE_KEY = 'cp_quote';

function clampQty(n: number): number {
  if (Number.isNaN(n) || n < 1) n = 1;
  if (n > 9999) n = 9999;
  return Math.round(n);
}

function readStoredQuote(): QuoteMap {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (Array.isArray(raw)) {
      // migrate old array-only format
      const migrated: QuoteMap = {};
      raw.forEach((id: string) => { migrated[id] = 1; });
      return migrated;
    }
    return raw && typeof raw === 'object' ? raw : {};
  } catch {
    return {};
  }
}

interface QuoteContextValue {
  quote: QuoteMap;
  count: number;
  isInQuote: (code: string) => boolean;
  getQty: (code: string) => number;
  addToQuote: (code: string, qty?: number) => void;
  removeFromQuote: (code: string) => void;
  toggleQuote: (code: string, qty?: number) => boolean;
  setItemQty: (code: string, qty: number) => void;
  clearQuote: () => void;
}

const QuoteContext = createContext<QuoteContextValue | null>(null);

export function QuoteProvider({ children }: { children: ReactNode }) {
  const [quote, setQuote] = useState<QuoteMap>(() => readStoredQuote());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(quote));
    } catch {
      /* storage unavailable — ignore */
    }
  }, [quote]);

  const isInQuote = useCallback((code: string) => Object.prototype.hasOwnProperty.call(quote, code), [quote]);
  const getQty = useCallback((code: string) => quote[code] || 1, [quote]);

  const addToQuote = useCallback((code: string, qty: number = 1) => {
    setQuote((q) => ({ ...q, [code]: clampQty(qty) }));
  }, []);

  const removeFromQuote = useCallback((code: string) => {
    setQuote((q) => {
      const next = { ...q };
      delete next[code];
      return next;
    });
  }, []);

  const toggleQuote = useCallback((code: string, qty: number = 1): boolean => {
    let nowIn = false;
    setQuote((q) => {
      if (Object.prototype.hasOwnProperty.call(q, code)) {
        const next = { ...q };
        delete next[code];
        nowIn = false;
        return next;
      }
      nowIn = true;
      return { ...q, [code]: clampQty(qty) };
    });
    return nowIn;
  }, []);

  const setItemQty = useCallback((code: string, qty: number) => {
    setQuote((q) => {
      if (!Object.prototype.hasOwnProperty.call(q, code)) return q;
      return { ...q, [code]: clampQty(qty) };
    });
  }, []);

  const clearQuote = useCallback(() => setQuote({}), []);

  const count = useMemo(() => Object.keys(quote).length, [quote]);

  const value: QuoteContextValue = {
    quote, count, isInQuote, getQty, addToQuote, removeFromQuote, toggleQuote, setItemQty, clearQuote,
  };

  return <QuoteContext.Provider value={value}>{children}</QuoteContext.Provider>;
}

export function useQuote(): QuoteContextValue {
  const ctx = useContext(QuoteContext);
  if (!ctx) throw new Error('useQuote must be used within a QuoteProvider');
  return ctx;
}
