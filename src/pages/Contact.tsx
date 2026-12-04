import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import PageTransition from '../components/PageTransition';
import Reveal from '../components/Reveal';
import QuotePanel from '../components/QuotePanel';
import { useQuote } from '../context/QuoteContext';
import { useSite } from '../context/SiteContext';
import { resolveQuoteItem } from '../utils/resolveQuoteItem';
import { trackEvent } from '../utils/analytics';

interface FormState {
  name: string;
  property: string;
  email: string;
  phone: string;
  rooms: string;
  catSlug: string;
  notes: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Contact() {
  const { quote, clearQuote } = useQuote();
  const { content } = useSite();
  const CATEGORIES = content.categories;
  const CONTACT = content.contact;
  const pg = content.contactPage;
  const catLabel = (slug: string) => CATEGORIES.find((c) => c.slug === slug)?.label ?? slug;
  const [form, setForm] = useState<FormState>({
    name: '',
    property: '',
    email: '',
    phone: '',
    rooms: '',
    catSlug: CATEGORIES[0]?.slug ?? 'all',
    notes: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitted, setSubmitted] = useState<{ name: string; property: string; waUrl: string } | null>(null);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const nextErrors: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) nextErrors.name = 'This field is required.';
    if (!form.property.trim()) nextErrors.property = 'This field is required.';
    if (!form.email.trim()) nextErrors.email = 'This field is required.';
    else if (!EMAIL_RE.test(form.email.trim())) nextErrors.email = 'Enter a valid email address.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const resolvedItems = Object.keys(quote).map((id) => {
      const r = resolveQuoteItem(id, content.products);
      const code = r?.variant?.code ?? r?.product.code;
      const name = r ? `${r.displayName}${code ? ` (${code})` : ''}` : id;
      return { name, qty: quote[id] };
    });
    const items = resolvedItems.map((i) => `${i.name} × ${i.qty}`);

    const lines: string[] = [];
    lines.push("Hi Comfort+, I'd like a quote.");
    lines.push('');
    lines.push(`Name: ${form.name.trim()}`);
    lines.push(`Property: ${form.property.trim()}`);
    if (form.rooms.trim()) lines.push(`Room count: ${form.rooms.trim()}`);
    lines.push(`Category: ${form.catSlug === 'all' ? 'Full catalogue' : catLabel(form.catSlug)}`);
    lines.push(`Email: ${form.email.trim()}`);
    if (form.phone.trim()) lines.push(`Phone: ${form.phone.trim()}`);
    if (items.length) {
      lines.push('');
      lines.push('Items requested:');
      items.forEach((n) => lines.push(`- ${n}`));
    }
    if (form.notes.trim()) {
      lines.push('');
      lines.push(`Notes: ${form.notes.trim()}`);
    }

    const message = lines.join('\n');
    const waUrl = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;

    // Log the request in the admin panel (Leads). WhatsApp still opens either way.
    fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        name: form.name.trim(),
        property: form.property.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        rooms: form.rooms.trim(),
        category: form.catSlug === 'all' ? 'Full catalogue' : catLabel(form.catSlug),
        notes: form.notes.trim(),
        items: resolvedItems,
      }),
    }).catch(() => {});
    trackEvent('quote_submit');

    setSubmitted({ name: form.name.trim(), property: form.property.trim(), waUrl });
    clearQuote();

    window.setTimeout(() => {
      window.location.href = waUrl;
    }, 700);
  }

  return (
    <PageTransition>
      <section className="page-hero">
        <div className="wrap">
          <span className="crumbs">
            <Link to="/">Home</Link> / Contact
          </span>
          <span className="eyebrow">{pg.eyebrow}</span>
          <h1>{pg.title}</h1>
          <p>{pg.text}</p>
        </div>
      </section>

      <section>
        <div className="wrap contact-grid">
          <Reveal className="contact-info" as="div">
            <div className="item">
              <div className="ico">P</div>
              <div>
                <h4>Phone &amp; WhatsApp</h4>
                <p>
                  <a href={`tel:${CONTACT.phoneHref}`}>{CONTACT.phone}</a>
                </p>
                <a className="wa-link" href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('whatsapp_click')}>
                  Chat on WhatsApp →
                </a>
              </div>
            </div>
            <div className="item">
              <div className="ico">E</div>
              <div>
                <h4>Email</h4>
                <p>
                  <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
                </p>
              </div>
            </div>
            <div className="item">
              <div className="ico">A</div>
              <div>
                <h4>Warehouse</h4>
                <p>{CONTACT.address}</p>
              </div>
            </div>
            <div className="item">
              <div className="ico">H</div>
              <div>
                <h4>Hours</h4>
                <p>{CONTACT.hours}</p>
              </div>
            </div>
            <a
              className="map-plate"
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.address)}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open our location in Google Maps"
            />
          </Reveal>

          <Reveal className="form-card" as="div" delay={0.1}>
            <h3 style={{ marginBottom: 22, fontSize: 22 }}>{pg.formTitle}</h3>

            <QuotePanel />

            <AnimatePresence mode="wait" initial={false}>
              {submitted ? (
                <motion.div
                  key="success"
                  className="success-panel"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                >
                  <h4>Thanks, {submitted.name}.</h4>
                  <p>
                    Opening WhatsApp now with your request filled in for <strong>{submitted.property}</strong> — just
                    hit send on the app.
                  </p>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  noValidate
                  onSubmit={handleSubmit}
                  initial={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="two-col">
                    <div className={`field${errors.name ? ' error' : ''}`}>
                      <label htmlFor="c-name">Full name</label>
                      <input
                        id="c-name"
                        type="text"
            
                        value={form.name}
                        onChange={(e) => update('name', e.target.value)}
                      />
                      {errors.name && <span className="err-msg">{errors.name}</span>}
                    </div>
                    <div className={`field${errors.property ? ' error' : ''}`}>
                      <label htmlFor="c-property">Property name</label>
                      <input
                        id="c-property"
                        type="text"
                
                        value={form.property}
                        onChange={(e) => update('property', e.target.value)}
                      />
                      {errors.property && <span className="err-msg">{errors.property}</span>}
                    </div>
                  </div>

                  <div className="two-col">
                    <div className={`field${errors.email ? ' error' : ''}`}>
                      <label htmlFor="c-email">Email</label>
                      <input
                        id="c-email"
                        type="email"
                      
                        value={form.email}
                        onChange={(e) => update('email', e.target.value)}
                      />
                      {errors.email && <span className="err-msg">{errors.email}</span>}
                    </div>
                    <div className="field">
                      <label htmlFor="c-phone">Phone</label>
                      <input
                        id="c-phone"
                        type="tel"
        
                        value={form.phone}
                        onChange={(e) => update('phone', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="two-col">
                    <div className="field">
                      <label htmlFor="c-rooms">Room count</label>
                      <input
                        id="c-rooms"
                        type="number"
                  
                        value={form.rooms}
                        onChange={(e) => update('rooms', e.target.value)}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="c-cat">Category of interest</label>
                      <select id="c-cat" value={form.catSlug} onChange={(e) => update('catSlug', e.target.value)}>
                        {CATEGORIES.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.label}
                          </option>
                        ))}
                        <option value="all">Full catalogue</option>
                      </select>
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="c-notes">Tell us more</label>
                    <textarea
                      id="c-notes"
                   
                      value={form.notes}
                      onChange={(e) => update('notes', e.target.value)}
                    />
                  </div>

                  <button type="submit" className="btn btn-brass btn-full">
                    Send Request via WhatsApp
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </Reveal>
        </div>
      </section>
    </PageTransition>
  );
}
