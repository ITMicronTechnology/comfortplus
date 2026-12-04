import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useQuote } from '../context/QuoteContext';
import { resolveQuoteItem } from '../utils/resolveQuoteItem';
import { useSite } from '../context/SiteContext';
import QtyStepper from './QtyStepper';

export default function QuotePanel() {
  const { quote, setItemQty, removeFromQuote, clearQuote } = useQuote();
  const ids = Object.keys(quote);
  const { products } = useSite().content;

  if (!ids.length) {
    return (
      <div className="quote-panel">
        <h4>Your quote list</h4>
        <p className="qp-empty">
          No items yet — browse the <Link to="/products">catalogue</Link> and tap "Request Quote" on anything you
          need.
        </p>
      </div>
    );
  }

  return (
    <div className="quote-panel">
      <h4>Your quote list ({ids.length})</h4>
      <ul>
        <AnimatePresence initial={false}>
          {ids.map((id) => {
            const resolved = resolveQuoteItem(id, products);
            const name = resolved?.displayName ?? id;
            const image = resolved?.image;

            return (
              <motion.li
                key={id}
                className="qp-row"
                initial={{ opacity: 0, height: 0, marginBottom: -8 }}
                animate={{ opacity: 1, height: 'auto', marginBottom: 0 }}
                exit={{ opacity: 0, height: 0, marginBottom: -8 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                {image && (
                  <div className="qp-thumb">
                    <img src={image} alt={name} loading="lazy" />
                  </div>
                )}

                <div className="qp-item-main">
                  <span className="qp-name">{name}</span>
                </div>

                <div className="qp-item-actions">
                  <QtyStepper
                    value={quote[id]}
                    onChange={(next) => setItemQty(id, next)}
                    size="small"
                    ariaLabel={`Quantity for ${name}`}
                  />
                  <button
                    type="button"
                    className="qp-remove"
                    aria-label={`Remove ${name}`}
                    onClick={() => removeFromQuote(id)}
                  >
                    ×
                  </button>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      <button type="button" className="qp-clear" onClick={clearQuote}>
        Clear all
      </button>
    </div>
  );
}