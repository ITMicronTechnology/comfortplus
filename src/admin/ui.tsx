import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { api, uploadImage } from './api';
import { useAdmin } from './AdminContext';
import { collectImageUsage, fileNameOf } from './media';

/* ------------------------------------------------------------------ icons */

const ICONS: Record<string, string> = {
  dashboard: 'M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z',
  visitors: 'M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5C15 14.17 10.33 13 8 13zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z',
  leads: 'M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z',
  products: 'M20 6h-3V4c0-1.1-.9-2-2-2H9c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v11c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zM9 4h6v2H9V4z',
  categories: 'M4 4h7v7H4V4zm9 0h7v7h-7V4zM4 13h7v7H4v-7zm9 0h7v7h-7v-7z',
  promotions: 'M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z',
  media: 'M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z',
  pages: 'M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z',
  brand: 'M12 3a9 9 0 0 0 0 18c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8zm-5.5 9c-.83 0-1.5-.67-1.5-1.5S5.67 9 6.5 9 8 9.67 8 10.5 7.33 12 6.5 12zm3-4C8.67 8 8 7.33 8 6.5S8.67 5 9.5 5s1.5.67 1.5 1.5S10.33 8 9.5 8zm5 0c-.83 0-1.5-.67-1.5-1.5S13.67 5 14.5 5s1.5.67 1.5 1.5S15.33 8 14.5 8zm3 4c-.83 0-1.5-.67-1.5-1.5S16.67 9 17.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z',
  contact: 'M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z',
  settings: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z',
  external: 'M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z',
  logout: 'M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z',
  plus: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',
  edit: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
  trash: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
  copy: 'M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z',
  up: 'M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z',
  down: 'M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z',
  upload: 'M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z',
  close: 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
  search: 'M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
  menu: 'M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z',
  eye: 'M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z',
  download: 'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z',
  refresh: 'M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z',
  whatsapp: 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.4-.9-2.8-1.2-4.6-4.1-4.8-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.2.1.7-.1 1.3z',
  live: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  check: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
};

export function Icon({ name, size = 18 }: { name: keyof typeof ICONS | string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="a-icon">
      <path d={ICONS[name] ?? ICONS.dashboard} />
    </svg>
  );
}

/* ---------------------------------------------------------------- layout */

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="a-page-head">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="a-page-actions">{actions}</div>}
    </div>
  );
}

export function Card({ title, subtitle, actions, children, className = '', pad = true }: {
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  pad?: boolean;
}) {
  return (
    <div className={`a-card ${className}`}>
      {(title || actions) && (
        <header className="a-card-head">
          <div>
            {title && <h3>{title}</h3>}
            {subtitle && <p>{subtitle}</p>}
          </div>
          {actions && <div className="a-card-actions">{actions}</div>}
        </header>
      )}
      <div className={pad ? 'a-card-body' : ''}>{children}</div>
    </div>
  );
}

export function Empty({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="a-empty">
      <h4>{title}</h4>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}

/* ---------------------------------------------------------------- fields */

export function Field({ label, hint, children, wide }: { label: string; hint?: string; children: ReactNode; wide?: boolean }) {
  return (
    <label className={`a-field${wide ? ' wide' : ''}`}>
      <span className="a-label">{label}</span>
      {children}
      {hint && <span className="a-hint">{hint}</span>}
    </label>
  );
}

export function TextInput({ label, value, onChange, hint, placeholder, wide, type = 'text' }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  placeholder?: string;
  wide?: boolean;
  type?: string;
}) {
  return (
    <Field label={label} hint={hint} wide={wide}>
      <input className="a-input" type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function TextArea({ label, value, onChange, hint, rows = 3, wide = true }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  rows?: number;
  wide?: boolean;
}) {
  return (
    <Field label={label} hint={hint} wide={wide}>
      <textarea className="a-input" rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <div className="a-toggle-row">
      <button type="button" role="switch" aria-checked={checked} className={`a-switch${checked ? ' on' : ''}`} onClick={() => onChange(!checked)}>
        <span />
      </button>
      <div>
        <span className="a-toggle-label" onClick={() => onChange(!checked)}>{label}</span>
        {hint && <span className="a-hint">{hint}</span>}
      </div>
    </div>
  );
}

export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <Field label={label}>
      <div className="a-color">
        <input type="color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#000000'} onChange={(e) => onChange(e.target.value)} />
        <input className="a-input" value={value} onChange={(e) => onChange(e.target.value)} />
      </div>
    </Field>
  );
}

