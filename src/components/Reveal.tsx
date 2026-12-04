import { motion } from 'framer-motion';
import { useMemo, type ReactNode, type ElementType, type CSSProperties } from 'react';
import { fadeUp, viewportOnce } from '../motion/variants';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: ElementType;
  style?: CSSProperties;
}

/** Fades and rises a block into view the first time it scrolls into the viewport. */
export default function Reveal({ children, className, delay = 0, as = 'div', style }: RevealProps) {
  const MotionTag = useMemo(() => motion.create(as as ElementType), [as]);
  return (
    <MotionTag
      className={className}
      style={style}
      initial="hidden"
      whileInView="show"
      viewport={viewportOnce}
      variants={fadeUp}
      transition={{ delay }}
    >
      {children}
    </MotionTag>
  );
}
