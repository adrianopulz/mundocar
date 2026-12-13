// Catalog access layer: TuPanel products (lib/products-api.ts) when
// TUPANEL_API_URL is set, the simulated catalog otherwise. Pages and
// components only see CatalogProduct / CatalogCategory.
import { cacheLife, cacheTag } from 'next/cache';
import {
  catalogMock,
  type CatalogCategory,
  type CatalogProduct,
  type CatalogSort,
} from '@/data/catalog-mock';
import { CATALOG_PAGE_SIZE, type CatalogQuery } from '@/lib/catalog-query';
import { normalize, slugify } from '@/lib/format';
import { hasTupanel } from '@/lib/tupanel';
import {
  fetchTuPanelCategories,
  fetchTuPanelProduct,
  fetchTuPanelProducts,
  fetchTuPanelProductsPage,
} from '@/lib/products-api';

export type { CatalogCategory, CatalogProduct };

/** What a product card shows; full products and TuPanel home cards both fit. */
export type ProductCardData = Pick<
  CatalogProduct,
  'slug' | 'name' | 'brand' | 'price' | 'currency' | 'images' | 'imageAlt' | 'outOfStock'
>;

export type CatalogPage = {
  products: CatalogProduct[];
  /** Products matching the filters, across all pages. */
  total: number;
  page: number;
  pageCount: number;
};

/** Tag TuPanel sends to /api/invalidate-cache when a product changes. */
export const PRODUCTS_TAG = 'products';

const isMock = () => !hasTupanel();

/**
 * Every product, walking all pages of the list endpoint. Only for things that
 * need the full set: sitemap and generateStaticParams. Listing pages use
 * getProductsPage. If TuPanel fails, this throws: a build then fails instead
 * of shipping an empty catalog, and a live site keeps the last good copy.
 */
export async function getProducts(): Promise<CatalogProduct[]> {
  'use cache';
  cacheTag(PRODUCTS_TAG);
  cacheLife('hours');
  if (isMock()) return catalogMock;
  return fetchTuPanelProducts();
}

/**
 * One page of the catalog. Search (`q`, every word must match), category
 * (slug or tid) and order run in TuPanel; the mock does the same locally.
 * One cache entry per combination, all under the `products` tag.
 */
export async function getProductsPage(
  query: Pick<CatalogQuery, 'page' | 'cat' | 'q' | 'sort'> & { limit?: number },
): Promise<CatalogPage> {
  'use cache';
  cacheTag(PRODUCTS_TAG);
  cacheLife('hours');
  const limit = query.limit ?? CATALOG_PAGE_SIZE;
  const { products, total } = isMock()
    ? mockPage(query, limit)
    : await fetchTuPanelProductsPage({ page: query.page, limit, category: query.cat, q: query.q, sort: query.sort });
  return { products, total, page: query.page, pageCount: Math.max(1, Math.ceil(total / limit)) };
}

/** Categories that have products, A–Z. Cached under the `products` tag (counts change with products). */
export async function getCategories(): Promise<CatalogCategory[]> {
  'use cache';
  cacheTag(PRODUCTS_TAG);
  cacheLife('hours');
  const categories = isMock() ? mockCategories() : await fetchTuPanelCategories();
  return categories.filter((c) => c.count > 0).sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

/** One full product (detail endpoint), cached under the same `products` tag. */
export async function getProduct(slug: string): Promise<CatalogProduct | undefined> {
  'use cache';
  cacheTag(PRODUCTS_TAG);
  cacheLife('hours');
  const product = isMock() ? catalogMock.find((p) => p.slug === slug) : await fetchTuPanelProduct(slug);
  if (!product) return undefined;
  // Product references carry the category tid and name, not the slug.
  const category = (await getCategories()).find(
    (c) => (product.categoryId && c.id === product.categoryId) || c.name === product.category,
  );
  return { ...product, categoryId: category?.id ?? product.categoryId, categorySlug: category?.slug };
}

/** Fallback for the home section: flagged products (mock) or the first page (TuPanel has no flag). */
export async function getFeaturedProducts(limit = 4): Promise<CatalogProduct[]> {
  if (isMock()) {
    const flagged = catalogMock.filter((p) => p.featured);
    return (flagged.length ? flagged : catalogMock).slice(0, limit);
  }
  return (await getProductsPage({ page: 1, sort: 'newest', limit })).products;
}

/** Same category, without the product itself. */
export async function getRelatedProducts(product: CatalogProduct, limit = 4): Promise<CatalogProduct[]> {
  const cat = product.categorySlug ?? product.categoryId;
  if (!cat) return [];
  const { products } = await getProductsPage({ page: 1, cat, sort: 'newest', limit: limit + 1 });
  return products.filter((p) => p.slug !== product.slug).slice(0, limit);
}

// ---------------------------------------------------------------------------
// Simulated catalog: same rules as the TuPanel endpoint, done in memory.
// ---------------------------------------------------------------------------

function mockCategories(): CatalogCategory[] {
  const counts = new Map<string, number>();
  catalogMock.forEach((p) => counts.set(p.category, (counts.get(p.category) ?? 0) + 1));
  return [...counts].map(([name, count]) => ({ id: slugify(name), name, slug: slugify(name), count }));
}

const byPrice = (dir: 1 | -1) => (a: CatalogProduct, b: CatalogProduct) =>
  a.price === undefined ? 1 : b.price === undefined ? -1 : (a.price - b.price) * dir;

const SORTERS: Record<CatalogSort, (a: CatalogProduct, b: CatalogProduct) => number> = {
  name: (a, b) => a.name.localeCompare(b.name, 'es'),
  // The mock has no dates: later entries in the array count as newer.
  newest: (a, b) => catalogMock.indexOf(b) - catalogMock.indexOf(a),
  price_asc: byPrice(1),
  price_desc: byPrice(-1),
};

function mockPage(query: Pick<CatalogQuery, 'page' | 'cat' | 'q' | 'sort'>, limit: number) {
  const terms = normalize(query.q ?? '').split(/\s+/).filter(Boolean);
  const matches = catalogMock
    .filter((p) => !query.cat || slugify(p.category) === query.cat)
    .filter((p) => {
      const haystack = normalize(`${p.name} ${p.brand} ${p.category} ${p.summary}`);
      return terms.every((t) => haystack.includes(t));
    })
    .sort((a, b) => SORTERS[query.sort](a, b) || a.name.localeCompare(b.name, 'es'));
  const start = (query.page - 1) * limit;
  return { products: matches.slice(start, start + limit), total: matches.length };
}
