import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Promotion, PromoPlacement } from '../../types';
import { isPromoLive } from '../../context/SiteContext';
import { useAdmin } from '../AdminContext';
import { Card, Empty, Field, Grid, Icon, ImageField, Modal, PageHeader, TextArea, TextInput, Toggle, confirmAction, move, uid } from '../ui';

const PLACEMENTS: { value: PromoPlacement; label: string; help: string }[] = [
  { value: 'home-slider', label: 'Home page banner slider', help: 'Large rotating banner under the home hero.' },
  { value: 'products-banner', label: 'Products page banner', help: 'Banner above the catalogue grid.' },
  { value: 'popup', label: 'Popup offer', help: 'Pops up once per visit, after a couple of seconds.' },
];

function blank(placement: PromoPlacement): Promotion {
  return {
    id: uid(),
    enabled: true,
    placement,
    image: '',
    badge: '20% OFF',
    title: 'Season opening offer',
    subtitle: 'Stock up on bath linen and guest amenities before peak season.',
    ctaLabel: 'Shop the range',
    ctaLink: '/products',
    code: '',
    startDate: '',
    endDate: '',
    tone: 'light',
  };
}

function statusOf(p: Promotion) {
  if (!p.enabled) return { label: 'Paused', cls: 's-lost' };
  const today = new Date().toISOString().slice(0, 10);
  if (p.startDate && today < p.startDate) return { label: `Starts ${p.startDate}`, cls: 's-quoted' };
  if (p.endDate && today > p.endDate) return { label: 'Ended', cls: 's-lost' };
  return { label: 'Live', cls: 's-won' };
}