export function Grid({ children, cols = 2 }: { children: ReactNode; cols?: 1 | 2 | 3 }) {
  return <div className={`a-grid cols-${cols}`}>{children}</div>;
}

/* ----------------------------------------------------------------- modal */

export function Modal({ title, onClose, children, footer, size = 'md' }: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return createPortal(
    <div className="admin-root a-modal-backdrop" onMouseDown={onClose}>
      <div className={`a-modal ${size}`} role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()}>
        <header className="a-modal-head">
          <h3>{title}</h3>
          <button type="button" className="a-icon-btn" aria-label="Close" onClick={onClose}>
            <Icon name="close" />
          </button>
        </header>
        <div className="a-modal-body">{children}</div>
        {footer && <footer className="a-modal-foot">{footer}</footer>}
      </div>
    </div>,
    document.body,
  );
}

export function confirmAction(message: string) {
  return window.confirm(message);
}

/* ------------------------------------------------------------- images */

interface UploadedFile {
  name: string;
  url: string;
  size: number;
  modified: number;
}

export function useUploads() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [loading, setLoading] = useState(true);
  const refresh = async () => {
    setLoading(true);
    try {
      const r = await api<{ files: UploadedFile[] }>('/api/admin/uploads');
      setFiles(r.files);
    } catch {
      /* toast handled by caller */
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    refresh();
  }, []);
  return { files, loading, refresh };
}

/** Upload button that stores the file and registers it in the media library with details. */
export function UploadButton({ onUploaded, label = 'Upload', multiple = false, className = 'a-btn' }: {
  onUploaded: (url: string) => void;
  label?: string;
  multiple?: boolean;
  className?: string;
}) {
  const { toast, upsertMedia } = useAdmin();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function onFiles(list: FileList | null) {
    if (!list?.length) return;
    setBusy(true);
    for (const file of Array.from(list)) {
      try {
        const { url } = await uploadImage(file);
        const title = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
        upsertMedia(url, { title, alt: title, addedAt: Date.now() });
        onUploaded(url);
      } catch (e) {
        toast(`${file.name}: ${(e as Error).message}`, 'error');
      }
    }
    setBusy(false);
    if (ref.current) ref.current.value = '';
  }

  return (
    <>
      <button type="button" className={className} disabled={busy} onClick={() => ref.current?.click()}>
        <Icon name="upload" size={16} /> {busy ? 'Uploading…' : label}
      </button>
      <input ref={ref} type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" multiple={multiple} hidden onChange={(e) => onFiles(e.target.files)} />
    </>
  );
}

export function MediaPicker({ onPick, onClose }: { onPick: (url: string) => void; onClose: () => void }) {
  const { draft } = useAdmin();
  const { files } = useUploads();
  const [q, setQ] = useState('');

  const all = useMemo(() => {
    const usage = collectImageUsage(draft);
    const urls = new Set<string>([...files.map((f) => f.url), ...draft.media.map((m) => m.url), ...usage.keys()]);
    const details = new Map(draft.media.map((m) => [m.url, m]));
    return [...urls]
      .map((url) => ({ url, title: details.get(url)?.title || fileNameOf(url), tags: details.get(url)?.tags || '' }))
      .filter((x) => !q || `${x.title} ${x.url} ${x.tags}`.toLowerCase().includes(q.toLowerCase()));
  }, [draft, files, q]);

  return (
    <Modal
      title="Choose an image"
      onClose={onClose}
      size="lg"
      footer={
        <UploadButton
          className="a-btn a-btn-primary"
          label="Upload new image"
          onUploaded={(url) => {
            onPick(url);
            onClose();
          }}
        />
      }
    >
      <div className="a-search" style={{ marginBottom: 16 }}>
        <Icon name="search" size={16} />
        <input placeholder="Search by name, tag or path…" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
      </div>
      <div className="a-media-grid picker">
        {all.map((m) => (
          <button
            type="button"
            key={m.url}
            className="a-media-tile"
            onClick={() => {
              onPick(m.url);
              onClose();
            }}
          >
            <img src={m.url} alt="" loading="lazy" />
            <span>{m.title}</span>
          </button>
        ))}
      </div>
      {!all.length && <Empty title="No images found" />}
    </Modal>
  );
}

