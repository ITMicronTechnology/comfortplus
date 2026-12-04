import { useState } from 'react';
import { useAdmin } from '../AdminContext';
import { Card, Grid, Icon, ImageField, PageHeader, TextArea, TextInput, Toggle, move } from '../ui';

const TABS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'products', label: 'Products' },
  { id: 'contact', label: 'Contact' },
] as const;

function HomeEditor() {
  const { draft, patch } = useAdmin();
  const h = draft.home;
  const up = (v: Partial<typeof h>) => patch('home', v);

  return (
    <>
      <Card title="Hero" subtitle="The first thing visitors see">
        <Grid>
          <TextInput label="Small label" value={h.eyebrow} onChange={(v) => up({ eyebrow: v })} wide />
          <TextInput label="Headline — start" value={h.titleBefore} onChange={(v) => up({ titleBefore: v })} />
          <TextInput label="Headline — highlighted (italic)" value={h.titleEm} onChange={(v) => up({ titleEm: v })} />
          <TextInput label="Headline — end" value={h.titleAfter} onChange={(v) => up({ titleAfter: v })} />
        </Grid>
        <div className="a-headline-preview">
          {h.titleBefore}
          <em>{h.titleEm}</em>
          {h.titleAfter}
        </div>
        <TextArea label="Intro paragraph" value={h.lead} onChange={(v) => up({ lead: v })} />
        <Grid>
          <TextInput label="Main button" value={h.primaryCta} onChange={(v) => up({ primaryCta: v })} />
          <TextInput label="Second button" value={h.secondaryCta} onChange={(v) => up({ secondaryCta: v })} />
        </Grid>
        <div className="a-grid cols-3">
          {h.heroImages.map((img, i) => (
            <ImageField key={i} label={`Hero photo ${i + 1}`} value={img} compact onChange={(v) => up({ heroImages: h.heroImages.map((x, j) => (j === i ? v : x)) })} />
          ))}
        </div>
      </Card>

      <Card title="Sections" subtitle="Show or hide whole sections of the home page">
        <div className="a-toggles">
          <Toggle label="Categories" checked={h.showCategories} onChange={(v) => up({ showCategories: v })} />
          <Toggle label="Best sellers" checked={h.showBestsellers} onChange={(v) => up({ showBestsellers: v })} />
          <Toggle label="Why Comfort+" checked={h.showWhy} onChange={(v) => up({ showWhy: v })} />
          <Toggle label="Key facts strip" checked={h.showFacts} onChange={(v) => up({ showFacts: v })} />
        </div>
      </Card>

      <Card title="Categories section">
        <Grid>
          <TextInput label="Small label" value={h.catEyebrow} onChange={(v) => up({ catEyebrow: v })} />
          <TextInput label="Heading" value={h.catTitle} onChange={(v) => up({ catTitle: v })} />
        </Grid>
        <TextArea label="Text" value={h.catText} onChange={(v) => up({ catText: v })} rows={2} />
      </Card>

      <Card title="Best sellers section" subtitle="Products marked “Bestseller” appear here">
        <Grid>
          <TextInput label="Small label" value={h.bestEyebrow} onChange={(v) => up({ bestEyebrow: v })} />
          <TextInput label="Heading" value={h.bestTitle} onChange={(v) => up({ bestTitle: v })} />
        </Grid>
        <TextArea label="Text" value={h.bestText} onChange={(v) => up({ bestText: v })} rows={2} />
      </Card>

      <Card title="Why Comfort+ section">
        <div className="a-editor-split">
          <div>
            <Grid>
              <TextInput label="Small label" value={h.whyEyebrow} onChange={(v) => up({ whyEyebrow: v })} />
              <TextInput label="Button" value={h.whyCta} onChange={(v) => up({ whyCta: v })} />
              <TextInput label="Heading" value={h.whyTitle} onChange={(v) => up({ whyTitle: v })} wide />
            </Grid>
            <TextArea label="Text" value={h.whyText} onChange={(v) => up({ whyText: v })} rows={4} />
          </div>
          <ImageField label="Image" value={h.whyImage} onChange={(v) => up({ whyImage: v })} />
        </div>
      </Card>

      <Card
        title="Key facts"
        actions={
          <button type="button" className="a-btn a-btn-ghost" onClick={() => up({ facts: [...h.facts, { num: '', h: '', p: '' }] })}>
            <Icon name="plus" size={16} /> Add fact
          </button>
        }
      >
        {h.facts.map((f, i) => (
          <div className="a-repeat" key={i}>
            <div className="a-grid cols-3">
              <TextInput label="Big number / word" value={f.num} onChange={(v) => up({ facts: h.facts.map((x, j) => (j === i ? { ...x, num: v } : x)) })} />
              <TextInput label="Title" value={f.h} onChange={(v) => up({ facts: h.facts.map((x, j) => (j === i ? { ...x, h: v } : x)) })} />
              <TextInput label="Text" value={f.p} onChange={(v) => up({ facts: h.facts.map((x, j) => (j === i ? { ...x, p: v } : x)) })} />
            </div>
            <div className="a-row-actions">
              <button type="button" className="a-icon-btn" aria-label="Move up" onClick={() => up({ facts: move(h.facts, i, i - 1) })}><Icon name="up" size={16} /></button>
              <button type="button" className="a-icon-btn" aria-label="Move down" onClick={() => up({ facts: move(h.facts, i, i + 1) })}><Icon name="down" size={16} /></button>
              <button type="button" className="a-icon-btn danger" aria-label="Remove" onClick={() => up({ facts: h.facts.filter((_, j) => j !== i) })}><Icon name="trash" size={16} /></button>
            </div>
          </div>
        ))}
      </Card>

      <Card title="Bottom call-to-action band">
        <Grid>
          <TextInput label="Heading" value={h.ctaTitle} onChange={(v) => up({ ctaTitle: v })} />
          <TextInput label="Button" value={h.ctaButton} onChange={(v) => up({ ctaButton: v })} />
        </Grid>
        <TextArea label="Text" value={h.ctaText} onChange={(v) => up({ ctaText: v })} rows={2} />
      </Card>
    </>
  );
}

