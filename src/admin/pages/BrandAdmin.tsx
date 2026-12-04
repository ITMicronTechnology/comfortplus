import { useAdmin } from '../AdminContext';
import { DEFAULT_CONTENT } from '../../data/defaults';
import { shade } from '../../utils/color';
import { Card, ColorField, Grid, ImageField, PageHeader, TextArea, TextInput, Toggle } from '../ui';

export default function BrandAdmin() {
  const { draft, patch } = useAdmin();
  const { brand, theme, seo, announcement } = draft;

  return (
    <>
      <PageHeader title="Brand, theme & SEO" subtitle="Logos, colours, the announcement bar and how the site appears on Google." />
      <div className="a-stack">
        <Card title="Announcement bar" subtitle="A thin strip across the top of every page — great for short offers">
          <Toggle label="Show announcement bar" checked={announcement.enabled} onChange={(v) => patch('announcement', { enabled: v })} />
          <Grid>
            <TextInput label="Message" value={announcement.text} onChange={(v) => patch('announcement', { text: v })} wide />
            <TextInput label="Link text" value={announcement.linkLabel} onChange={(v) => patch('announcement', { linkLabel: v })} />
            <TextInput label="Link" value={announcement.link} onChange={(v) => patch('announcement', { link: v })} hint="/contact, /products or https://…" />
          </Grid>
          {announcement.enabled && (
            <div className="a-announce-preview" style={{ background: theme.ink, color: theme.linen }}>
              {announcement.text} {announcement.linkLabel && <strong style={{ color: shade(theme.brass, 0.32) }}>{announcement.linkLabel} →</strong>}
            </div>
          )}
        </Card>

        <Card title="Logos">
          <Grid>
            <TextInput label="Business name" value={brand.siteName} onChange={(v) => patch('brand', { siteName: v })} />
            <TextInput label="“Powered by” line" value={brand.poweredBy} onChange={(v) => patch('brand', { poweredBy: v })} hint="Shown under the footer logo. Empty to hide." />
          </Grid>
          <div className="a-grid cols-3">
            <ImageField label="Header logo" value={brand.logo} onChange={(v) => patch('brand', { logo: v })} compact />
            <ImageField label="Footer logo (round)" value={brand.logoRound} onChange={(v) => patch('brand', { logoRound: v })} compact />
            <ImageField label="Browser tab icon" value={brand.favicon} onChange={(v) => patch('brand', { favicon: v })} compact />
          </div>
        </Card>

        <Card
          title="Colours"
          subtitle="The whole site re-colours from these five values"
          actions={
            <button type="button" className="a-btn a-btn-ghost" onClick={() => patch('theme', DEFAULT_CONTENT.theme)}>
              Reset colours
            </button>
          }
        >
          <div className="a-editor-split">
            <div className="a-grid cols-2">
              <ColorField label="Primary (deep green)" value={theme.ink} onChange={(v) => patch('theme', { ink: v })} />
              <ColorField label="Accent (brass)" value={theme.brass} onChange={(v) => patch('theme', { brass: v })} />
              <ColorField label="Soft background (linen)" value={theme.linen} onChange={(v) => patch('theme', { linen: v })} />
              <ColorField label="Page background (paper)" value={theme.paper} onChange={(v) => patch('theme', { paper: v })} />
              <ColorField label="Body text" value={theme.charcoal} onChange={(v) => patch('theme', { charcoal: v })} />
            </div>
            <div className="a-theme-preview" style={{ background: theme.paper, color: theme.charcoal }}>
              <span style={{ color: theme.brass }} className="a-tp-eyebrow">Preview</span>
              <h3 style={{ color: theme.ink }}>
                Comfort, <em>redefined</em>.
              </h3>
              <p>Body text looks like this on the page background.</p>
              <div className="a-tp-row">
                <span className="a-tp-btn" style={{ background: theme.brass }}>Browse Catalogue</span>
                <span className="a-tp-btn" style={{ background: theme.ink }}>Request Quote</span>
              </div>
              <div className="a-tp-band" style={{ background: theme.linen }}>Alternate section background</div>
            </div>
          </div>
        </Card>

        <Card title="Search engines & sharing" subtitle="What Google and WhatsApp/Facebook previews show">
          <TextInput label="Page title" value={seo.title} onChange={(v) => patch('seo', { title: v })} wide hint={`${seo.title.length} characters — aim for under 60`} />
          <TextArea label="Description" value={seo.description} onChange={(v) => patch('seo', { description: v })} hint={`${seo.description.length} characters — aim for 120–160`} />
          <div className="a-serp">
            <span className="a-serp-url">comfortplus.lk</span>
            <span className="a-serp-title">{seo.title}</span>
            <span className="a-serp-desc">{seo.description.slice(0, 160)}{seo.description.length > 160 ? '…' : ''}</span>
          </div>
        </Card>
      </div>
    </>
  );
}
