const TOKEN_KEY = 'cp_admin_token';

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(fn: (() => void) | null) {
  onUnauthorized = fn;
}

export async function api<T = unknown>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = getToken();
  let res: Response;
  try {
    res = await fetch(path, {
      method: options.method ?? 'GET',
      headers: {
        ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Is it running?');
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && !path.endsWith('/login')) onUnauthorized?.();
    throw new ApiError(res.status, data?.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

export async function uploadImage(file: File): Promise<{ url: string; name: string }> {
  if (file.size > 10 * 1024 * 1024) throw new ApiError(413, 'Images must be under 10 MB');
  const data = await fileToDataUrl(file);
  return api('/api/admin/upload', { method: 'POST', body: { name: file.name, data } });
}

/* ---- shared response types ---- */

export interface Lead {
  id: string;
  createdAt: number;
  status: 'new' | 'contacted' | 'quoted' | 'won' | 'lost';
  name: string;
  property: string;
  email: string;
  phone: string;
  rooms: string;
  category: string;
  notes: string;
  items: { name: string; qty: number }[];
  adminNote: string;
}

export interface Named {
  name: string;
  count: number;
}

export interface PeriodStats {
  pageviews: number;
  visitors: number;
  sessions: number;
  pagesPerSession: number;
  bounceRate: number;
}

export interface Analytics {
  range: { days: number; start: number; end: number };
  totals: PeriodStats & { newVisitors: number; returningVisitors: number };
  previous: PeriodStats;
  series: { date: string; pageviews: number; visitors: number }[];
  hours: number[];
  topPages: { path: string; views: number; visitors: number }[];
  referrers: Named[];
  devices: Named[];
  browsers: Named[];
  os: Named[];
  events: Named[];
  live: { path: string; device: string; t: number }[];
  recent: { t: number; path: string; ref: string; device: string; browser: string; os: string; visitor: string }[];
  leads: { total: number; open: number };
}
