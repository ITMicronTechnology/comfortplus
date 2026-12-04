import type { SiteContent } from '../types';

/** Every image the site references, mapped to where it is used. */
export function collectImageUsage(c: SiteContent): Map<string, string[]> {
  const map = new Map<string, string[]>();
  const add = (url: string | undefined, where: string) => {
    if (!url) return;
    const list = map.get(url) ?? [];
    if (!list.includes(where)) list.push(where);
    map.set(url, list);
  };
  add(c.brand.logo, 'Header logo');
  add(c.brand.logoRound, 'Footer logo');
  add(c.brand.favicon, 'Favicon');
  c.home.heroImages.forEach((u, i) => add(u, `Home hero photo ${i + 1}`));
  add(c.home.whyImage, 'Home · Why section');
  add(c.about.approachImage, 'About · Approach');
  c.categories.forEach((cat) => add(cat.img, `Category · ${cat.label}`));
  c.products.forEach((p) => {
    add(p.img, `Product · ${p.name}`);
    p.images?.forEach((u) => add(u, `Product gallery · ${p.name}`));
    p.variants?.forEach((v) => v.images?.forEach((u) => add(u, `Variant · ${p.name} ${v.size}`)));
  });
  c.promotions.forEach((pr) => add(pr.image, `Promotion · ${pr.title || 'Untitled'}`));
  return map;
}

export function fileNameOf(url: string) {
  try {
    return decodeURIComponent(url.split('?')[0].split('/').pop() || url);
  } catch {
    return url;
  }
}

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}
