import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, type Lead } from '../api';
import { useAdmin } from '../AdminContext';
import { useAnalytics } from '../useAnalytics';
import { AreaChart, BarList, Card, Empty, Icon, PageHeader, StatCard, delta, prettyPath, timeAgo } from '../ui';
import { isPromoLive } from '../../context/SiteContext';

export default function Dashboard() {
  const { draft } = useAdmin();
  const { data } = useAnalytics(30);
  const [leads, setLeads] = useState<Lead[]>([]);

  useEffect(() => {
    api<{ leads: Lead[] }>('/api/admin/leads').then((r) => setLeads(r.leads)).catch(() => {});
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const t = data?.totals;
  const livePromos = draft.promotions.filter((p) => isPromoLive(p)).length;
  const visibleProducts = draft.products.filter((p) => !p.hidden).length;
  const openLeads = leads.filter((l) => l.status === 'new').length;

  return (
    <>
      <PageHeader
        title={`${greeting}.`}
        subtitle="Here's how Comfort+ is doing over the last 30 days."
        actions={
          <>
            <Link className="a-btn" to="/admin/promotions">
              <Icon name="plus" size={16} /> New banner
            </Link>
            <Link className="a-btn a-btn-primary" to="/admin/products">
              <Icon name="plus" size={16} /> Add product
            </Link>
          </>
        }
      />

      <div className="a-stats">
        <StatCard label="Visitors" icon="visitors" value={t ? t.visitors.toLocaleString() : '—'} delta={data ? delta(t!.visitors, data.previous.visitors) : undefined} hint="vs previous 30 days" />
        <StatCard label="Page views" icon="eye" value={t ? t.pageviews.toLocaleString() : '—'} delta={data ? delta(t!.pageviews, data.previous.pageviews) : undefined} hint="vs previous 30 days" />
        <StatCard label="Quote requests" icon="leads" value={data ? data.leads.total : '—'} hint={`${openLeads} awaiting reply`} />
        <StatCard label="Live now" icon="live" value={data ? data.live.length : '—'} hint="active in last 5 min" />
      </div>

      <div className="a-cols">
        <Card title="Traffic" subtitle="Daily page views and unique visitors" actions={<Link to="/admin/visitors" className="a-link">Full report →</Link>} className="span-2">
          {data ? <AreaChart data={data.series} /> : <div className="a-skeleton" style={{ height: 240 }} />}
        </Card>

        <Card title="Top pages">
          <BarList items={(data?.topPages ?? []).slice(0, 6).map((p) => ({ name: p.path, count: p.views }))} format={prettyPath} />
        </Card>
        <Card title="Where visitors come from">
          <BarList items={(data?.referrers ?? []).slice(0, 6)} />
        </Card>

        <Card title="Latest quote requests" actions={<Link to="/admin/leads" className="a-link">All requests →</Link>} className="span-2" pad={false}>
          {leads.length ? (
            <table className="a-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Property</th>
                  <th>Items</th>
                  <th>Status</th>
                  <th>Received</th>
                </tr>
              </thead>
              <tbody>
                {leads.slice(0, 5).map((l) => (
                  <tr key={l.id}>
                    <td><strong>{l.name}</strong><div className="a-sub">{l.email}</div></td>
                    <td>{l.property}</td>
                    <td>{l.items.length}</td>
                    <td><span className={`a-pill s-${l.status}`}>{l.status}</span></td>
                    <td className="a-muted">{timeAgo(l.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <Empty title="No quote requests yet" text="When a visitor sends the quote form, it will appear here as well as on WhatsApp." />
          )}
        </Card>

        <Card title="Site at a glance">
          <ul className="a-glance">
            <li><span>Products listed</span><strong>{visibleProducts}</strong></li>
            <li><span>Categories</span><strong>{draft.categories.length}</strong></li>
            <li><span>Live banners & offers</span><strong>{livePromos}</strong></li>
            <li><span>Discounted products</span><strong>{draft.products.filter((p) => p.discount).length}</strong></li>
            <li><span>Images with details</span><strong>{draft.media.filter((m) => m.alt).length}</strong></li>
          </ul>
        </Card>
        <Card title="Engagement">
          <ul className="a-glance">
            <li><span>WhatsApp clicks</span><strong>{data?.events.find((e) => e.name === 'whatsapp_click')?.count ?? 0}</strong></li>
            <li><span>Quote form sends</span><strong>{data?.events.find((e) => e.name === 'quote_submit')?.count ?? 0}</strong></li>
            <li><span>Banner clicks</span><strong>{data?.events.filter((e) => e.name.startsWith('promo_click')).reduce((s, e) => s + e.count, 0) ?? 0}</strong></li>
            <li><span>Pages per visit</span><strong>{t ? t.pagesPerSession.toFixed(1) : '—'}</strong></li>
            <li><span>Bounce rate</span><strong>{t ? `${Math.round(t.bounceRate * 100)}%` : '—'}</strong></li>
          </ul>
        </Card>
      </div>
    </>
  );
}
