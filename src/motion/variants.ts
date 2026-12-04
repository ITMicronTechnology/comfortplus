import type { Variants } from 'framer-motion';

/** Fade + rise, used for text blocks and section headers. */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

/** Container that staggers its children in on scroll. */
export const staggerContainer = (stagger = 0.09, delayChildren = 0): Variants => ({
  hidden: {},
  show: {
    transition: { staggerChildren: stagger, delayChildren },
  },
});

/** Card entrance used inside staggered grids. */
export const cardIn: Variants = {
  hidden: { opacity: 0, y: 34, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

/** Image reveal with a slight scale-down-to-rest, gives photography a settling feel. */
export const imageReveal: Variants = {
  hidden: { opacity: 0, scale: 1.08 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } },
};

/** Default viewport settings for scroll-triggered reveals. */
export const viewportOnce = { once: true, margin: '-80px 0px -80px 0px' } as const;

export const EASE_SIGNATURE = [0.22, 1, 0.36, 1] as const;
