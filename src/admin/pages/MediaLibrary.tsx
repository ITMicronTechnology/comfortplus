import { useMemo, useState } from 'react';
import type { MediaItem } from '../../types';
import { api } from '../api';
import { useAdmin } from '../AdminContext';
import { collectImageUsage, fileNameOf, formatBytes } from '../media';
import { Empty, Grid, Icon, Modal, PageHeader, TextArea, TextInput, UploadButton, confirmAction, useUploads } from '../ui';

type Filter = 'all' | 'uploads' | 'used' | 'unused' | 'missing-alt';

interface Row {
  url: string;
  details: MediaItem | undefined;
  usage: string[];
  upload?: { size: number; modified: number };
}

function DetailsEditor({ row, onClose }: { row: Row; onClose: () => void }) {
  const { upsertMedia, toast } = useAdmin();
  const base: MediaItem = row.details ?? { url: row.url, title: fileNameOf(row.url).replace(/\.[^.]+$/, ''), alt: '', caption: '', tags: '', addedAt: Date.now() };
  const [m, setM] = useState<MediaItem>(base);
  const [dims, setDims] = useState('');

  return (
    <Modal
      title="Photo details"
      onClose={onClose}
      size="lg"
      footer={
        <>
          <span style={{ flex: 1 }} />
          <button type="button" className="a-btn" onClick={onClose}>Cancel</button>
          <button
            type="button"
            className="a-btn a-btn-primary"
            onClick={() => {
              upsertMedia(row.url, m);
              toast('Details updated — publish to make them live');
              onClose();
            }}
          >
            Save details
          </button>
        </>
      }
    >
      <div className="a-editor-split">
        <div>
          <div className="a-media-preview">
            <img src={row.url} alt="" onLoad={(e) => setDims(`${e.currentTarget.naturalWidth} × ${e.currentTarget.naturalHeight}px`)} />
          </div>
          <dl className="a-dl small">
            <dt>File</dt><dd>{fileNameOf(row.url)}</dd>
            <dt>Path</dt>
            <dd>
              <code>{row.url}</code>{' '}
              <button type="button" className="a-link" onClick={() => navigator.clipboard?.writeText(row.url).then(() => toast('Path copied'))}>Copy</button>
            </dd>
            {dims && (<><dt>Size</dt><dd>{dims}{row.upload && ` · ${formatBytes(row.upload.size)}`}</dd></>)}
            <dt>Used in</dt><dd>{row.usage.length ? row.usage.join(', ') : 'Not used on the site'}</dd>
          </dl>
        </div>
        <div>
          <Grid cols={1}>
            <TextInput label="Title" value={m.title} onChange={(v) => setM({ ...m, title: v })} hint="For your own reference in the library" />
            <TextInput label="Alt text" value={m.alt} onChange={(v) => setM({ ...m, alt: v })} hint="Describes the photo for screen readers and Google. Used on the website wherever this image appears." />
            <TextArea label="Caption / description" value={m.caption} onChange={(v) => setM({ ...m, caption: v })} rows={3} />
            <TextInput label="Tags" value={m.tags} onChange={(v) => setM({ ...m, tags: v })} placeholder="towels, bathroom, white" hint="Comma-separated, helps you search" />
          </Grid>
        </div>
      </div>
    </Modal>
  );
}

