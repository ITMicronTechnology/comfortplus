import { useCallback, useEffect, useState } from 'react';
import { api, type Analytics } from './api';

export function useAnalytics(days: number, refreshMs = 30_000) {
  const [data, setData] = useState<Analytics | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const tz = new Date().getTimezoneOffset();
      setData(await api<Analytics>(`/api/admin/analytics?days=${days}&tz=${tz}`));
      setError('');
    } catch (e) {
      setError((e as Error).message);
    }
  }, [days]);

  useEffect(() => {
    load();
    const t = window.setInterval(load, refreshMs);
    return () => window.clearInterval(t);
  }, [load, refreshMs]);

  return { data, error, reload: load };
}
