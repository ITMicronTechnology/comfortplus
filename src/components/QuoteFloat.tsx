import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuote } from '../context/QuoteContext';

const MotionLink = motion.create(Link);

export default function QuoteFloat() {
  const { count } = useQuote();

  return (
    <AnimatePresence>
      {count > 0 && (
        <MotionLink
          to="/contact"
          className="quote-float show"
          initial={{ opacity: 0, y: 24, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 340, damping: 26 }}
        >
          <span>Your quote list</span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={count}
              className="count"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {count}
            </motion.span>
          </AnimatePresence>
        </MotionLink>
      )}
    </AnimatePresence>
  );
}