export default function MediaLibrary() {
  const { draft, toast, set } = useAdmin();
  const { files, refresh, loading } = useUploads();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [open, setOpen] = useState<Row | null>(null);

  const rows = useMemo<Row[]>(() => {
    const usage = collectImageUsage(draft);
    const details = new Map(draft.media.map((m) => [m.url, m]));
    const uploads = new Map(files.map((f) => [f.url, f]));
    const urls = new Set<string>([...uploads.keys(), ...details.keys(), ...usage.keys()]);
    return [...urls]
      .map((url) => ({ url, details: details.get(url), usage: usage.get(url) ?? [], upload: uploads.get(url) }))
      .sort((a, b) => (b.upload?.modified ?? b.details?.addedAt ?? 0) - (a.upload?.modified ?? a.details?.addedAt ?? 0));
  }, [draft, files]);

  const list = rows.filter((r) => {
    if (filter === 'uploads' && !r.upload) return false;
    if (filter === 'used' && !r.usage.length) return false;
    if (filter === 'unused' && r.usage.length) return false;
    if (filter === 'missing-alt' && r.details?.alt) return false;
    if (!q) return true;
    const hay = `${r.url} ${r.details?.title ?? ''} ${r.details?.alt ?? ''} ${r.details?.tags ?? ''} ${r.details?.caption ?? ''}`.toLowerCase();
    return hay.includes(q.toLowerCase());
  });

  async function remove(r: Row) {
    if (!r.upload) return;
    const msg = r.usage.length
      ? `This image is used in: ${r.usage.join(', ')}.\nDeleting the file will break those images. Delete anyway?`
      : 'Delete this image file permanently?';
    if (!confirmAction(msg)) return;
    try {
      await api(`/api/admin/uploads/${encodeURIComponent(fileNameOf(r.url))}`, { method: 'DELETE' });
      set('media', draft.media.filter((m) => m.url !== r.url));
      await refresh();
      toast('Image deleted');
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  }

  const FILTERS: { v: Filter; label: string }[] = [
    { v: 'all', label: `All (${rows.length})` },
    { v: 'uploads', label: `Uploaded (${files.length})` },
    { v: 'used', label: 'In use' },
    { v: 'unused', label: 'Unused' },
    { v: 'missing-alt', label: `Missing alt text (${rows.filter((r) => !r.details?.alt).length})` },
  ];

  return (
    <>
      <PageHeader
        title="Media library"
        subtitle="Every photo on the site. Upload new images and add titles, alt text, captions and tags."
        actions={<UploadButton className="a-btn a-btn-primary" label="Upload images" multiple onUploaded={() => refresh()} />}
      />

      <div className="a-toolbar">
        <div className="a-tabs">
          {FILTERS.map((f) => (
            <button key={f.v} type="button" className={filter === f.v ? 'on' : ''} onClick={() => setFilter(f.v)}>
              {f.label}
            </button>
          ))}
        </div>
        <div className="a-search">
          <Icon name="search" size={16} />
          <input placeholder="Search title, tag, alt text…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      {loading && !rows.length ? (
        <div className="a-loading">Loading…</div>
      ) : list.length ? (
        <div className="a-media-grid">
          {list.map((r) => (
            <div key={r.url} className="a-media-card">
              <button type="button" className="a-media-img" onClick={() => setOpen(r)}>
                <img src={r.url} alt={r.details?.alt ?? ''} loading="lazy" />
                {!r.details?.alt && <span className="a-media-flag">No alt text</span>}
              </button>
              <div className="a-media-meta">
                <strong title={r.details?.title || fileNameOf(r.url)}>{r.details?.title || fileNameOf(r.url)}</strong>
                <span className="a-sub">{r.usage.length ? `Used in ${r.usage.length} place${r.usage.length > 1 ? 's' : ''}` : 'Not used'}{r.upload && ` · ${formatBytes(r.upload.size)}`}</span>
              </div>
              <div className="a-media-actions">
                <button type="button" className="a-icon-btn" aria-label="Edit details" onClick={() => setOpen(r)}><Icon name="edit" size={16} /></button>
                <button type="button" className="a-icon-btn" aria-label="Copy path" onClick={() => navigator.clipboard?.writeText(r.url).then(() => toast('Path copied'))}><Icon name="copy" size={16} /></button>
                {r.upload && (
                  <button type="button" className="a-icon-btn danger" aria-label="Delete" onClick={() => remove(r)}><Icon name="trash" size={16} /></button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Empty title="No images found" text="Upload images, or change the filter." />
      )}

      {open && <DetailsEditor row={open} onClose={() => setOpen(null)} />}
    </>
  );
}
