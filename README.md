# Comfort+ — React + TypeScript

A React 19 + TypeScript + Framer Motion rebuild of the Comfort+ hotel-supplies site (originally static HTML/CSS/JS). Same brand, same 79-product catalogue, same WhatsApp-quote workflow — now a proper single-page app with animated imagery throughout.

## Getting started

```bash
npm install
npm run dev       # start the dev server (http://localhost:5173)
npm run build     # type-check + production build to dist/
npm run preview   # preview the production build locally
npm run lint      # oxlint
```

Requires Node 18+.

## Admin panel (`/admin`)

`npm run dev` now also runs a small built-in API, so the admin works at **http://localhost:5173/admin**.

- **Default password:** `comfortplus-admin`. Change it straight away in *Settings*, or set `ADMIN_PASSWORD` before the first start.
- **What you can manage:** visitors/analytics, quote requests (leads), products (photos, gallery, sizes, discount badges, hide/show), categories, banners & discounts (home slider, products-page banner, popup offer — with start/end dates and promo codes), media library (upload + title/alt/caption/tags per photo), all page text, logos, colours, SEO, announcement bar, contact details and social links.
- Edits are drafts until you press **Publish changes**.
- **Data** lives in `server/data/` (`site.json`, `analytics.json`, `leads.json`, `auth.json`, `uploads/`) — back this folder up. Override the location with `CP_DATA_DIR`.

### Production

```bash
npm run build
npm start          # serves dist/ + API on http://localhost:3000 (PORT to change)
```

The admin needs this Node server. On plain static hosting (no Node) the public site still works with its built-in default content, but the admin, tracking and lead logging won't.

## What changed vs. the original site

- **Framework**: 4 static HTML pages → a Vite + React Router SPA (`Home`, `Products`, `About`, `Contact`).
- **Data**: `data.js` → typed `src/data/{products,categories,contact}.ts` (all 79 SKUs carried over 1:1).
- **State**: the old `localStorage`-driven vanilla JS quote list → a `QuoteContext` (`src/context/QuoteContext.tsx`) with the same `cp_quote` storage key, so it's a drop-in behavioral match.
- **Motion**: Framer Motion is layered onto every image and card — the homepage hero photo stack animates in with a spring on load, category/product photos scale on hover, grids stagger into view on scroll, the WhatsApp and quote-list pills spring in, and routes cross-fade via `AnimatePresence`. `prefers-reduced-motion` is respected globally (see `index.css`).
- **Styling**: the original ink/brass/linen palette, Fraunces/Manrope type pairing, and the dashed "spec-tag" signature element are preserved as-is in `src/index.css` — this was already a distinctive, non-generic design, so the conversion keeps it rather than replacing it.

## Uniform product sizing

The original site used `object-fit: cover` on product photos, which cropped tall items (bottles, towels) to fill a fixed 200px box. Product cards are now:

- a fixed **1:1 image area** with `object-fit: contain` on a soft gradient, so the *entire* product stays visible and every tile is the same size regardless of the source photo's aspect ratio;
- **equal height** across a row (`height:100%` + flex column, button pinned to the bottom with `margin-top:auto`);
- **name clamped to two lines** with a matching `min-height`, so specs, codes, and buttons line up across the grid even when names differ in length.

## Responsive behaviour

| Viewport | Product / category columns |
| --- | --- |
| > 1000px | 4 |
| 700–1000px | 3 |
| 380–700px | 2 |
| < 380px | 1 |

Other breakpoint work:

- Navigation collapses to an animated drawer at **980px** — and unlike the original (which simply hid the search box on mobile), the drawer contains the **search field and Request Quote CTA**, so nothing is lost on a phone.
- Product cards compact below 560px: the "Quantity" label drops, the stepper shrinks, and type scales down so the card never overflows at 320px.
- Headings use `clamp()` so they scale fluidly instead of jumping between breakpoints.
- Form inputs are `16px` to stop iOS Safari auto-zooming on focus.
- The footer gains bottom padding on mobile so the floating WhatsApp / quote pills never cover content.

## Animations

Motion is centralised in `src/motion/variants.ts` on a single signature easing curve (`cubic-bezier(.22,1,.36,1)`) so everything feels like one system:

- hero photo stack springs in with staggered rotation, straightens on hover;
- product/category images scale on hover, cards lift with a soft shadow;
- grids stagger into view on scroll (`Reveal` / `StaggerGrid`), each element animating only once;
- filtering the catalogue reflows via `layout` + `AnimatePresence` instead of snapping;
- animated header (shadow + height shrink on scroll), sliding nav underline (`layoutId`), hamburger that morphs to an X;
- a thin brass scroll-progress bar, spring-mounted floating buttons, and animated quote-count badge;
- all of it disabled under `prefers-reduced-motion`.

## Project structure

```
src/
  components/     Reusable UI: Header, Footer, ProductCard, CategoryCard,
                   QtyStepper, SpecTag, QuoteFloat, WhatsAppFloat, QuotePanel,
                   Reveal / StaggerGrid (scroll-triggered motion wrappers)
  context/        QuoteContext — the quote-list cart, persisted to localStorage
  data/           Typed product, category, and contact data
  motion/         Shared Framer Motion variants
  pages/          Home, Products, About, Contact
  types.ts        Product / Category / ContactInfo / QuoteMap types
public/images/    All original product, category, and hero photography
```

## Notes

- Images are served from `public/images/` as static assets referenced by absolute path (`/images/...`). If you deploy under a sub-path (not domain root), update those paths or set Vite's `base` config accordingly.
- The contact form builds the same WhatsApp deep link the original site did (`wa.me/<number>?text=...`) from the form fields plus whatever is in the quote list, then redirects to it after a short delay.
- Two images (the About page photo and the contact page map background) still point at their original Unsplash URLs, exactly as they did in the source site.
