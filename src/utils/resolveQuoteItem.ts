import type { Product, ProductVariant } from '../types';
import { slugify } from './slug';

export { slugify };

export interface ResolvedQuoteItem {
  id: string;
  product: Product;
  variant?: ProductVariant;
  displayName: string;
  image: string;
}

/** Finds the product (and variant, if any) that a quote-map key/id came from. */
export function resolveQuoteItem(id: string, products: Product[]): ResolvedQuoteItem | null {
  for (const product of products) {
    if (product.variants?.length) {
      for (const variant of product.variants) {
        if (slugify(product.name, product.spec, variant.size) === id) {
          return {
            id,
            product,
            variant,
            displayName: `${product.name} — ${variant.size}`,
            image: variant.images?.[0] ?? product.img,
          };
        }
      }
    } else if (slugify(product.name, product.spec) === id) {
      return { id, product, displayName: product.name, image: product.img };
    }
  }
  return null;
}