export function ImageField({ label, value, onChange, hint, compact }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  compact?: boolean;
}) {
  const [picking, setPicking] = useState(false);
  return (
    <div className={`a-field wide a-image-field${compact ? ' compact' : ''}`}>
      <span className="a-label">{label}</span>
      <div className="a-image-row">
        <div className="a-thumb">{value ? <img src={value} alt="" /> : <span>No image</span>}</div>
        <div className="a-image-controls">
          <input className="a-input" value={value} placeholder="/images/… or https://…" onChange={(e) => onChange(e.target.value)} />
          <div className="a-btn-row">
            <UploadButton onUploaded={onChange} />
            <button type="button" className="a-btn" onClick={() => setPicking(true)}>
              <Icon name="media" size={16} /> Library
            </button>
          </div>
        </div>
      </div>
      {hint && <span className="a-hint">{hint}</span>}
      {picking && <MediaPicker onPick={onChange} onClose={() => setPicking(false)} />}
    </div>
  );
}

/* ------------------------------------------------------- list helpers */

export function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function uid() {
  return Math.random().toString(36).slice(2, 10);
}

/* ------------------------------------------------------------- charts */

export function StatCard({ label, value, delta, hint, icon }: {
  label: string;
  value: string | number;
  delta?: number | null;
  hint?: string;
  icon?: string;
}) {
  return (
    <div className="a-stat">
      <div className="a-stat-top">
        <span className="a-stat-label">{label}</span>
        {icon && (
          <span className="a-stat-icon">
            <Icon name={icon} size={16} />
          </span>
        )}
      </div>
      <div className="a-stat-value">{value}</div>
      <div className="a-stat-foot">
        {delta !== undefined && delta !== null && Number.isFinite(delta) && (
          <span className={`a-delta ${delta >= 0 ? 'up' : 'down'}`}>
            {delta >= 0 ? '▲' : '▼'} {Math.abs(delta * 100).toFixed(0)}%
          </span>
        )}
        {hint && <span className="a-stat-hint">{hint}</span>}
      </div>
    </div>
  );
}

export function delta(now: number, before: number): number | null {
  if (!before) return null;
  return (now - before) / before;
}