function AboutEditor() {
  const { draft, patch } = useAdmin();
  const a = draft.about;
  const up = (v: Partial<typeof a>) => patch('about', v);

  return (
    <>
      <Card title="Page header">
        <TextInput label="Small label" value={a.eyebrow} onChange={(v) => up({ eyebrow: v })} wide />
        <TextInput label="Heading" value={a.title} onChange={(v) => up({ title: v })} wide />
        <TextArea label="Intro" value={a.text} onChange={(v) => up({ text: v })} />
      </Card>
      <Card title="Our approach">
        <div className="a-editor-split">
          <div>
            <Grid>
              <TextInput label="Small label" value={a.approachEyebrow} onChange={(v) => up({ approachEyebrow: v })} />
              <TextInput label="Heading" value={a.approachTitle} onChange={(v) => up({ approachTitle: v })} />
            </Grid>
            {a.approachParagraphs.map((p, i) => (
              <div className="a-repeat" key={i}>
                <TextArea label={`Paragraph ${i + 1}`} value={p} onChange={(v) => up({ approachParagraphs: a.approachParagraphs.map((x, j) => (j === i ? v : x)) })} />
                <button type="button" className="a-icon-btn danger" aria-label="Remove paragraph" onClick={() => up({ approachParagraphs: a.approachParagraphs.filter((_, j) => j !== i) })}>
                  <Icon name="trash" size={16} />
                </button>
              </div>
            ))}
            <button type="button" className="a-btn a-btn-ghost" onClick={() => up({ approachParagraphs: [...a.approachParagraphs, ''] })}>
              <Icon name="plus" size={16} /> Add paragraph
            </button>
          </div>
          <ImageField label="Image" value={a.approachImage} onChange={(v) => up({ approachImage: v })} />
        </div>
      </Card>
      <Card
        title="Vision, mission & promise cards"
        actions={
          <button type="button" className="a-btn a-btn-ghost" onClick={() => up({ cards: [...a.cards, { tag: '', title: '', text: '' }] })}>
            <Icon name="plus" size={16} /> Add card
          </button>
        }
      >
        <Grid>
          <TextInput label="Small label" value={a.foundationsEyebrow} onChange={(v) => up({ foundationsEyebrow: v })} />
          <TextInput label="Heading" value={a.foundationsTitle} onChange={(v) => up({ foundationsTitle: v })} />
        </Grid>
        {a.cards.map((c, i) => (
          <div className="a-repeat boxed" key={i}>
            <div style={{ flex: 1 }}>
              <Grid>
                <TextInput label="Tag" value={c.tag} onChange={(v) => up({ cards: a.cards.map((x, j) => (j === i ? { ...x, tag: v } : x)) })} />
                <TextInput label="Title" value={c.title} onChange={(v) => up({ cards: a.cards.map((x, j) => (j === i ? { ...x, title: v } : x)) })} />
              </Grid>
              <TextArea label="Text" value={c.text} rows={2} onChange={(v) => up({ cards: a.cards.map((x, j) => (j === i ? { ...x, text: v } : x)) })} />
            </div>
            <button type="button" className="a-icon-btn danger" aria-label="Remove card" onClick={() => up({ cards: a.cards.filter((_, j) => j !== i) })}>
              <Icon name="trash" size={16} />
            </button>
          </div>
        ))}
      </Card>
      <Card title="Standards / certification">
        <Grid>
          <TextInput label="Small label" value={a.standardsEyebrow} onChange={(v) => up({ standardsEyebrow: v })} />
          <TextInput label="Heading" value={a.standardsTitle} onChange={(v) => up({ standardsTitle: v })} />
        </Grid>
        <TextArea label="Text" value={a.standardsText} rows={2} onChange={(v) => up({ standardsText: v })} />
        <Grid>
          <TextInput label="Certificate tag" value={a.certificate.tag} onChange={(v) => up({ certificate: { ...a.certificate, tag: v } })} />
          <TextInput label="Certificate title" value={a.certificate.title} onChange={(v) => up({ certificate: { ...a.certificate, title: v } })} />
        </Grid>
        <TextArea label="Certificate text" value={a.certificate.text} onChange={(v) => up({ certificate: { ...a.certificate, text: v } })} />
      </Card>
      <Card title="Bottom call-to-action band">
        <Grid>
          <TextInput label="Heading" value={a.ctaTitle} onChange={(v) => up({ ctaTitle: v })} />
          <TextInput label="Button" value={a.ctaButton} onChange={(v) => up({ ctaButton: v })} />
        </Grid>
        <TextArea label="Text" value={a.ctaText} rows={2} onChange={(v) => up({ ctaText: v })} />
      </Card>
    </>
  );
}

