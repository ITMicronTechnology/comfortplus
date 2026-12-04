import { useMemo, useState } from 'react';
import type { Product } from '../../types';
import { useAdmin } from '../AdminContext';
import {
  Card, Empty, Field, Grid, Icon, ImageField, Modal, PageHeader, TextInput, Toggle, confirmAction, move, uid,
} from '../ui';

function blankProduct(cat: string): Product {
  return { id: uid(), name: '', spec: '', cat, bestseller: false, img: '', images: [], variants: [] };
}

function ProductEditor({ initial, onSave, onClose, isNew }: {
  initial: Product;
  onSave: (p: Product) => void;
  onClose: () => void;
  isNew: boolean;
}) {
  const { draft } = useAdmin();
  const [p, setP] = useState<Product>(initial);
  const [error, setError] = useState('');
  const up = (patch: Partial<Product>) => setP((x) => ({ ...x, ...patch }));
  const gallery = p.images ?? [];
  const variants = p.variants ?? [];

  function save() {
    if (!p.name.trim()) return setError('Product name is required.');
    if (!p.img.trim()) return setError('Add a main image.');
    const clean: Product = {
      ...p,
      name: p.name.trim(),
      spec: p.spec.trim(),
      code: p.code?.trim() || undefined,
      discount: p.discount?.trim() || undefined,
      images: gallery.filter(Boolean).length ? gallery.filter(Boolean) : undefined,
      variants: variants.filter((v) => v.size.trim()).length
        ? variants.filter((v) => v.size.trim()).map((v) => ({ ...v, size: v.size.trim(), code: v.code?.trim() || undefined }))
        : undefined,
    };
    onSave(clean);
  }

  return (
    <Modal
      title={isNew ? 'Add product' : `Edit · ${initial.name}`}
      onClose={onClose}
      size="lg"
      footer={
        <>
          {error && <span className="a-error-text">{error}</span>}
          <span style={{ flex: 1 }} />
          <button type="button" className="a-btn" onClick={onClose}>Cancel</button>
          <button type="button" className="a-btn a-btn-primary" onClick={save}>{isNew ? 'Add product' : 'Apply changes'}</button>
        </>
      }
    >
      <div className="a-editor-split">
        <div>
          <h4 className="a-h4 first">Details</h4>
          <Grid>
            <TextInput label="Product name" value={p.name} onChange={(v) => up({ name: v })} wide />
            <TextInput label="Specification" value={p.spec} onChange={(v) => up({ spec: v })} hint="Shown on the dashed tag, e.g. “Cotton · White”" />
            <TextInput label="Product code / SKU" value={p.code ?? ''} onChange={(v) => up({ code: v })} hint="Optional" />
            <Field label="Category">
              <select className="a-input" value={p.cat} onChange={(e) => up({ cat: e.target.value })}>
                {draft.categories.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.label}</option>
                ))}
              </select>
            </Field>
            <TextInput label="Discount badge" value={p.discount ?? ''} onChange={(v) => up({ discount: v })} placeholder="e.g. 15% OFF" hint="Leave empty for no discount badge" />
          </Grid>
          <div className="a-toggles">
            <Toggle label="Bestseller" hint="Shown on the home page" checked={p.bestseller} onChange={(v) => up({ bestseller: v })} />
            <Toggle label="Hidden" hint="Keep it, but don't show it on the site" checked={!!p.hidden} onChange={(v) => up({ hidden: v })} />
          </div>

          <h4 className="a-h4">Sizes / variants</h4>
          <p className="a-muted small">Add sizes to show a size dropdown. Each size can have its own code.</p>
          {variants.map((v, i) => (
            <div className="a-variant" key={i}>
              <input className="a-input" placeholder='Size, e.g. 27×55"' value={v.size} onChange={(e) => up({ variants: variants.map((x, j) => (j === i ? { ...x, size: e.target.value } : x)) })} />
              <input className="a-input" placeholder="Code (optional)" value={v.code ?? ''} onChange={(e) => up({ variants: variants.map((x, j) => (j === i ? { ...x, code: e.target.value } : x)) })} />
              <button type="button" className="a-icon-btn" aria-label="Remove size" onClick={() => up({ variants: variants.filter((_, j) => j !== i) })}>
                <Icon name="trash" size={16} />
              </button>
            </div>
          ))}
          <button type="button" className="a-btn a-btn-ghost" onClick={() => up({ variants: [...variants, { size: '' }] })}>
            <Icon name="plus" size={16} /> Add size
          </button>
        </div>

        <div>
          <h4 className="a-h4 first">Photos</h4>
          <ImageField label="Main image" value={p.img} onChange={(v) => up({ img: v })} hint="Shown on the product card" />
          <span className="a-label" style={{ marginTop: 12, display: 'block' }}>Gallery (Quick View)</span>
          <div className="a-gallery">
            {gallery.map((url, i) => (
              <div className="a-gallery-item" key={`${url}-${i}`}>
                <img src={url} alt="" />
                <div className="a-gallery-actions">
                  <button type="button" aria-label="Move left" onClick={() => up({ images: move(gallery, i, i - 1) })}>‹</button>
                  <button type="button" aria-label="Use as main image" title="Use as main image" onClick={() => up({ img: url })}>★</button>
                  <button type="button" aria-label="Move right" onClick={() => up({ images: move(gallery, i, i + 1) })}>›</button>
                  <button type="button" aria-label="Remove" onClick={() => up({ images: gallery.filter((_, j) => j !== i) })}>×</button>
                </div>
              </div>
            ))}
          </div>
          <GalleryAdd onAdd={(url) => up({ images: [...gallery, url] })} />
        </div>
      </div>
    </Modal>
  );
}

