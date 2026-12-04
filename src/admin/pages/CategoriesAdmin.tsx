import type { Category } from '../../types';
import { useAdmin } from '../AdminContext';
import { Card, Grid, Icon, ImageField, PageHeader, TextInput, Toggle, confirmAction, move } from '../ui';

export default function CategoriesAdmin() {
  const { draft, set, toast } = useAdmin();
  const cats = draft.categories;

  const update = (i: number, patch: Partial<Category>) => set('categories', cats.map((c, j) => (j === i ? { ...c, ...patch } : c)));

  function changeSlug(i: number, raw: string) {
    const old = cats[i].slug;
    const slug = raw.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+/, '');
    if (!slug || cats.some((c, j) => j !== i && c.slug === slug)) return;
    update(i, { slug });
    // keep products attached to the renamed category
    set('products', draft.products.map((p) => (p.cat === old ? { ...p, cat: slug } : p)));
  }

  function add() {
    let n = cats.length + 1;
    while (cats.some((c) => c.slug === `new-category-${n}`)) n++;
    set('categories', [...cats, { slug: `new-category-${n}`, label: 'New category', eyebrow: '', img: '', comingSoon: false }]);
  }

  function remove(i: number) {
    const used = draft.products.filter((p) => p.cat === cats[i].slug).length;
    if (used) {
      toast(`Move or delete the ${used} product${used > 1 ? 's' : ''} in “${cats[i].label}” first.`, 'error');
      return;
    }
    if (confirmAction(`Delete the category “${cats[i].label}”?`)) set('categories', cats.filter((_, j) => j !== i));
  }

  return (
    <>
      <PageHeader
        title="Categories"
        subtitle="Shown on the home page, in the catalogue filters and in the footer. Drag order with the arrows."
        actions={
          <button type="button" className="a-btn a-btn-primary" onClick={add}>
            <Icon name="plus" size={16} /> Add category
          </button>
        }
      />
      <div className="a-stack">
        {cats.map((c, i) => (
          <Card
            key={i}
            title={c.label || 'Untitled'}
            subtitle={`${draft.products.filter((p) => p.cat === c.slug).length} products · /products?cat=${c.slug}`}
            actions={
              <div className="a-row-actions">
                <button type="button" className="a-icon-btn" aria-label="Move up" disabled={i === 0} onClick={() => set('categories', move(cats, i, i - 1))}>
                  <Icon name="up" size={16} />
                </button>
                <button type="button" className="a-icon-btn" aria-label="Move down" disabled={i === cats.length - 1} onClick={() => set('categories', move(cats, i, i + 1))}>
                  <Icon name="down" size={16} />
                </button>
                <button type="button" className="a-icon-btn danger" aria-label="Delete" onClick={() => remove(i)}>
                  <Icon name="trash" size={16} />
                </button>
              </div>
            }
          >
            <div className="a-editor-split">
              <div>
                <Grid>
                  <TextInput label="Name" value={c.label} onChange={(v) => update(i, { label: v })} wide />
                  <TextInput label="Small label above name" value={c.eyebrow} onChange={(v) => update(i, { eyebrow: v })} />
                  <TextInput label="URL slug" value={c.slug} onChange={(v) => changeSlug(i, v)} hint="Lowercase, dashes only" />
                </Grid>
                <Toggle label="Coming soon" hint="Shows a “Coming Soon” badge" checked={c.comingSoon} onChange={(v) => update(i, { comingSoon: v })} />
              </div>
              <ImageField label="Category image" value={c.img} onChange={(v) => update(i, { img: v })} />
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
