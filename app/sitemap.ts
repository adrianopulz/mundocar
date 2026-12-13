import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/seo';

// Coming soon: only the home exists. Fixed date (never `new Date()`).
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: absoluteUrl('/'), lastModified: '2026-12-13', changeFrequency: 'weekly', priority: 1 }];
}
