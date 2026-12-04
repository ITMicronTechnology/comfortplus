import { useEffect, useMemo, useState } from 'react';
import { api, type Lead } from '../api';
import { useAdmin } from '../AdminContext';
import { Card, Empty, Icon, Modal, PageHeader, confirmAction, timeAgo } from '../ui';

const STATUSES: Lead['status'][] = ['new', 'contacted', 'quoted', 'won', 'lost'];

function toCsv(leads: Lead[]) {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const head = ['Date', 'Status', 'Name', 'Property', 'Email', 'Phone', 'Rooms', 'Category', 'Items', 'Notes', 'Admin note'];
  const rows = leads.map((l) => [
    new Date(l.createdAt).toISOString(),
    l.status,
    l.name,
    l.property,
    l.email,
    l.phone,
    l.rooms,
    l.category,
    l.items.map((i) => `${i.name} x ${i.qty}`).join('; '),
    l.notes,
    l.adminNote,
  ]);
  return [head, ...rows].map((r) => r.map(esc).join(',')).join('\n');
}

export default function Leads() {
  const { toast, draft } = useAdmin();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | Lead['status']>('all');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<Lead | null>(null);

  async function load() {
    try {
      const r = await api<{ leads: Lead[] }>('/api/admin/leads');
      setLeads(r.leads);
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const list = useMemo(
    () =>
      leads.filter(
        (l) =>
          (filter === 'all' || l.status === filter) &&
          (!q || `${l.name} ${l.property} ${l.email} ${l.phone}`.toLowerCase().includes(q.toLowerCase())),
      ),
    [leads, filter, q],
  );

  async function update(lead: Lead, body: Partial<Pick<Lead, 'status' | 'adminNote'>>) {
    try {
      const r = await api<{ lead: Lead }>(`/api/admin/leads/${lead.id}`, { method: 'PATCH', body });
      setLeads((ls) => ls.map((l) => (l.id === lead.id ? r.lead : l)));
      setOpen((o) => (o?.id === lead.id ? r.lead : o));
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  }

  async function remove(lead: Lead) {
    if (!confirmAction(`Delete the request from ${lead.name}? This cannot be undone.`)) return;
    try {
      await api(`/api/admin/leads/${lead.id}`, { method: 'DELETE' });
      setLeads((ls) => ls.filter((l) => l.id !== lead.id));
      setOpen(null);
      toast('Request deleted');
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  }

  function exportCsv() {
    const blob = new Blob([toCsv(list)], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `comfortplus-quote-requests-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: leads.length };
    for (const l of leads) c[l.status] = (c[l.status] || 0) + 1;
    return c;
  }, [leads]);

  const wa = (phone: string) => phone.replace(/[^0-9]/g, '');

  return (
    <>
      <PageHeader
        title="Quote requests"
        subtitle="Every quote form submitted on the website. Track each one from first contact to won."
        actions={
          <button type="button" className="a-btn" onClick={exportCsv} disabled={!list.length}>
            <Icon name="download" size={16} /> Export CSV
          </button>
        }
      />

      <div className="a-toolbar">
        <div className="a-tabs">
          {(['all', ...STATUSES] as const).map((s) => (
            <button key={s} type="button" className={filter === s ? 'on' : ''} onClick={() => setFilter(s)}>
              {s === 'all' ? 'All' : s[0].toUpperCase() + s.slice(1)} <em>{counts[s] ?? 0}</em>
            </button>
          ))}
        </div>
        <div className="a-search">
          <Icon name="search" size={16} />
          <input placeholder="Search name, property, email…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      <Card pad={false}>
        {loading ? (
          <div className="a-loading">Loading…</div>
        ) : list.length ? (
          <div className="a-table-scroll">
            <table className="a-table hover">
              <thead>
                <tr>
                  <th>Contact</th>
                  <th>Property</th>
                  <th>Category</th>
                  <th className="num">Items</th>
                  <th>Status</th>
                  <th>Received</th>
                </tr>
              </thead>
              <tbody>
                {list.map((l) => (
                  <tr key={l.id} onClick={() => setOpen(l)} className="clickable">
                    <td>
                      <strong>{l.name}</strong>
                      <div className="a-sub">{l.email}{l.phone && ` · ${l.phone}`}</div>
                    </td>
                    <td>{l.property}{l.rooms && <div className="a-sub">{l.rooms} rooms</div>}</td>
                    <td>{l.category}</td>
                    <td className="num">{l.items.length}</td>
                    <td><span className={`a-pill s-${l.status}`}>{l.status}</span></td>
                    <td className="a-muted" title={new Date(l.createdAt).toLocaleString()}>{timeAgo(l.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title="No quote requests here" text={leads.length ? 'Try another filter.' : 'Requests appear here as soon as a visitor submits the quote form.'} />
        )}
      </Card>

      {open && (
        <Modal
          title={`Request from ${open.name}`}
          onClose={() => setOpen(null)}
          size="lg"
          footer={
            <>
              <button type="button" className="a-btn a-btn-danger" onClick={() => remove(open)}>
                <Icon name="trash" size={16} /> Delete
              </button>
              <span style={{ flex: 1 }} />
              {open.phone && (
                <a className="a-btn" href={`https://wa.me/${wa(open.phone)}`} target="_blank" rel="noopener noreferrer">
                  <Icon name="whatsapp" size={16} /> WhatsApp
                </a>
              )}
              <a className="a-btn a-btn-primary" href={`mailto:${open.email}?subject=${encodeURIComponent(`Your ${draft.brand.siteName} quote`)}`}>
                <Icon name="leads" size={16} /> Email
              </a>
            </>
          }
        >
          <div className="a-lead">
            <dl className="a-dl">
              <dt>Property</dt><dd>{open.property || '—'}</dd>
              <dt>Email</dt><dd><a href={`mailto:${open.email}`}>{open.email}</a></dd>
              <dt>Phone</dt><dd>{open.phone ? <a href={`tel:${open.phone}`}>{open.phone}</a> : '—'}</dd>
              <dt>Rooms</dt><dd>{open.rooms || '—'}</dd>
              <dt>Category</dt><dd>{open.category || '—'}</dd>
              <dt>Received</dt><dd>{new Date(open.createdAt).toLocaleString()}</dd>
            </dl>

            <h4 className="a-h4">Items requested</h4>
            {open.items.length ? (
              <table className="a-table compact">
                <tbody>
                  {open.items.map((i, idx) => (
                    <tr key={idx}>
                      <td>{i.name}</td>
                      <td className="num"><strong>× {i.qty}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="a-muted">No specific items — general enquiry.</p>
            )}

            {open.notes && (
              <>
                <h4 className="a-h4">Customer notes</h4>
                <p className="a-quote">{open.notes}</p>
              </>
            )}

            <h4 className="a-h4">Status</h4>
            <div className="a-tabs">
              {STATUSES.map((s) => (
                <button key={s} type="button" className={open.status === s ? 'on' : ''} onClick={() => update(open, { status: s })}>
                  {s[0].toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>

            <h4 className="a-h4">Internal note</h4>
            <textarea
              className="a-input"
              rows={3}
              defaultValue={open.adminNote}
              placeholder="Only visible to admins — e.g. price sent, follow-up date…"
              onBlur={(e) => e.target.value !== open.adminNote && update(open, { adminNote: e.target.value })}
            />
          </div>
        </Modal>
      )}
    </>
  );
}
