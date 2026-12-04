import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface SpecTagProps {
  children: ReactNode;
  tilt?: 'left' | 'right';
  className?: string;
  animate?: boolean;
  delay?: number;
}

/** The dashed "spec tag" pill — Comfort+'s signature UI element. */
export default function SpecTag({ children, tilt = 'left', className = '', animate = false, delay = 0 }: SpecTagProps) {
  const cls = `spec-tag${tilt === 'right' ? ' tilt-r' : ''}${className ? ` ${className}` : ''}`;
  const rotation = tilt === 'right' ? 1.5 : -1.5;

  if (!animate) {
    return (
      <span className={cls}>
        <span className="dot" />
        {children}
      </span>
    );
  }

  return (
    <motion.span
      className={cls}
      initial={{ opacity: 0, rotate: rotation * 4, scale: 0.85, y: 10 }}
      animate={{ opacity: 1, rotate: rotation, scale: 1, y: 0 }}
      transition={{ duration: 0.55, delay, ease: [0.34, 1.56, 0.64, 1] }}
    >
      <span className="dot" />
      {children}
    </motion.span>
  );
}
