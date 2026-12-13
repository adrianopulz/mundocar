// Catalog access layer: TuPanel products (lib/products-api.ts) when
// API_SITE_ENDPOINT is set, the simulated catalog otherwise. Pages and
// components only see CatalogProduct.
import { cacheLife, cacheTag } from 'next/cache';
import { catalogMock, type CatalogProduct } from '@/data/catalog-mock';
import { fetchTuPanelProduct, fetchTuPanelProducts } from '@/lib/products-api';

export type { CatalogProduct };

/** What a product card shows; full products and TuPanel home cards both fit. */
export type ProductCardData = Pick<
  CatalogProduct,
  'slug' | 'name' | 'brand' | 'price' | 'currency' | 'images' | 'imageAlt' | 'outOfStock'
>;

/** Tag TuPanel sends to /api/invalidate-cache when a product changes. */
export const PRODUCTS_TAG = 'products';

/**
 * All products as list entries (no long description, features or specs: those
 * come from getProduct). Cached under the `products` tag. If TuPanel fails,
 * this throws: a build then fails instead of shipping an empty catalog, and a
 * live site keeps serving the last good copy.
 */
export async function getProducts(): Promise<CatalogProduct[]> {
  'use cache';
  cacheTag(PRODUCTS_TAG);
  cacheLife('hours');
  if (!process.env.API_SITE_ENDPOINT) return catalogMock;
  return fetchTuPanelProducts();
}

/** One full product (detail endpoint), cached under the same `products` tag. */
export async function getProduct(slug: string): Promise<CatalogProduct | undefined> {
  'use cache';
  cacheTag(PRODUCTS_TAG);
  cacheLife('hours');
  if (!process.env.API_SITE_ENDPOINT) return catalogMock.find((p) => p.slug === slug);
  return fetchTuPanelProduct(slug);
}

/** Fallback for the home section: flagged products (mock) or the first ones (TuPanel has no flag). */
export async function getFeaturedProducts(limit = 4): Promise<CatalogProduct[]> {
  const products = await getProducts();
  const flagged = products.filter((p) => p.featured);
  return (flagged.length ? flagged : products).slice(0, limit);
}

export async function getRelatedProducts(product: CatalogProduct, limit = 4): Promise<CatalogProduct[]> {
  const products = await getProducts();
  return products.filter((p) => p.slug !== product.slug && p.category === product.category).slice(0, limit);
}

export function getCategories(products: CatalogProduct[]): string[] {
  return [...new Set(products.map((p) => p.category))].sort((a, b) => a.localeCompare(b, 'es'));
}
