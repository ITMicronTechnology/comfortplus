import type { Category } from '../types';

export const CATEGORIES: Category[] = [
  { slug: 'toiletries', label: 'Hotel Toiletries & Guest Amenities', eyebrow: 'Guest-facing', img: '/images/categories/toiletries01.jpg', comingSoon: false },
  { slug: 'linen-bedding', label: 'Hotel Linen & Bedding', eyebrow: 'Poly-Cotton · White', img: '/images/categories/linen-bedding01.jpg', comingSoon: false },
  { slug: 'bath-linen', label: 'Bath Linen', eyebrow: 'Cotton · White', img: '/images/categories/bath-linen01.jpg', comingSoon: false },
  { slug: 'room-accessories', label: 'Room Accessories', eyebrow: 'Coming soon', img: '/images/categories/room-accessories01.jpg', comingSoon: true },
  { slug: 'electronics', label: 'Hotel Electronics', eyebrow: 'Coming soon', img: '/images/categories/electronics01.jpg', comingSoon: true },
  { slug: 'dining', label: 'Restaurant & Dining Supplies', eyebrow: 'Coming soon', img: '/images/categories/dining01.jpg', comingSoon: true },
  { slug: 'cleaning', label: 'Cleaning & Housekeeping Supplies', eyebrow: 'Food-safe grade', img: '/images/categories/cleaning01.jpg', comingSoon: false },
  { slug: 'branded', label: 'Custom Branded Hotel Products', eyebrow: 'Coming soon', img: '/images/categories/branded01.jpg', comingSoon: true },
];

export function catLabel(slug: string): string {
  const c = CATEGORIES.find((c) => c.slug === slug);
  return c ? c.label : slug;
}
