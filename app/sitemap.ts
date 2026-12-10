import type { MetadataRoute } from 'next';
import { cacheLife } from 'next/cache';
import { pages } from '@/data/pages';
import { getProducts } from '@/lib/catalog';
import { absoluteUrl } from '@/lib/seo';

// Fixed date for static pages: a `new Date()` here would change on every build
// and Google stops trusting <lastmod>. Bump it when page content really changes.
// With TuPanel, use each node's / product's `changed` date instead.
const STATIC_LAST_MODIFIED = '2026-12-10';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  'use cache';
  cacheLife('hours');

  const products = await getProducts();

  return [
    ...Object.values(pages).map((p) => ({
      url: absoluteUrl(p.path),
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'monthly' as const,
      priority: p.path === '/' ? 1 : 0.8,
    })),
    ...products.map((p) => ({
      url: absoluteUrl(`/productos/${p.slug}`),
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })),
  ];
}
