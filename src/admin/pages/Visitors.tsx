import { useState } from 'react';
import { useAnalytics } from '../useAnalytics';
import { AreaChart, BarList, Card, Empty, HourChart, Icon, PageHeader, StatCard, delta, prettyPath, timeAgo } from '../ui';

const RANGES = [
  { days: 1, label: 'Today' },
  { days: 7, label: '7 days' },
  { days: 30, label: '30 days' },
  { days: 90, label: '90 days' },
  { days: 365, label: '12 months' },
];

const EVENT_LABELS: Record<string, string> = {
  whatsapp_click: 'WhatsApp button clicks',
  quote_submit: 'Quote form submitted',
};

export default function Visitors() {
  const [days, setDays] = useState(30);
  const { data, error, reload } = useAnalytics(days, 15_000);
  const t = data?.totals;
  const p = data?.previous;

  return (
    <>
      <PageHeader
        title="Visitors"
        subtitle="Privacy-friendly analytics collected by your own server — no cookies, no third parties."
        actions={
          <>
            <div className="a-segment">
              {RANGES.map((r) => (
                <button key={r.days} type="button" className={days === r.days ? 'on' : ''} onClick={() => setDays(r.days)}>
                  {r.label}
                </button>
              ))}
            </div>
            <button type="button" className="a-icon-btn" aria-label="Refresh" onClick={reload}>
              <Icon name="refresh" />
            </button>
          </>
        }
      />
      {error && <div className="a-alert error">{error}</div>}

      <div className="a-stats five">
        <StatCard label="Unique visitors" value={t?.visitors.toLocaleString() ?? '—'} delta={t && p ? delta(t.visitors, p.visitors) : undefined} />
        <StatCard label="Page views" value={t?.pageviews.toLocaleString() ?? '—'} delta={t && p ? delta(t.pageviews, p.pageviews) : undefined} />
        <StatCard label="Visits (sessions)" value={t?.sessions.toLocaleString() ?? '—'} delta={t && p ? delta(t.sessions, p.sessions) : undefined} />
        <StatCard label="Pages / visit" value={t ? t.pagesPerSession.toFixed(1) : '—'} />
        <StatCard label="Bounce rate" value={t ? `${Math.round(t.bounceRate * 100)}%` : '—'} hint="left after one page" />
      </div>

      <div className="a-cols">
        <Card title="Traffic over time" className="span-2">
          {data ? (days === 1 ? <HourChart hours={data.hours} /> : <AreaChart data={data.series} />) : <div className="a-skeleton" style={{ height: 240 }} />}
        </Card>

        <Card title="Live right now" subtitle="Active in the last 5 minutes">
          {data?.live.length ? (
            <ul className="a-live">
              {data.live.map((l, i) => (
                <li key={i}>
                  <span className="a-dot-pulse" />
                  <span>{prettyPath(l.path)}</span>
                  <em>{l.device}</em>
                </li>
              ))}
            </ul>
          ) : (
            <p className="a-muted">Nobody on the site right now.</p>
          )}
        </Card>
        <Card title="New vs returning">
          {t ? (
            <BarList items={[{ name: 'New visitors', count: t.newVisitors }, { name: 'Returning visitors', count: t.returningVisitors }].filter((x) => x.count)} />
          ) : null}
        </Card>

        <Card title="Top pages" className="span-2" pad={false}>
          {data?.topPages.length ? (
            <table className="a-table">
              <thead>
                <tr>
                  <th>Page</th>
                  <th className="num">Views</th>
                  <th className="num">Visitors</th>
                </tr>
              </thead>
              <tbody>
                {data.topPages.map((pg) => (
                  <tr key={pg.path}>
                    <td>
                      <strong>{prettyPath(pg.path)}</strong>
                      <div className="a-sub">{pg.path}</div>
                    </td>
                    <td className="num">{pg.views}</td>
                    <td className="num">{pg.visitors}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <Empty title="No visits recorded yet" text="Open the website in another tab — visits show up here within seconds." />
          )}
        </Card>

        <Card title="Referrers" subtitle="Where visits started">
          <BarList items={data?.referrers ?? []} />
        </Card>
        <Card title="Busiest hours" subtitle="Page views by hour of day">
          {data && <HourChart hours={data.hours} />}
        </Card>

        <Card title="Devices"><BarList items={data?.devices ?? []} /></Card>
        <Card title="Browsers"><BarList items={data?.browsers ?? []} /></Card>
        <Card title="Operating systems"><BarList items={data?.os ?? []} /></Card>
        <Card title="Actions taken">
          <BarList
            items={data?.events ?? []}
            empty="No clicks recorded yet"
            format={(n) => EVENT_LABELS[n] ?? (n.startsWith('promo_click:') ? `Banner: ${n.slice(12)}` : n)}
          />
        </Card>

        <Card title="Recent visits" subtitle="Latest 60 page views" className="span-2" pad={false}>
          {data?.recent.length ? (
            <div className="a-table-scroll">
              <table className="a-table">
                <thead>
                  <tr>
                    <th>When</th>
                    <th>Page</th>
                    <th>From</th>
                    <th>Device</th>
                    <th>Browser / OS</th>
                    <th>Visitor</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recent.map((r, i) => (
                    <tr key={i}>
                      <td className="a-muted" title={new Date(r.t).toLocaleString()}>{timeAgo(r.t)}</td>
                      <td>{prettyPath(r.path)}</td>
                      <td>{r.ref || <span className="a-muted">Direct</span>}</td>
                      <td>{r.device}</td>
                      <td>{r.browser} · {r.os}</td>
                      <td><code>#{r.visitor}</code></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty title="No visits in this period" />
          )}
        </Card>
      </div>
    </>
  );
}
