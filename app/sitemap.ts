import type { MetadataRoute } from 'next';
import { cacheLife } from 'next/cache';
import { pages } from '@/data/pages';
import { getCategories, getProducts } from '@/lib/catalog';
import { catalogHref } from '@/lib/catalog-query';
import { absoluteUrl } from '@/lib/seo';

// Fixed date for static pages: a `new Date()` here would change on every build
// and Google stops trusting <lastmod>. Bump it when page content really changes.
// Products use TuPanel's `changed` date (see below).
const STATIC_LAST_MODIFIED = '2026-12-10';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  'use cache';
  cacheLife('hours');

  const [products, categories] = await Promise.all([getProducts(), getCategories()]);

  return [
    ...Object.values(pages).map((p) => ({
      url: absoluteUrl(p.path),
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'monthly' as const,
      priority: p.path === '/' ? 1 : 0.8,
    })),
    // Category listings are indexable landing pages (/productos?cat=…).
    ...categories.map((c) => ({
      url: absoluteUrl(catalogHref({ cat: c.slug })),
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
    ...products.map((p) => ({
      url: absoluteUrl(`/productos/${p.slug}`),
      // TuPanel `changed`; the mock catalog has none.
      lastModified: p.updatedAt ?? STATIC_LAST_MODIFIED,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })),
  ];
}
