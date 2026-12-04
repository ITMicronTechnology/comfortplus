import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import PageTransition from '../components/PageTransition';
import Reveal from '../components/Reveal';
import ProductCard from '../components/ProductCard';
import PromoBanner from '../components/PromoBanner';
import { useSite } from '../context/SiteContext';
import { staggerContainer } from '../motion/variants';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { content } = useSite();
  const CATEGORIES = content.categories;
  const pg = content.productsPage;
  const visible = useMemo(() => content.products.filter((p) => !p.hidden), [content.products]);

  const active = searchParams.get('cat') || 'all';
  const searchTerm = (searchParams.get('search') || '').trim().toLowerCase();

  const list = useMemo(() => {
    let result = active === 'all' ? visible.slice() : visible.filter((p) => p.cat === active);
    if (searchTerm) {
      result = result.filter(
        (p) => p.name.toLowerCase().includes(searchTerm) || (p.code ?? '').toLowerCase().includes(searchTerm)
      );
    }
    return result;
  }, [active, searchTerm, visible]);

  const activeCatObj = CATEGORIES.find((c) => c.slug === active);
  const showComingSoon = !list.length && activeCatObj?.comingSoon && !searchTerm;

  function selectCat(slug: string) {
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('cat');
    else next.set('cat', slug);
    next.delete('search');
    setSearchParams(next);
  }

  const heading = searchTerm ? `Results for "${searchParams.get('search')}"` : pg.title;
  const subheading = searchTerm
    ? `${list.length} product${list.length === 1 ? '' : 's'} found.`
    : pg.text;

  return (
    <PageTransition>
      <section className="page-hero">
        <div className="wrap">
          <span className="crumbs">
            <Link to="/">Home</Link> / Products
          </span>
          <span className="eyebrow">{pg.eyebrow}</span>
          <h1>{heading}</h1>
          <p>{subheading}</p>
        </div>
      </section>

      <PromoBanner placement="products-banner" />

      <section>
        <div className="wrap">
          <Reveal className="filters" as="div">
            <button type="button" className={`chip${active === 'all' ? ' active' : ''}`} onClick={() => selectCat('all')}>
              All Products
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.slug}
                type="button"
                className={`chip${active === c.slug ? ' active' : ''}`}
                onClick={() => selectCat(c.slug)}
              >
                {c.label}
              </button>
            ))}
          </Reveal>

          <AnimatePresence mode="wait">
            {showComingSoon ? (
              <motion.div
                key="coming-soon"
                className="empty-state"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                {activeCatObj?.label} is coming soon — we're finalising this range.{' '}
                <Link to="/contact">Ask us directly</Link> if you need something now.
              </motion.div>
            ) : list.length ? (
              <motion.div
                key={`grid-${active}-${searchTerm}`}
                className="products"
                layout
                initial="hidden"
                animate="show"
                exit={{ opacity: 0, y: -8 }}
                variants={staggerContainer(0.045)}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                {list.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                className="empty-state"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                No products match{searchTerm ? ` "${searchTerm}"` : ' this filter'} yet — try another category, or{' '}
                <Link to="/contact">ask us directly</Link>.
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <section className="cta-band">
        <Reveal className="wrap">
          <div>
            <h2>{pg.ctaTitle}</h2>
            <p>{pg.ctaText}</p>
          </div>
          <Link to="/contact" className="btn btn-ink">
            Request Quote
          </Link>
        </Reveal>
      </section>
    </PageTransition>
  );
}