function GalleryAdd({ onAdd }: { onAdd: (url: string) => void }) {
  const [val, setVal] = useState('');
  return (
    <>
    <ImageField
      label="Add a gallery photo"
      value={val}
      compact
      onChange={(v) => {
        if (v && /\.(png|jpe?g|webp|gif|avif|svg)(\?.*)?$/i.test(v)) {
          onAdd(v);
          setVal('');
        } else setVal(v);
      }}
      hint="Upload or choose from the library — it's added to the gallery immediately."
    />
    {val && (
      <button type="button" className="a-btn a-btn-ghost" onClick={() => { onAdd(val); setVal(''); }}>
        <Icon name="plus" size={16} /> Add this URL to gallery
      </button>
    )}
    </>
  );
}

export default function ProductsAdmin() {
  const { draft, set } = useAdmin();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [editing, setEditing] = useState<{ product: Product; isNew: boolean } | null>(null);
  const products = draft.products;

  const list = useMemo(
    () =>
      products
        .map((p, index) => ({ p, index }))
        .filter(({ p }) => (cat === 'all' || p.cat === cat) && (!q || `${p.name} ${p.spec} ${p.code ?? ''}`.toLowerCase().includes(q.toLowerCase()))),
    [products, q, cat],
  );

  const catName = (slug: string) => draft.categories.find((c) => c.slug === slug)?.label ?? slug;

  function save(p: Product) {
    const idx = products.findIndex((x) => x.id === p.id);
    set('products', idx >= 0 ? products.map((x) => (x.id === p.id ? p : x)) : [p, ...products]);
    setEditing(null);
  }

  function patchProduct(id: string | undefined, patch: Partial<Product>) {
    set('products', products.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  }

  return (
    <>
      <PageHeader
        title="Products"
        subtitle={`${products.length} products · ${products.filter((p) => p.hidden).length} hidden · ${products.filter((p) => p.discount).length} on discount`}
        actions={
          <button type="button" className="a-btn a-btn-primary" onClick={() => setEditing({ product: blankProduct(cat === 'all' ? draft.categories[0]?.slug ?? '' : cat), isNew: true })}>
            <Icon name="plus" size={16} /> Add product
          </button>
        }
      />

      <div className="a-toolbar">
        <div className="a-search">
          <Icon name="search" size={16} />
          <input placeholder="Search products…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="a-input a-select-sm" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="all">All categories</option>
          {draft.categories.map((c) => (
            <option key={c.slug} value={c.slug}>{c.label} ({products.filter((p) => p.cat === c.slug).length})</option>
          ))}
        </select>
      </div>

      <Card pad={false}>
        {list.length ? (
          <div className="a-table-scroll">
            <table className="a-table hover">
              <thead>
                <tr>
                  <th style={{ width: 64 }} />
                  <th>Product</th>
                  <th>Category</th>
                  <th>Sizes</th>
                  <th>Badges</th>
                  <th className="num">Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.map(({ p, index }) => (
                  <tr key={p.id} className={p.hidden ? 'dim' : ''}>
                    <td><div className="a-row-thumb"><img src={p.img} alt="" loading="lazy" /></div></td>
                    <td className="clickable" onClick={() => setEditing({ product: p, isNew: false })}>
                      <strong>{p.name}</strong>
                      <div className="a-sub">{p.spec}{p.code && ` · ${p.code}`}</div>
                    </td>
                    <td>{catName(p.cat)}</td>
                    <td className="a-muted">{p.variants?.map((v) => v.size).join(', ') || '—'}</td>
                    <td>
                      <div className="a-badges">
                        <button type="button" className={`a-chip${p.bestseller ? ' on' : ''}`} onClick={() => patchProduct(p.id, { bestseller: !p.bestseller })} title="Toggle bestseller">
                          Bestseller
                        </button>
                        {p.discount && <span className="a-chip red on">{p.discount}</span>}
                        {p.hidden && <span className="a-chip">Hidden</span>}
                      </div>
                    </td>
                    <td className="num">
                      <div className="a-row-actions">
                        <button type="button" className="a-icon-btn" aria-label="Move up" disabled={index === 0} onClick={() => set('products', move(products, index, index - 1))}>
                          <Icon name="up" size={16} />
                        </button>
                        <button type="button" className="a-icon-btn" aria-label="Move down" disabled={index === products.length - 1} onClick={() => set('products', move(products, index, index + 1))}>
                          <Icon name="down" size={16} />
                        </button>
                        <button type="button" className="a-icon-btn" aria-label={p.hidden ? 'Show' : 'Hide'} title={p.hidden ? 'Show on site' : 'Hide from site'} onClick={() => patchProduct(p.id, { hidden: !p.hidden })}>
                          <Icon name="eye" size={16} />
                        </button>
                        <button type="button" className="a-icon-btn" aria-label="Edit" onClick={() => setEditing({ product: p, isNew: false })}>
                          <Icon name="edit" size={16} />
                        </button>
                        <button type="button" className="a-icon-btn" aria-label="Duplicate" onClick={() => setEditing({ product: { ...p, id: uid(), name: `${p.name} (copy)` }, isNew: true })}>
                          <Icon name="copy" size={16} />
                        </button>
                        <button
                          type="button"
                          className="a-icon-btn danger"
                          aria-label="Delete"
                          onClick={() => confirmAction(`Delete “${p.name}”?`) && set('products', products.filter((x) => x.id !== p.id))}
                        >
                          <Icon name="trash" size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title="No products match" text="Try a different search or category." />
        )}
      </Card>

      {editing && <ProductEditor initial={editing.product} isNew={editing.isNew} onSave={save} onClose={() => setEditing(null)} />}
    </>
  );
}
