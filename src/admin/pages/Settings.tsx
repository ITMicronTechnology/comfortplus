import { useRef, useState, type FormEvent } from 'react';
import { api, setToken } from '../api';
import { useAdmin } from '../AdminContext';
import { DEFAULT_CONTENT } from '../../data/defaults';
import { Card, Grid, Icon, PageHeader, TextInput, confirmAction } from '../ui';

export default function Settings() {
  const { draft, replaceAll, toast, reload, setDefaultPassword } = useAdmin();
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function changePassword(e: FormEvent) {
    e.preventDefault();
    if (pw.next !== pw.confirm) return toast('New passwords do not match', 'error');
    setBusy(true);
    try {
      const r = await api<{ token: string }>('/api/admin/password', { method: 'POST', body: { current: pw.current, next: pw.next } });
      setToken(r.token);
      setPw({ current: '', next: '', confirm: '' });
      setDefaultPassword(false);
      toast('Password changed');
    } catch (err) {
      toast((err as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  }

  function exportBackup() {
    const blob = new Blob([JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), content: draft }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `comfortplus-site-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function importBackup(file: File | undefined) {
    if (!file) return;
    try {
      const json = JSON.parse(await file.text());
      const content = json.content ?? json;
      if (!content || typeof content !== 'object' || !Array.isArray(content.products)) throw new Error('This is not a Comfort+ backup file');
      replaceAll(content);
      toast('Backup loaded — review it, then Publish changes');
    } catch (e) {
      toast((e as Error).message, 'error');
    }
    if (fileRef.current) fileRef.current.value = '';
  }

  async function resetSite() {
    if (!confirmAction('Reset ALL website content to the original defaults? Your products, banners and text edits will be lost. (Uploaded images and visitor data are kept.)')) return;
    try {
      await api('/api/admin/site', { method: 'DELETE' });
      await reload();
      toast('Website content reset to defaults');
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  }

  async function clearAnalytics() {
    if (!confirmAction('Delete all visitor statistics? This cannot be undone.')) return;
    try {
      await api('/api/admin/analytics', { method: 'DELETE' });
      toast('Visitor statistics cleared');
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  }

  return (
    <>
      <PageHeader title="Settings" subtitle="Security, backups and data." />
      <div className="a-stack">
        <Card title="Change admin password">
          <form onSubmit={changePassword} className="a-narrow">
            <Grid cols={1}>
              <TextInput label="Current password" type="password" value={pw.current} onChange={(v) => setPw({ ...pw, current: v })} />
              <TextInput label="New password" type="password" value={pw.next} onChange={(v) => setPw({ ...pw, next: v })} hint="At least 8 characters" />
              <TextInput label="Confirm new password" type="password" value={pw.confirm} onChange={(v) => setPw({ ...pw, confirm: v })} />
            </Grid>
            <button type="submit" className="a-btn a-btn-primary" disabled={busy || !pw.current || pw.next.length < 8}>
              {busy ? 'Saving…' : 'Update password'}
            </button>
          </form>
        </Card>

        <Card title="Backup & restore" subtitle="Download all website content as one file, or load a previous backup">
          <div className="a-btn-row">
            <button type="button" className="a-btn" onClick={exportBackup}>
              <Icon name="download" size={16} /> Download backup
            </button>
            <button type="button" className="a-btn" onClick={() => fileRef.current?.click()}>
              <Icon name="upload" size={16} /> Load backup…
            </button>
            <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => importBackup(e.target.files?.[0])} />
          </div>
          <p className="a-muted small" style={{ marginTop: 10 }}>
            The backup includes text, products, categories, banners and photo details. Uploaded image files live in <code>server/data/uploads</code>.
          </p>
        </Card>

        <Card title="Danger zone" className="danger">
          <div className="a-danger-row">
            <div>
              <strong>Reset website content</strong>
              <p className="a-muted small">Go back to the original text, products and settings ({DEFAULT_CONTENT.products.length} products).</p>
            </div>
            <button type="button" className="a-btn a-btn-danger" onClick={resetSite}>Reset content</button>
          </div>
          <div className="a-danger-row">
            <div>
              <strong>Clear visitor statistics</strong>
              <p className="a-muted small">Removes all recorded page views. Quote requests are kept.</p>
            </div>
            <button type="button" className="a-btn a-btn-danger" onClick={clearAnalytics}>Clear statistics</button>
          </div>
        </Card>
      </div>
    </>
  );
}
