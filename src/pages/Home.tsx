import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import PageTransition from '../components/PageTransition';
import Reveal from '../components/Reveal';
import StaggerGrid from '../components/StaggerGrid';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';
import PromoBanner from '../components/PromoBanner';
import { useSite } from '../context/SiteContext';
import { useIntroDone } from '../components/IntroSplash';

const EASE = [0.22, 1, 0.36, 1] as const;

export default function Home() {
  const { content, alt } = useSite();
  const introDone = useIntroDone();
  const h = content.home;
  const bestsellers = content.products.filter((p) => p.bestseller && !p.hidden);
  const heroAlts = ['Folded white hotel towels', 'Hotel bed linen detail', 'Hotel room amenities tray'];

  return (
    <PageTransition>
      {/* HERO */}
      <section className="hero">
        <div className="wrap">
          <div>
            <motion.span
              className="eyebrow"
              style={{ display: 'block', marginBottom: 14 }}
              initial={{ opacity: 0, y: 16 }}
              animate={introDone ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.55, ease: EASE }}
            >
              {h.eyebrow}
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={introDone ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
            >
              {h.titleBefore}
              {h.titleEm && <em>{h.titleEm}</em>}
              {h.titleAfter}
            </motion.h1>

            <motion.p
              className="lead"
              initial={{ opacity: 0, y: 22 }}
              animate={introDone ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.6, delay: 0.2, ease: EASE }}
            >
              {h.lead}
            </motion.p>

            <motion.div
              className="actions"
              initial={{ opacity: 0, y: 22 }}
              animate={introDone ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.6, delay: 0.3, ease: EASE }}
            >
              <Link to="/products" className="btn btn-brass">
                {h.primaryCta}
              </Link>
              <Link to="/contact" className="btn btn-outline">
                {h.secondaryCta}
              </Link>
            </motion.div>
          </div>

          <div className="hero-stack">
            <motion.div
              className="fold f1"
              initial={{ opacity: 0, x: -40, y: -20, rotate: -14 }}
              animate={introDone ? { opacity: 1, x: 0, y: 0, rotate: -4 } : undefined}
              whileHover={{ rotate: 0, scale: 1.03 }}
              transition={{ duration: 0.7, delay: 0.15, ease: EASE }}
            >
              <img src={h.heroImages[0]} alt={alt(h.heroImages[0], heroAlts[0])} />
            </motion.div>

            <motion.div
              className="fold f2"
              initial={{ opacity: 0, x: 40, y: 10, rotate: 12 }}
              animate={introDone ? { opacity: 1, x: 0, y: 0, rotate: 3 } : undefined}
              whileHover={{ rotate: 0, scale: 1.03 }}
              transition={{ duration: 0.7, delay: 0.3, ease: EASE }}
            >
              <img src={h.heroImages[1]} alt={alt(h.heroImages[1], heroAlts[1])} />
            </motion.div>

            <motion.div
              className="fold f3"
              initial={{ opacity: 0, x: -24, y: 30, rotate: -10 }}
              animate={introDone ? { opacity: 1, x: 0, y: 0, rotate: -2 } : undefined}
              whileHover={{ rotate: 0, scale: 1.03 }}
              transition={{ duration: 0.7, delay: 0.45, ease: EASE }}
            >
              <img src={h.heroImages[2]} alt={alt(h.heroImages[2], heroAlts[2])} />
            </motion.div>

           
          </div>
        </div>
      </section>

      <PromoBanner placement="home-slider" />

      {/* CATEGORIES */}
      {h.showCategories && (
      <section>
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <span className="eyebrow">{h.catEyebrow}</span>
              <h2>{h.catTitle}</h2>
            </div>
            <p>{h.catText}</p>
          </Reveal>

          <StaggerGrid className="categories">
            {content.categories.map((c) => (
              <CategoryCard key={c.slug} category={c} />
            ))}
          </StaggerGrid>
        </div>
      </section>
      )}

      {/* BESTSELLERS */}
      {h.showBestsellers && bestsellers.length > 0 && (
      <section className="alt">
        <div className="wrap">
          <Reveal className="section-head">
            <div>
              <span className="eyebrow">{h.bestEyebrow}</span>
              <h2>{h.bestTitle}</h2>
            </div>
            <p>{h.bestText}</p>
          </Reveal>

          <StaggerGrid className="products">
            {bestsellers.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </StaggerGrid>
        </div>
      </section>
      )}

      {/* WHY COMFORT+ */}
      {h.showWhy && (
      <section>
        <div className="wrap split">
          <Reveal>
            <span className="eyebrow">{h.whyEyebrow}</span>
            <h2>{h.whyTitle}</h2>
            <p>{h.whyText}</p>
            <Link to="/about" className="btn btn-ink">
              {h.whyCta}
            </Link>
          </Reveal>

          <motion.div
            className="split-img"
            initial={{ opacity: 0, scale: 1.08 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-80px 0px -80px 0px' }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <img src={h.whyImage} alt={alt(h.whyImage, 'Neatly made hotel bed')} />
          </motion.div>
        </div>
      </section>
      )}

      {/* FACTS */}
      {h.showFacts && h.facts.length > 0 && (
      <section className="alt" style={{ padding: 0 }}>
        <StaggerGrid className="facts" stagger={0.12}>
          {h.facts.map((f, i) => (
            <motion.div
              className="fact"
              key={i}
              variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } }}
            >
              <span className="num">{f.num}</span>
              <h4>{f.h}</h4>
              <p>{f.p}</p>
            </motion.div>
          ))}
        </StaggerGrid>
      </section>
      )}

      {/* CTA */}
      <section className="cta-band">
        <Reveal className="wrap">
          <div>
            <h2>{h.ctaTitle}</h2>
            <p>{h.ctaText}</p>
          </div>
          <Link to="/contact" className="btn btn-ink">
            {h.ctaButton}
          </Link>
        </Reveal>
      </section>
    </PageTransition>
  );
}
