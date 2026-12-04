import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, type PanInfo, type Variants } from 'framer-motion';
import type { Product } from '../types';
import { useQuote } from '../context/QuoteContext';
import { useSite } from '../context/SiteContext';
import SpecTag from './SpecTag';
import QtyStepper from './QtyStepper';
import { EASE_SIGNATURE } from '../motion/variants';

interface ProductQuickViewProps {
  product: Product;
  onClose: () => void;
}

function slugify(...parts: string[]) {
  return parts
    .join(' ')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

const slideVariants: Variants = {
  enter: (dir: number) => ({
    x: dir >= 0 ? 48 : -48,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (dir: number) => ({
    x: dir >= 0 ? -48 : 48,
    opacity: 0,
  }),
};

const SWIPE_THRESHOLD = 60;

export default function ProductQuickView({
  product,
  onClose,
}: ProductQuickViewProps) {
  const { isInQuote, getQty, toggleQuote, setItemQty } = useQuote();
  const { categories } = useSite().content;

  // Variant selection
  const [variantIdx, setVariantIdx] = useState(0);
  const selectedVariant = product.variants?.[variantIdx];

  // Same ID generation used in ProductCard
  const activeId = selectedVariant
    ? slugify(product.name, product.spec, selectedVariant.size)
    : slugify(product.name, product.spec);

  // Quote state
  const inQuote = isInQuote(activeId);

  const [localQty, setLocalQty] = useState(1);

  const qty = inQuote ? getQty(activeId) : localQty;

  // Gallery
  const images =
    product.images && product.images.length
      ? product.images
      : [product.img];

  const hasMultiple = images.length > 1;

  const [[index, direction], setIndexDir] = useState<[number, number]>([0, 0]);

  function goTo(next: number) {
    setIndexDir(([current]) => {
      const dir = next > current ? 1 : -1;
      const wrapped = (next + images.length) % images.length;
      return [wrapped, dir];
    });
  }

  function prev() {
    setIndexDir(([current]) => [
      (current - 1 + images.length) % images.length,
      -1,
    ]);
  }

  function next() {
    setIndexDir(([current]) => [
      (current + 1) % images.length,
      1,
    ]);
  }

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x <= -SWIPE_THRESHOLD) next();
    else if (info.offset.x >= SWIPE_THRESHOLD) prev();
  }

  function handleQtyChange(nextQty: number) {
    if (inQuote) {
      setItemQty(activeId, nextQty);
    } else {
      setLocalQty(nextQty);
    }
  }

  function handleToggleQuote() {
    const nowIn = toggleQuote(activeId, qty);

    if (!nowIn) {
      setLocalQty(1);
    }
  }

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = 'hidden';

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && hasMultiple) {
        next();
      } else if (e.key === 'ArrowLeft' && hasMultiple) {
        prev();
      }
    }

    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasMultiple]);

  return createPortal(
    <motion.div
      className="qv-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
    >
      <motion.div
        className="qv-panel"
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.97 }}
        transition={{
          duration: 0.3,
          ease: EASE_SIGNATURE,
        }}
      >
        <button
          type="button"
          className="qv-close"
          onClick={onClose}
          aria-label="Close quick view"
        >
          ×
        </button>

        <div className="qv-gallery">
          <div className="qv-stage">
            {hasMultiple && (
              <button
                type="button"
                className="qv-arrow qv-arrow-l"
                onClick={prev}
                aria-label="Previous image"
              >
                ‹
              </button>
            )}

            <AnimatePresence custom={direction} mode="wait" initial={false}>
              <motion.img
                key={index}
                src={images[index]}
                alt={`${product.name} — view ${index + 1} of ${images.length}`}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  duration: 0.32,
                  ease: EASE_SIGNATURE,
                }}
                drag={hasMultiple ? 'x' : false}
                dragConstraints={{
                  left: 0,
                  right: 0,
                }}
                dragElastic={0.7}
                onDragEnd={handleDragEnd}
              />
            </AnimatePresence>

            {hasMultiple && (
              <button
                type="button"
                className="qv-arrow qv-arrow-r"
                onClick={next}
                aria-label="Next image"
              >
                ›
              </button>
            )}

            {product.bestseller && (
              <span className="badge qv-badge">
                Bestseller
              </span>
            )}

            {hasMultiple && (
              <span className="qv-counter">
                {index + 1} / {images.length}
              </span>
            )}
          </div>

          {hasMultiple && (
            <>
              <div className="qv-dots">
                {images.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`qv-dot${i === index ? ' active' : ''}`}
                    onClick={() => goTo(i)}
                    aria-label={`Go to image ${i + 1}`}
                  />
                ))}
              </div>

              <div className="qv-thumbs">
                {images.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    className={`qv-thumb${i === index ? ' active' : ''}`}
                    onClick={() => goTo(i)}
                    aria-label={`Show image ${i + 1}`}
                  >
                    <img
                      src={src}
                      alt=""
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="qv-details">
          <span className="eyebrow">
            {categories.find((c) => c.slug === product.cat)?.label ?? product.cat}
          </span>

          <h2>{product.name}</h2>

          <SpecTag>{product.spec}</SpecTag>

          {product.variants && (
            <select
              className="size-select"
              value={variantIdx}
              onChange={(e) => setVariantIdx(Number(e.target.value))}
              aria-label={`Select size for ${product.name}`}
            >
              {product.variants.map((v, i) => (
                <option
                  key={v.size}
                  value={i}
                >
                  {v.size}
                </option>
              ))}
            </select>
          )}

          <div className="qv-qty-row">
            <span className="qty-label">Quantity</span>

            <QtyStepper
              value={qty}
              onChange={handleQtyChange}
              ariaLabel={`Quantity for ${product.name}`}
            />
          </div>

          <motion.button
            type="button"
            className={`quote-btn${inQuote ? ' added' : ''}`}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.15 }}
            onClick={handleToggleQuote}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={inQuote ? 'added' : 'add'}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                style={{ display: 'inline-block' }}
              >
                {inQuote
                  ? 'Added to Quote ✓'
                  : 'Request Quote'}
              </motion.span>
            </AnimatePresence>
          </motion.button>

          <p className="qv-hint">
            No prices listed here — tap <strong>"Request Quote"</strong> and
            we'll provide pricing based on your requested quantity.
          </p>
        </div>
      </motion.div>
    </motion.div>,
    document.body
  );
}