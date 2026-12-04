import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useSite } from '../context/SiteContext';
import { DEFAULT_CONTENT } from '../data/defaults';

const EASE = [0.22, 1, 0.36, 1] as const;
const CURTAIN = [0.76, 0, 0.24, 1] as const;
const DURATION_MS = 2900;

const IntroContext = createContext(true);

/** True once the intro curtain starts lifting — use it to hold page entrance animations until then. */
export function useIntroDone() {
  return useContext(IntroContext);
}

interface SplashProps {
  logo: string;
  name: string;
  label: string;
}

function Splash({ logo, name, label, onSkip }: SplashProps & { onSkip: () => void }) {
  const reduce = useReducedMotion();

  if (reduce) {
    return (
      <motion.div className="intro" exit={{ opacity: 0 }} transition={{ duration: 0.4 }} onClick={onSkip}>
        <div className="intro-stage">
          <div className="intro-logo">
            <img src={logo} alt={name} />
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    // The wrapper stays mounted long enough for the curtain below to finish lifting.
    <motion.div
      className="intro"
      role="presentation"
      onClick={onSkip}
      exit={{ opacity: 1 }}
      transition={{ duration: 1 }}
    >
      <motion.div className="intro-layer ink" exit={{ y: '-100%' }} transition={{ duration: 0.95, ease: CURTAIN }}>
        <div className="intro-glow" />

        <motion.div className="intro-stage" exit={{ y: -60, opacity: 0, scale: 0.94 }} transition={{ duration: 0.5, ease: EASE }}>
          <div className="intro-mark">
            {/* expanding ripples once the logo lands */}
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="intro-ripple"
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: [0.6, 1.85], opacity: [0, 0.55, 0] }}
                transition={{ duration: 2.2, delay: 0.9 + i * 0.45, ease: 'easeOut', repeat: Infinity, repeatDelay: 0.25 }}
              />
            ))}

            {/* thin ring that draws itself in, then stays */}
            <svg className="intro-ring" viewBox="0 0 200 200">
              <motion.circle
                cx="100"
                cy="100"
                r="94"
                className="intro-ring-track"
                style={{ rotate: -90, transformOrigin: '50% 50%' }}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.2, delay: 0.15, ease: EASE }}
              />
            </svg>

            {/* glowing arcs that keep circling the logo */}
            <motion.svg
              className="intro-ring"
              viewBox="0 0 200 200"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 270, opacity: 1 }}
              transition={{
                rotate: { duration: 1.6, ease: 'linear', repeat: Infinity },
                opacity: { duration: 0.5, delay: 0.35 },
              }}
            >
              <circle cx="100" cy="100" r="94" className="intro-ring-dash" pathLength={1} strokeDasharray="0.24 0.76" />
              <circle cx="100" cy="100" r="94" className="intro-ring-dash faint" pathLength={1} strokeDasharray="0.08 0.92" strokeDashoffset={-0.5} />
              {/* bright comet head at the leading end of the main arc */}
              <circle cx="117.9" cy="192.3" r="4" className="intro-ring-head" />
            </motion.svg>

            {/* inner dotted ring turning the other way */}
            <motion.svg
              className="intro-ring inner"
              viewBox="0 0 200 200"
              initial={{ rotate: 0, opacity: 0 }}
              animate={{ rotate: -360, opacity: 1 }}
              transition={{
                rotate: { duration: 9, ease: 'linear', repeat: Infinity },
                opacity: { duration: 0.6, delay: 0.6 },
              }}
            >
              <circle cx="100" cy="100" r="94" className="intro-ring-dots" />
            </motion.svg>

            <motion.div
              className="intro-logo"
              initial={{ scale: 0.35, opacity: 0, rotate: -160, filter: 'blur(14px)' }}
              animate={{ scale: 1, opacity: 1, rotate: 0, filter: 'blur(0px)' }}
              transition={{ type: 'spring', stiffness: 120, damping: 14, mass: 0.9, delay: 0.25 }}
            >
              <img src={logo} alt={name} />
              {/* light sweep */}
              <motion.span
                className="intro-shine"
                initial={{ x: '-160%' }}
                animate={{ x: '160%' }}
                transition={{ duration: 0.9, delay: 1.15, ease: 'easeInOut' }}
              />
            </motion.div>

            {/* sparkles */}
            {[
              { x: -112, y: -58, d: 1.2 },
              { x: 118, y: -30, d: 1.35 },
              { x: 96, y: 92, d: 1.5 },
              { x: -98, y: 80, d: 1.62 },
            ].map((s, i) => (
              <motion.span
                key={i}
                className="intro-spark"
                style={{ x: s.x, y: s.y }}
                initial={{ scale: 0, opacity: 0, rotate: 0 }}
                animate={{ scale: [0, 1.2, 0], opacity: [0, 1, 0], rotate: 90 }}
                transition={{ duration: 0.9, delay: s.d, ease: 'easeOut' }}
              />
            ))}
          </div>

          <motion.span
            className="intro-eyebrow"
            initial={{ opacity: 0, letterSpacing: '0.6em' }}
            animate={{ opacity: 1, letterSpacing: '0.22em' }}
            transition={{ duration: 1.1, delay: 0.95, ease: EASE }}
          >
            {label}
          </motion.span>

          <div className="intro-progress">
            <motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: DURATION_MS / 1000 - 0.2, ease: [0.65, 0, 0.35, 1] }} />
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

const D = DEFAULT_CONTENT.brand;

/** Branded logo intro shown on every load / reload. Click anywhere (or Enter / Esc) to skip. */
export function IntroProvider({
  children,
  logo = D.logoRound,
  name = D.siteName,
  label = `Powered by ${D.poweredBy}`,
}: { children: ReactNode } & Partial<SplashProps>) {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(true);
  const finish = useCallback(() => setShow(false), []);

  useEffect(() => {
    const t = window.setTimeout(finish, reduce ? 800 : DURATION_MS);
    const onKey = (e: KeyboardEvent) => (e.key === 'Escape' || e.key === 'Enter') && finish();
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [finish, reduce]);

  // lock scrolling while the intro covers the page
  useEffect(() => {
    if (!show) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = prev;
    };
  }, [show]);

  return (
    <IntroContext.Provider value={!show}>
      {children}
      <AnimatePresence>{show && <Splash key="intro" logo={logo} name={name} label={label} onSkip={finish} />}</AnimatePresence>
    </IntroContext.Provider>
  );
}

/** Public-site intro: uses the logo and "Powered by" line edited in the admin panel. */
export function SiteIntroProvider({ children }: { children: ReactNode }) {
  const { brand } = useSite().content;
  return (
    <IntroProvider logo={brand.logoRound} name={brand.siteName} label={brand.poweredBy ? `Powered by ${brand.poweredBy}` : brand.siteName}>
      {children}
    </IntroProvider>
  );
}
