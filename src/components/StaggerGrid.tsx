import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { staggerContainer, viewportOnce } from '../motion/variants';

interface StaggerGridProps {
  children: ReactNode;
  className?: string;
  stagger?: number;
}

/** Reveals a grid of children with a staggered entrance the first time it scrolls into view. */
export default function StaggerGrid({ children, className, stagger = 0.09 }: StaggerGridProps) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={viewportOnce}
      variants={staggerContainer(stagger)}
    >
      {children}
    </motion.div>
  );
}
