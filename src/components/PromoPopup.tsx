import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useSite } from '../context/SiteContext';
import { PromoCta } from './PromoBanner';
import { useIntroDone } from './IntroSplash';

const SEEN_KEY = 'cp_popup_seen';

/** One-time offer popup — each popup promotion is shown once per browser session. */
export default function PromoPopup() {
  const { promos, alt } = useSite();
  const { pathname } = useLocation();
  const promo = promos('popup')[0];
  const [open, setOpen] = useState(false);
  const introDone = useIntroDone();

  useEffect(() => {
    if (!introDone || !promo || pathname === '/contact') return;
    let seen: string[] = [];
    try {
      seen = JSON.parse(sessionStorage.getItem(SEEN_KEY) || '[]');
    } catch {
      /* ignore */
    }
    if (seen.includes(promo.id)) return;
    const t = window.setTimeout(() => {
      setOpen(true);
      try {
        sessionStorage.setItem(SEEN_KEY, JSON.stringify([...seen, promo.id]));
      } catch {
        /* ignore */
      }
    }, 2500);
    return () => window.clearTimeout(t);
  }, [promo, pathname, introDone]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <AnimatePresence>
      {open && promo && (
        <motion.div className="promo-popup-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
          <motion.div
            className="promo-popup"
            role="dialog"
            aria-modal="true"
            aria-label={promo.title || 'Special offer'}
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <button type="button" className="promo-popup-close" aria-label="Close" onClick={() => setOpen(false)}>
              ×
            </button>
            {promo.image && <img src={promo.image} alt={alt(promo.image, promo.title)} />}
            <div className="promo-popup-body">
              {promo.badge && <span className="promo-badge">{promo.badge}</span>}
              {promo.title && <h3>{promo.title}</h3>}
              {promo.subtitle && <p>{promo.subtitle}</p>}
              {promo.code && (
                <p className="promo-code">
                  Use code <strong>{promo.code}</strong>
                </p>
              )}
              <div onClick={() => setOpen(false)}>
                <PromoCta promo={promo} className="btn btn-brass btn-full" />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
