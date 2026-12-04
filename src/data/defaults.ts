import type { SiteContent } from '../types';
import { CATEGORIES } from './categories';
import { PRODUCTS } from './products';
import { CONTACT } from './contact';
import { slugify } from '../utils/slug';

/** The site as it ships. Anything saved in the admin panel overrides these values. */
export const DEFAULT_CONTENT: SiteContent = {
  brand: {
    siteName: 'Comfort+',
    logo: '/images/comfort-plus-logo.png',
    logoRound: '/images/comfort-plus-logo-round.png',
    poweredBy: 'MetroPlus',
    favicon: '/favicon.png',
  },
  theme: { ink: '#0B4232', brass: '#B58A4A', linen: '#F4EFE4', paper: '#FBF8F2', charcoal: '#202B29' },
  seo: {
    title: 'Comfort+ | Premium Hotel Supplies, Sri Lanka',
    description:
      'Comfort+, powered by MetroPlus, imports and distributes premium hotel amenities — linen, toiletries and guest essentials — to hotels and resorts across Sri Lanka. Request a wholesale quote, sent straight to WhatsApp.',
  },
  announcement: { enabled: false, text: 'Now taking orders for the 2026 season.', linkLabel: 'Request a quote', link: '/contact' },
  home: {
    eyebrow: 'Powered by MetroPlus · Hospitality Textiles & Amenities',
    titleBefore: 'Comfort, ',
    titleEm: 'redefined',
    titleAfter: ' for every guest.',
    lead:
      'Comfort+ imports and distributes premium hotel amenities — linen, toiletries and guest essentials — sourced from trusted manufacturers abroad and locally. Specified by GSM and thread count, not by guesswork.',
    primaryCta: 'Browse Catalogue',
    secondaryCta: 'Request a Quote',
    heroImages: ['/images/home/hero-towels.jpg', '/images/home/hero-bedlinen.jpg', '/images/home/hero-amenities.jpg'],
    catEyebrow: 'Catalogue',
    catTitle: 'Browse by category',
    catText:
      'Eight categories, one procurement contact. Everything below ships from a single Colombo warehouse on a standing order or a one-time top-up.',
    bestEyebrow: 'Best Sellers',
    bestTitle: 'Top selling products',
    bestText:
      'The products procurement teams trust and reorder every quarter. Request a quote to quickly build your purchasing list.',
    whyEyebrow: 'Why Comfort+',
    whyTitle: 'Consistency your guests never notice — and never should.',
    whyText:
      "A towel that thins after twenty washes shows up in reviews before it shows up on an invoice. Every product is vetted before it's approved for our catalogue, so what arrives on your next reorder matches the sample you approved on day one.",
    whyCta: 'Our Story',
    whyImage: '/images/home/hero-bedlinen.jpg',
    facts: [
      { num: '2025', h: 'Launching', p: 'Comfort+ launches December 2025, built for hotels from day one.' },
      { num: 'MetroPlus', h: 'Powered by', p: 'Comfort+ operates under the MetroPlus group.' },
      { num: '48hr', h: 'Standard delivery', p: 'Colombo warehouse dispatch, tracked to your loading dock.' },
      { num: 'Global', h: 'Sourced abroad & locally', p: 'Every manufacturer is vetted before a product earns the Comfort+ name.' },
    ],
    ctaTitle: 'Ready to spec your next order?',
    ctaText: "Send us your room count and star rating — we'll return a quote within one business day, straight to WhatsApp.",
    ctaButton: 'Request Quote',
    showCategories: true,
    showBestsellers: true,
    showWhy: true,
    showFacts: true,
  },
  about: {
    eyebrow: 'Powered by MetroPlus · Launching December 2025',
    title: 'Comfort Redefined for Every Guest.',
    text:
      'Comfort+ is an import-based distributor of premium, customizable hotel amenity products — sourcing from trusted manufacturers abroad and locally, and bringing it all to Sri Lankan hospitality under one brand.',
    approachImage: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=800&q=70',
    approachEyebrow: 'Our Approach',
    approachTitle: 'We vet before we import.',
    approachParagraphs: [
      "Comfort+ sources everything we carry — from linen and toiletries to guest amenities — from manufacturers we've checked for quality and reliability first. Nothing carries the Comfort+ name until it's earned it.",
      "That's the model: import-based distribution, done deliberately, so hotels get world-class amenities without paying for guesswork.",
    ],
    foundationsEyebrow: 'Our Foundations',
    foundationsTitle: 'Vision, mission, and the promise behind them.',
    cards: [
      { tag: 'Vision', title: "Where we're headed", text: "To be Sri Lanka's most trusted and preferred hotel amenity supplier — known for reliability, customization, and comfort." },
      { tag: 'Mission', title: 'Why we exist', text: 'To supply hotels and hospitality establishments with world-class amenities that enhance guest comfort, while maintaining cost efficiency and brand identity.' },
      { tag: 'Brand Promise', title: 'What we stand for', text: '"Comfort Redefined for Every Guest." Every product we import and distribute is chosen to make that promise real, order after order.' },
    ],
    standardsEyebrow: 'Standards',
    standardsTitle: 'Certified quality',
    standardsText: 'We hold ourselves to a documented standard before any manufacturer makes our approved list.',
    certificate: {
      tag: 'ISO 9001',
      title: 'Certified quality management',
      text: "Comfort+ holds ISO 9001 certification. Because our certificate references client-specific records, we don't publish it directly online — a sealed copy confirming our certification is available to any customer on request.",
    },
    ctaTitle: 'Want to see samples before you order?',
    ctaText: "We'll send a swatch pack — towel, sheet, and amenity samples — to any property island-wide.",
    ctaButton: 'Request Samples',
  },
  productsPage: {
    eyebrow: 'Full Catalogue',
    title: 'Every SKU, specified.',
    text: 'Filter by category. No prices listed here — tap "Request Quote" and we\'ll price it for your order size.',
    ctaTitle: "Can't find a spec you need?",
    ctaText: "We source outside the standing catalogue for larger contracts — tell us the room count and finish you're after.",
  },
  contactPage: {
    eyebrow: 'Get in Touch',
    title: 'Tell us your room count.',
    text: 'Submitting this form opens WhatsApp with everything filled in — nothing gets lost, and you can send it in one tap. For urgent restocks, message us directly any time.',
    formTitle: 'Request a quote',
  },
  contact: { ...CONTACT },
  social: {
    facebook: 'https://www.facebook.com/profile.php?id=61588168000237',
    instagram: 'https://www.instagram.com/comfort_plus._/',
    tiktok: 'https://www.tiktok.com/@comfortplus_11',
    whatsappGreeting: "Hi Comfort+, I'd like to ask about your hotel supplies.",
  },
  footer: {
    about:
      'Premium hotel amenities, imported from trusted manufacturers abroad and locally, and distributed island-wide under the Comfort+ brand.',
    copyright: 'ComfortPlus — a MetroPlus company. All rights reserved.',
    location: 'MTH Maharagama, Sri Lanka',
  },
  categories: CATEGORIES.map((c) => ({ ...c })),
  products: PRODUCTS.map((p, i) => ({ ...p, id: p.id ?? `${slugify(p.name, p.spec)}-${i}` })),
  promotions: [],
  media: [],
};

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** Deep-merges saved content over defaults so fields added in later versions always exist. */
function merge<T>(base: T, over: unknown): T {
  if (over === undefined || over === null) return base;
  if (Array.isArray(base)) return (Array.isArray(over) ? over : base) as T;
  if (isObj(base)) {
    if (!isObj(over)) return base;
    const out: Record<string, unknown> = { ...base };
    for (const k of Object.keys(over)) out[k] = k in base ? merge((base as Record<string, unknown>)[k], over[k]) : over[k];
    return out as T;
  }
  return (typeof over === typeof base ? over : base) as T;
}

export function normalizeContent(raw: unknown): SiteContent {
  const c = merge(DEFAULT_CONTENT, raw);
  c.products = c.products.map((p, i) => ({ ...p, id: p.id || `${slugify(p.name, p.spec)}-${i}` }));
  return c;
}