/** Same markup + classes as the public banner, so the preview is exact. */
export function PromoPreview({ promo }: { promo: Promotion }) {
  if (promo.placement === 'popup') {
    return (
      <div className="a-preview-popup">
        <div className="promo-popup" style={{ width: '100%' }}>
          {promo.image ? <img src={promo.image} alt="" /> : <div className="a-preview-noimg">Add an image</div>}
          <div className="promo-popup-body">
            {promo.badge && <span className="promo-badge">{promo.badge}</span>}
            {promo.title && <h3>{promo.title}</h3>}
            {promo.subtitle && <p>{promo.subtitle}</p>}
            {promo.code && <p className="promo-code">Use code <strong>{promo.code}</strong></p>}
            {promo.ctaLabel && <span className="btn btn-brass btn-full">{promo.ctaLabel}</span>}
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="promo-frame">
      <div className={`promo-slide tone-${promo.tone}`}>
        {promo.image && <img src={promo.image} alt="" />}
        <div className="promo-copy">
          {promo.badge && <span className="promo-badge">{promo.badge}</span>}
          {promo.title && <h3>{promo.title}</h3>}
          {promo.subtitle && <p>{promo.subtitle}</p>}
          <div className="promo-actions">
            {promo.ctaLabel && <span className="btn btn-brass btn-sm">{promo.ctaLabel}</span>}
            {promo.code && <span className="promo-code">Code <strong>{promo.code}</strong></span>}
          </div>
        </div>
      </div>
    </div>
  );
}

function PromoEditor({ initial, isNew, onSave, onClose }: { initial: Promotion; isNew: boolean; onSave: (p: Promotion) => void; onClose: () => void }) {
  const [p, setP] = useState(initial);
  const up = (patch: Partial<Promotion>) => setP((x) => ({ ...x, ...patch }));
  const bad = p.startDate && p.endDate && p.endDate < p.startDate;

  return (
    <Modal
      title={isNew ? 'New banner / discount' : 'Edit banner'}
      onClose={onClose}
      size="lg"
      footer={
        <>
          {bad && <span className="a-error-text">End date is before start date.</span>}
          <span style={{ flex: 1 }} />
          <button type="button" className="a-btn" onClick={onClose}>Cancel</button>
          <button type="button" className="a-btn a-btn-primary" disabled={!!bad} onClick={() => onSave(p)}>
            {isNew ? 'Add banner' : 'Apply changes'}
          </button>
        </>
      }
    >
      <div className="a-preview-wrap">
        <span className="a-label">Live preview</span>
        <PromoPreview promo={p} />
      </div>

      <div className="a-editor-split">
        <div>
          <Field label="Where to show it" wide>
            <select className="a-input" value={p.placement} onChange={(e) => up({ placement: e.target.value as PromoPlacement })}>
              {PLACEMENTS.map((x) => (
                <option key={x.value} value={x.value}>{x.label}</option>
              ))}
            </select>
          </Field>
          <p className="a-muted small">{PLACEMENTS.find((x) => x.value === p.placement)?.help}</p>
          <Grid>
            <TextInput label="Badge / discount" value={p.badge} onChange={(v) => up({ badge: v })} placeholder="e.g. 20% OFF" />
            <TextInput label="Promo code" value={p.code} onChange={(v) => up({ code: v.toUpperCase() })} placeholder="Optional, e.g. HOTEL20" />
            <TextInput label="Headline" value={p.title} onChange={(v) => up({ title: v })} wide />
          </Grid>
          <TextArea label="Description" value={p.subtitle} onChange={(v) => up({ subtitle: v })} rows={2} />
          <Grid>
            <TextInput label="Button text" value={p.ctaLabel} onChange={(v) => up({ ctaLabel: v })} />
            <TextInput label="Button link" value={p.ctaLink} onChange={(v) => up({ ctaLink: v })} hint="/products?cat=bath-linen, /contact or https://…" />
            <TextInput label="Start date" type="date" value={p.startDate} onChange={(v) => up({ startDate: v })} hint="Empty = starts now" />
            <TextInput label="End date" type="date" value={p.endDate} onChange={(v) => up({ endDate: v })} hint="Empty = never ends" />
          </Grid>
          <Toggle label="Active" hint="Turn off to pause without deleting" checked={p.enabled} onChange={(v) => up({ enabled: v })} />
        </div>
        <div>
          <ImageField label="Banner image" value={p.image} onChange={(v) => up({ image: v })} hint="Wide photos work best: about 1600 × 600 px. Popups: 1200 × 750 px." />
          <Field label="Text colour over the image" wide>
            <div className="a-segment">
              <button type="button" className={p.tone === 'light' ? 'on' : ''} onClick={() => up({ tone: 'light' })}>Light text (dark photo)</button>
              <button type="button" className={p.tone === 'dark' ? 'on' : ''} onClick={() => up({ tone: 'dark' })}>Dark text (light photo)</button>
            </div>
          </Field>
        </div>
      </div>
    </Modal>
  );
}

export default function Promotions() {
  const { draft, set } = useAdmin();
  const promos = draft.promotions;
  const [editing, setEditing] = useState<{ promo: Promotion; isNew: boolean } | null>(null);

  function save(p: Promotion) {
    set('promotions', promos.some((x) => x.id === p.id) ? promos.map((x) => (x.id === p.id ? p : x)) : [...promos, p]);
    setEditing(null);
  }
  const patch = (id: string, v: Partial<Promotion>) => set('promotions', promos.map((x) => (x.id === id ? { ...x, ...v } : x)));
  const discounted = draft.products.filter((p) => p.discount);

  return (
    <>
      <PageHeader
        title="Banners & discounts"
        subtitle="Promotional banners, sliders and popup offers. Schedule them with start and end dates."
        actions={
          <button type="button" className="a-btn a-btn-primary" onClick={() => setEditing({ promo: blank('home-slider'), isNew: true })}>
            <Icon name="plus" size={16} /> New banner
          </button>
        }
      />

      {PLACEMENTS.map((pl) => {
        const items = promos.map((p, index) => ({ p, index })).filter(({ p }) => p.placement === pl.value);
        const live = items.filter(({ p }) => isPromoLive(p)).length;
        return (
          <Card
            key={pl.value}
            title={pl.label}
            subtitle={`${pl.help} ${live} live.`}
            actions={
              <button type="button" className="a-btn a-btn-ghost" onClick={() => setEditing({ promo: blank(pl.value), isNew: true })}>
                <Icon name="plus" size={16} /> Add
              </button>
            }
          >
            {items.length ? (
              <div className="a-promo-list">
                {items.map(({ p, index }) => {
                  const st = statusOf(p);
                  return (
                    <div key={p.id} className={`a-promo-item${p.enabled ? '' : ' dim'}`}>
                      <div className="a-promo-thumb">
                        {p.image ? <img src={p.image} alt="" /> : <span>No image</span>}
                        {p.badge && <em>{p.badge}</em>}
                      </div>
                      <div className="a-promo-info">
                        <strong>{p.title || 'Untitled banner'}</strong>
                        <span className="a-sub">{p.subtitle}</span>
                        <div className="a-badges">
                          <span className={`a-pill ${st.cls}`}>{st.label}</span>
                          {(p.startDate || p.endDate) && <span className="a-chip">{p.startDate || '…'} → {p.endDate || '…'}</span>}
                          {p.code && <span className="a-chip">Code {p.code}</span>}
                        </div>
                      </div>
                      <div className="a-row-actions">
                        <button type="button" className={`a-switch${p.enabled ? ' on' : ''}`} role="switch" aria-checked={p.enabled} aria-label="Active" onClick={() => patch(p.id, { enabled: !p.enabled })}>
                          <span />
                        </button>
                        <button type="button" className="a-icon-btn" aria-label="Move up" onClick={() => set('promotions', move(promos, index, index - 1))}><Icon name="up" size={16} /></button>
                        <button type="button" className="a-icon-btn" aria-label="Move down" onClick={() => set('promotions', move(promos, index, index + 1))}><Icon name="down" size={16} /></button>
                        <button type="button" className="a-icon-btn" aria-label="Edit" onClick={() => setEditing({ promo: p, isNew: false })}><Icon name="edit" size={16} /></button>
                        <button type="button" className="a-icon-btn" aria-label="Duplicate" onClick={() => setEditing({ promo: { ...p, id: uid(), title: `${p.title} (copy)` }, isNew: true })}><Icon name="copy" size={16} /></button>
                        <button type="button" className="a-icon-btn danger" aria-label="Delete" onClick={() => confirmAction('Delete this banner?') && set('promotions', promos.filter((x) => x.id !== p.id))}><Icon name="trash" size={16} /></button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="a-muted">Nothing here yet.</p>
            )}
          </Card>
        );
      })}

      <Card title="Product discounts" subtitle="Products showing a red discount badge on their card. Set it in each product's editor." actions={<Link className="a-link" to="/admin/products">Manage products →</Link>}>
        {discounted.length ? (
          <div className="a-badges">
            {discounted.map((p) => (
              <span key={p.id} className="a-chip">
                {p.name} · <strong>{p.discount}</strong>
              </span>
            ))}
          </div>
        ) : (
          <Empty title="No discounted products" text="Open a product and fill in “Discount badge”, e.g. 15% OFF." />
        )}
      </Card>

      {editing && <PromoEditor initial={editing.promo} isNew={editing.isNew} onSave={save} onClose={() => setEditing(null)} />}
    </>
  );
}
