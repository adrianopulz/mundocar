// Catalog access layer. Today it reads the simulated data; when the TuPanel
// products API is ready, only the bodies of these functions change.
import { cacheLife } from 'next/cache';
import { catalogMock, type CatalogProduct } from '@/data/catalog-mock';
import type { Currency } from '@/lib/format';

export type { CatalogProduct };

/** What a product card shows; full products and TuPanel home cards both fit. */
export type ProductCardData = Pick<CatalogProduct, 'slug' | 'name' | 'brand' | 'price' | 'images'> & {
  /** Falls back to the product name. */
  imageAlt?: string;
  /** Default 'PYG'. TuPanel products can be priced in dollars (`is_dolar`). */
  currency?: Currency;
};

export async function getProducts(): Promise<CatalogProduct[]> {
  'use cache';
  cacheLife('hours');
  return catalogMock;
}

export async function getProduct(slug: string): Promise<CatalogProduct | undefined> {
  const products = await getProducts();
  return products.find((p) => p.slug === slug);
}

export async function getFeaturedProducts(limit = 4): Promise<CatalogProduct[]> {
  const products = await getProducts();
  return products.filter((p) => p.featured).slice(0, limit);
}

export async function getRelatedProducts(product: CatalogProduct, limit = 4): Promise<CatalogProduct[]> {
  const products = await getProducts();
  return products.filter((p) => p.slug !== product.slug && p.category === product.category).slice(0, limit);
}

export function getCategories(products: CatalogProduct[]): string[] {
  return [...new Set(products.map((p) => p.category))].sort((a, b) => a.localeCompare(b, 'es'));
}
