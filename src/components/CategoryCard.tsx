import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import type { Category } from '../types';
import { cardIn, EASE_SIGNATURE } from '../motion/variants';

interface CategoryCardProps {
  category: Category;
}

export default function CategoryCard({ category }: CategoryCardProps) {
  return (
    <motion.div
      className="cat-card"
      variants={cardIn}
      whileHover={{ y: -7, boxShadow: '0 22px 40px rgba(15,53,56,.15)' }}
      transition={{ duration: 0.3, ease: EASE_SIGNATURE }}
    >
      <div className="img">
        <motion.img
          src={category.img}
          alt={category.label}
          loading="lazy"
          whileHover={{ scale: 1.07 }}
          transition={{ duration: 0.55, ease: EASE_SIGNATURE }}
        />
        {category.comingSoon && <span className="badge">Coming Soon</span>}
      </div>
      <div className="cat-body">
        <span className="eyebrow">{category.eyebrow}</span>
        <h3>{category.label}</h3>
        <Link to={`/products?cat=${category.slug}`} className="more">
          View range →
        </Link>
      </div>
    </motion.div>
  );
}
