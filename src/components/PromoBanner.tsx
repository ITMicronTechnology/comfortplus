import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import type { Promotion } from '../types';
import { useSite } from '../context/SiteContext';
import { trackEvent } from '../utils/analytics';

const EASE = [0.22, 1, 0.36, 1] as const;

export function PromoCta({ promo, className }: { promo: Promotion; className: string }) {
  if (!promo.ctaLabel || !promo.ctaLink) return null;
  const onClick = () => trackEvent(`promo_click:${promo.title || promo.id}`);
  return /^https?:\/\//.test(promo.ctaLink) ? (
    <a className={className} href={promo.ctaLink} target="_blank" rel="noopener noreferrer" onClick={onClick}>
      {promo.ctaLabel}
    </a>
  ) : (
    <Link className={className} to={promo.ctaLink} onClick={onClick}>
      {promo.ctaLabel}
    </Link>
  );
}

function Slide({ promo }: { promo: Promotion }) {
  const { alt } = useSite();
  return (
    <div className={`promo-slide tone-${promo.tone}`}>
      {promo.image && <img src={promo.image} alt={alt(promo.image, promo.title)} />}
      <div className="promo-copy">
        {promo.badge && <span className="promo-badge">{promo.badge}</span>}
        {promo.title && <h3>{promo.title}</h3>}
        {promo.subtitle && <p>{promo.subtitle}</p>}
        <div className="promo-actions">
          <PromoCta promo={promo} className="btn btn-brass btn-sm" />
          {promo.code && (
            <span className="promo-code">
              Code <strong>{promo.code}</strong>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/** Rotating banner/discount slider. Renders nothing when no promotion is live for the placement. */
export default function PromoBanner({ placement }: { placement: 'home-slider' | 'products-banner' }) {
  const list = useSite().promos(placement);
  const [idx, setIdx] = useState(0);
  const count = list.length;
  const current = count ? idx % count : 0;

  useEffect(() => {
    if (count < 2) return;
    const t = window.setInterval(() => setIdx((i) => (i + 1) % count), 6000);
    return () => window.clearInterval(t);
  }, [count]);

  if (!count) return null;
  const promo = list[current];

  return (
    <section className={`promo-wrap ${placement}`}>
      <div className="wrap">
        <div className="promo-frame">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={promo.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.45, ease: EASE }}
            >
              <Slide promo={promo} />
            </motion.div>
          </AnimatePresence>
          {count > 1 && (
            <>
              <button type="button" className="promo-nav prev" aria-label="Previous offer" onClick={() => setIdx((current - 1 + count) % count)}>
                ‹
              </button>
              <button type="button" className="promo-nav next" aria-label="Next offer" onClick={() => setIdx((current + 1) % count)}>
                ›
              </button>
              <div className="promo-dots">
                {list.map((p, i) => (
                  <button key={p.id} type="button" aria-label={`Show offer ${i + 1}`} className={i === current ? 'on' : ''} onClick={() => setIdx(i)} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