function ProductsPageEditor() {
  const { draft, patch } = useAdmin();
  const p = draft.productsPage;
  const up = (v: Partial<typeof p>) => patch('productsPage', v);
  return (
    <>
      <Card title="Page header">
        <TextInput label="Small label" value={p.eyebrow} onChange={(v) => up({ eyebrow: v })} wide />
        <TextInput label="Heading" value={p.title} onChange={(v) => up({ title: v })} wide />
        <TextArea label="Intro" value={p.text} onChange={(v) => up({ text: v })} rows={2} />
      </Card>
      <Card title="Bottom call-to-action band">
        <TextInput label="Heading" value={p.ctaTitle} onChange={(v) => up({ ctaTitle: v })} wide />
        <TextArea label="Text" value={p.ctaText} onChange={(v) => up({ ctaText: v })} rows={2} />
      </Card>
    </>
  );
}

function ContactPageEditor() {
  const { draft, patch } = useAdmin();
  const p = draft.contactPage;
  const up = (v: Partial<typeof p>) => patch('contactPage', v);
  return (
    <Card title="Page header & form" subtitle="Phone, email and address are edited under Contact & Social.">
      <TextInput label="Small label" value={p.eyebrow} onChange={(v) => up({ eyebrow: v })} wide />
      <TextInput label="Heading" value={p.title} onChange={(v) => up({ title: v })} wide />
      <TextArea label="Intro" value={p.text} onChange={(v) => up({ text: v })} />
      <TextInput label="Form title" value={p.formTitle} onChange={(v) => up({ formTitle: v })} wide />
    </Card>
  );
}

export default function PagesAdmin() {
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('home');
  const path = tab === 'home' ? '/' : `/${tab}`;
  return (
    <>
      <PageHeader
        title="Page content"
        subtitle="Edit every heading, paragraph, button and photo on the website."
        actions={
          <a className="a-btn" href={path} target="_blank" rel="noopener noreferrer">
            <Icon name="external" size={16} /> View page
          </a>
        }
      />
      <div className="a-tabs big">
        {TABS.map((t) => (
          <button key={t.id} type="button" className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="a-stack">
        {tab === 'home' && <HomeEditor />}
        {tab === 'about' && <AboutEditor />}
        {tab === 'products' && <ProductsPageEditor />}
        {tab === 'contact' && <ContactPageEditor />}
      </div>
    </>
  );
}