export function AreaChart({ data, height = 240 }: { data: { date: string; pageviews: number; visitors: number }[]; height?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(800);
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = height;
  const P = { t: 16, r: 12, b: 28, l: 36 };
  const max = Math.max(4, ...data.map((d) => d.pageviews));
  const nice = Math.ceil(max / 4) * 4;
  const x = (i: number) => P.l + (data.length <= 1 ? 0 : (i / (data.length - 1)) * (W - P.l - P.r));
  const y = (v: number) => P.t + (1 - v / nice) * (H - P.t - P.b);
  const line = (key: 'pageviews' | 'visitors') => data.map((d, i) => `${i ? 'L' : 'M'}${x(i)},${y(d[key])}`).join(' ');
  const area = `${line('pageviews')} L${x(data.length - 1)},${y(0)} L${x(0)},${y(0)} Z`;
  const ticks = [0, 1, 2, 3, 4].map((i) => (nice / 4) * i);
  const labelEvery = Math.ceil(data.length / Math.max(3, Math.floor(W / 100)));
  const fmt = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

  return (
    <div className="a-chart" ref={boxRef}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ height: H }} onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id="a-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--a-ink)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--a-ink)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} className="a-gridline" />
            <text x={P.l - 8} y={y(t) + 4} textAnchor="end" className="a-axis">{t}</text>
          </g>
        ))}
        {data.map((d, i) =>
          i % labelEvery === 0 || (i === data.length - 1 && i % labelEvery >= labelEvery / 2) ? (
            <text key={d.date} x={x(i)} y={H - 8} textAnchor="middle" className="a-axis">{fmt(d.date)}</text>
          ) : null,
        )}
        <path d={area} fill="url(#a-area)" />
        <path d={line('pageviews')} className="a-line pv" />
        <path d={line('visitors')} className="a-line uv" />
        {data.map((d, i) => (
          <rect
            key={d.date}
            x={x(i) - (W - P.l - P.r) / Math.max(1, data.length - 1) / 2}
            y={P.t}
            width={(W - P.l - P.r) / Math.max(1, data.length - 1)}
            height={H - P.t - P.b}
            fill="transparent"
            onMouseEnter={() => setHover(i)}
          />
        ))}
        {hover !== null && data[hover] && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={P.t} y2={H - P.b} className="a-hover-line" />
            <circle cx={x(hover)} cy={y(data[hover].pageviews)} r={4.5} className="a-dot pv" />
            <circle cx={x(hover)} cy={y(data[hover].visitors)} r={4.5} className="a-dot uv" />
          </g>
        )}
      </svg>
      {hover !== null && data[hover] && (
        <div className="a-tooltip" style={{ left: `${(x(hover) / W) * 100}%` }}>
          <strong>{fmt(data[hover].date)}</strong>
          <span><i className="pv" /> {data[hover].pageviews} page views</span>
          <span><i className="uv" /> {data[hover].visitors} visitors</span>
        </div>
      )}
      <div className="a-legend">
        <span><i className="pv" /> Page views</span>
        <span><i className="uv" /> Unique visitors</span>
      </div>
    </div>
  );
}

export function BarList({ items, empty = 'No data yet', format }: { items: { name: string; count: number }[]; empty?: string; format?: (n: string) => string }) {
  const max = Math.max(1, ...items.map((i) => i.count));
  const total = items.reduce((s, i) => s + i.count, 0) || 1;
  if (!items.length) return <p className="a-muted">{empty}</p>;
  return (
    <ul className="a-barlist">
      {items.map((i) => (
        <li key={i.name}>
          <div className="a-bar" style={{ width: `${(i.count / max) * 100}%` }} />
          <span className="a-bar-name">{format ? format(i.name) : i.name}</span>
          <span className="a-bar-val">
            {i.count} <em>{Math.round((i.count / total) * 100)}%</em>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function HourChart({ hours }: { hours: number[] }) {
  const max = Math.max(1, ...hours);
  return (
    <div className="a-hours">
      {hours.map((h, i) => (
        <div key={i} className="a-hour" title={`${String(i).padStart(2, '0')}:00 — ${h} views`}>
          <div className="a-hour-bar" style={{ height: `${Math.max(3, (h / max) * 100)}%`, opacity: h ? 1 : 0.35 }} />
          {i % 3 === 0 && <span>{String(i).padStart(2, '0')}</span>}
        </div>
      ))}
    </div>
  );
}

export function timeAgo(t: number) {
  const s = Math.round((Date.now() - t) / 1000);
  if (s < 60) return 'just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d}d ago`;
  return new Date(t).toLocaleDateString();
}

export function prettyPath(p: string) {
  const [path, qs] = p.split('?');
  const names: Record<string, string> = { '/': 'Home', '/products': 'Products', '/about': 'About', '/contact': 'Contact' };
  const base = names[path] ?? path;
  if (!qs) return base;
  const params = new URLSearchParams(qs);
  if (params.get('cat')) return `${base} · ${params.get('cat')}`;
  if (params.get('search')) return `${base} · search "${params.get('search')}"`;
  return `${base}?${qs}`;
}
