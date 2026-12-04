import { useAdmin } from '../AdminContext';
import { Card, Grid, PageHeader, TextArea, TextInput } from '../ui';

export default function ContactAdmin() {
  const { draft, patch } = useAdmin();
  const { contact, social, footer } = draft;

  return (
    <>
      <PageHeader title="Contact & social" subtitle="Used on the contact page, the WhatsApp button, quote form and footer." />
      <div className="a-stack">
        <Card title="Contact details">
          <Grid>
            <TextInput label="Phone (as displayed)" value={contact.phone} onChange={(v) => patch('contact', { phone: v })} placeholder="+94 77 773 0079" />
            <TextInput label="Phone (for dialing)" value={contact.phoneHref} onChange={(v) => patch('contact', { phoneHref: v.replace(/[^0-9+]/g, '') })} hint="Digits only, with country code" />
            <TextInput
              label="WhatsApp number"
              value={contact.whatsapp}
              onChange={(v) => patch('contact', { whatsapp: v.replace(/[^0-9]/g, '') })}
              hint="Country code + number, no + or spaces. Quote requests go here."
            />
            <TextInput label="Email" type="email" value={contact.email} onChange={(v) => patch('contact', { email: v })} />
            <TextInput label="Address" value={contact.address} onChange={(v) => patch('contact', { address: v })} wide />
            <TextInput label="Opening hours" value={contact.hours} onChange={(v) => patch('contact', { hours: v })} wide />
          </Grid>
          {contact.whatsapp && (
            <a className="a-link" href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer">
              Test WhatsApp link →
            </a>
          )}
        </Card>

        <Card title="WhatsApp button">
          <TextArea label="Pre-filled greeting" value={social.whatsappGreeting} onChange={(v) => patch('social', { whatsappGreeting: v })} rows={2} hint="Message visitors start with when they tap the floating WhatsApp button" />
        </Card>

        <Card title="Social media" subtitle="Leave a field empty to hide it from the footer">
          <Grid cols={1}>
            <TextInput label="Facebook URL" value={social.facebook} onChange={(v) => patch('social', { facebook: v })} />
            <TextInput label="Instagram URL" value={social.instagram} onChange={(v) => patch('social', { instagram: v })} />
            <TextInput label="TikTok URL" value={social.tiktok} onChange={(v) => patch('social', { tiktok: v })} />
          </Grid>
        </Card>

        <Card title="Footer">
          <TextArea label="About text" value={footer.about} onChange={(v) => patch('footer', { about: v })} />
          <Grid>
            <TextInput label="Copyright line" value={footer.copyright} onChange={(v) => patch('footer', { copyright: v })} hint="“© year” is added automatically" />
            <TextInput label="Location line" value={footer.location} onChange={(v) => patch('footer', { location: v })} />
          </Grid>
        </Card>
      </div>
    </>
  );
}
