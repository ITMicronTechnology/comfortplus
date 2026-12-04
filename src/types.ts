export interface ProductVariant {
  size: string;
  code?: string;
   images?: string[];
}

export interface Product {
  /** Stable id used by the admin panel */
  id?: string;
  code?: string;
  /** Optional discount badge, e.g. "15% OFF" */
  discount?: string;
  /** Hide from the public catalogue without deleting */
  hidden?: boolean;
  name: string;
  spec: string;
  cat: string;
  bestseller: boolean;
  img: string;
  /** Optional gallery — extra angles/detail shots shown in the Quick View popup.
   *  If omitted, the popup falls back to just `img`. */
  images?: string[];
  /** Optional size variants — shows a size dropdown instead of one fixed size.
   *  Each variant has its own product code for quote tracking. */
  variants?: ProductVariant[];
}

export interface Category {
  slug: string;
  label: string;
  eyebrow: string;
  img: string;
  comingSoon: boolean;
}

export interface ContactInfo {
  phone: string;
  phoneHref: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
}

/** code -> quantity */
export type QuoteMap = Record<string, number>;

/* ---------------------------------------------------------------- admin-editable site content */

export interface Fact { num: string; h: string; p: string; }
export interface TextCard { tag: string; title: string; text: string; }

export type PromoPlacement = 'home-slider' | 'products-banner' | 'popup';

export interface Promotion {
  id: string;
  enabled: boolean;
  placement: PromoPlacement;
  image: string;
  /** Small pill such as "20% OFF" */
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaLink: string;
  /** Optional promo code shown on the banner */
  code: string;
  /** ISO dates (YYYY-MM-DD); empty = no limit */
  startDate: string;
  endDate: string;
  /** Text colour over the image */
  tone: 'light' | 'dark';
}

export interface MediaItem {
  url: string;
  title: string;
  alt: string;
  caption: string;
  tags: string;
  addedAt: number;
}

export interface SiteContent {
  brand: { siteName: string; logo: string; logoRound: string; poweredBy: string; favicon: string };
  theme: { ink: string; brass: string; linen: string; paper: string; charcoal: string };
  seo: { title: string; description: string };
  announcement: { enabled: boolean; text: string; linkLabel: string; link: string };
  home: {
    eyebrow: string; titleBefore: string; titleEm: string; titleAfter: string; lead: string;
    primaryCta: string; secondaryCta: string;
    heroImages: string[];
    catEyebrow: string; catTitle: string; catText: string;
    bestEyebrow: string; bestTitle: string; bestText: string;
    whyEyebrow: string; whyTitle: string; whyText: string; whyCta: string; whyImage: string;
    facts: Fact[];
    ctaTitle: string; ctaText: string; ctaButton: string;
    showCategories: boolean; showBestsellers: boolean; showWhy: boolean; showFacts: boolean;
  };
  about: {
    eyebrow: string; title: string; text: string;
    approachImage: string; approachEyebrow: string; approachTitle: string; approachParagraphs: string[];
    foundationsEyebrow: string; foundationsTitle: string; cards: TextCard[];
    standardsEyebrow: string; standardsTitle: string; standardsText: string; certificate: TextCard;
    ctaTitle: string; ctaText: string; ctaButton: string;
  };
  productsPage: { eyebrow: string; title: string; text: string; ctaTitle: string; ctaText: string };
  contactPage: { eyebrow: string; title: string; text: string; formTitle: string };
  contact: ContactInfo;
  social: { facebook: string; instagram: string; tiktok: string; whatsappGreeting: string };
  footer: { about: string; copyright: string; location: string };
  categories: Category[];
  products: Product[];
  promotions: Promotion[];
  media: MediaItem[];
}
