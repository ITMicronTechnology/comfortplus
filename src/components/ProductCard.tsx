import { useState, type KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Product } from '../types';
import { useQuote } from '../context/QuoteContext';
import SpecTag from './SpecTag';
import QtyStepper from './QtyStepper';
import ProductQuickView from './ProductQuickView';
import { cardIn, EASE_SIGNATURE } from '../motion/variants';

interface ProductCardProps {
  product: Product;
}

import { slugify } from '../utils/slug';
import { useSite } from '../context/SiteContext';

export default function ProductCard({ product }: ProductCardProps) {
  const { isInQuote, getQty, toggleQuote, setItemQty } = useQuote();
  const { alt } = useSite();

  const [variantIdx, setVariantIdx] = useState(0);
  const [localQty, setLocalQty] = useState(1);
  const [quickView, setQuickView] = useState(false);

  const selectedVariant = product.variants?.[variantIdx];

  const activeId = selectedVariant
    ? slugify(product.name, product.spec, selectedVariant.size)
    : slugify(product.name, product.spec);

  const inQuote = isInQuote(activeId);
  const qty = inQuote ? getQty(activeId) : localQty;

  // Change image based on selected size
  let displayImage = product.img;

  if (product.name === 'pool-towel') {
    if (selectedVariant?.size === '31×63"') {
      displayImage = '/images/products/pool-towel-striped04.jpg';
    } else {
      displayImage = '/images/products/pool-towel-striped01.jpg';
    }
  }

  function openQuickView() {
    setQuickView(true);
  }

  function handleImgKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openQuickView();
    }
  }

  return (
    <>
      <motion.div
        className="product"
        layout
        variants={cardIn}
        whileHover={{ y: -6, boxShadow: '0 20px 38px rgba(15,53,56,.13)' }}
        transition={{ duration: 0.3, ease: EASE_SIGNATURE }}
      >
        <div
          className="img"
          role="button"
          tabIndex={0}
          onClick={openQuickView}
          onKeyDown={handleImgKeyDown}
          aria-label={`Quick view — ${product.name}`}
        >
          <motion.img
            key={displayImage}
            src={displayImage}
            alt={alt(displayImage, product.name)}
            loading="lazy"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.06 }}
            transition={{ duration: 0.5, ease: EASE_SIGNATURE }}
          />

          {product.bestseller && (
            <motion.span
              className="badge"
              initial={{ opacity: 0, y: -6, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.35, delay: 0.12, ease: EASE_SIGNATURE }}
            >
              Bestseller
            </motion.span>
          )}

          {product.discount && <span className="discount-badge">{product.discount}</span>}

          <span className="quick-view-tag">Quick View</span>
        </div>

        <div className="info">
          <h3
            title={product.name}
            className="clickable"
            onClick={openQuickView}
          >
            {product.name}
          </h3>

          <SpecTag>{product.spec}</SpecTag>

          {product.variants && (
            <select
              className="size-select"
              value={variantIdx}
              onChange={(e) => setVariantIdx(Number(e.target.value))}
              aria-label={`Select size for ${product.name}`}
            >
              {product.variants.map((v, i) => (
                <option key={v.size} value={i}>
                  {v.size}
                </option>
              ))}
            </select>
          )}

          <div className="qty-row">
            <span className="qty-label">Quantity</span>

            <QtyStepper
              value={qty}
              onChange={(next) => {
                if (inQuote) setItemQty(activeId, next);
                else setLocalQty(next);
              }}
              ariaLabel={`Quantity for ${product.name}`}
            />
          </div>

          <motion.button
            type="button"
            className={`quote-btn${inQuote ? ' added' : ''}`}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.15 }}
            onClick={() => {
              const nowIn = toggleQuote(activeId, qty);
              if (!nowIn) setLocalQty(1);
            }}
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
                {inQuote ? 'Added to Quote ✓' : 'Request Quote'}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        </div>
      </motion.div>

      <AnimatePresence>
        {quickView && (
          <ProductQuickView
            product={product}
            onClose={() => setQuickView(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}