// TuPanel products endpoints → CatalogProduct. Only lib/catalog.ts calls this.
// Paths are relative to TUPANEL_API_URL (lib/tupanel.ts):
//   GET /products/list?page=&limit=&category=&brand=&q=&sort=
//       (max 100 per page; card fields; category/brand take slug or tid)
//   GET /product?slug=<slug>           (full product; unknown slug = 404)
//   GET /product-categories            ([{ tid, name, slug, count }])
// Same X-TuPanel-Key as the main endpoint.
// See docs/tupanel.md.
import 'server-only';
import type { CatalogCategory, CatalogProduct, CatalogSort } from '@/data/catalog-mock';
import type { CmsImage } from '@/lib/cms';
import { htmlToText } from '@/lib/format';
import { tupanelApi } from '@/lib/tupanel';

type Ref = { id: string; name?: string } | null;

/** Fields shared by list items and the detail. */
type ApiProductBase = {
  id: string;
  title?: string;
  slug?: string;
  category?: Ref;
  brand?: Ref;
  out_of_stock?: boolean;
  is_dolar?: boolean;
  short_description?: string | null;
  /** Decimal string ("1750000.00") or null. */
  price?: string | null;
  /** ISO 8601 */
  changed?: string | null;
};

type ApiListItem = ApiProductBase & { image?: CmsImage | null };
type ApiList = { meta: { page: number; limit: number; total: number }; items: ApiListItem[] };

type ApiProduct = ApiProductBase & {
  sku?: string | null;
  images?: CmsImage[];
  /** HTML */
  description?: string | null;
  key_features?: string[] | null;
  specifications?: { title?: string; text?: string | null }[] | null;
};

type ApiTerm = { tid: string; name: string; slug: string; count?: number };

/** Largest page the list endpoint serves. */
const MAX_LIMIT = 100;

class NotFound extends Error {}

async function api<T>(path: string): Promise<T> {
  const url = new URL(tupanelApi(path));
  // Caching happens in lib/catalog.ts ('use cache' + tag), never in fetch.
  const res = await fetch(url, {
    headers: { 'X-TuPanel-Key': process.env.API_KEY ?? '' },
    cache: 'no-store',
  });
  if (res.status === 404) throw new NotFound(url.pathname + url.search);
  if (!res.ok) throw new Error(`TuPanel ${url.pathname}${url.search}: HTTP ${res.status}`);
  return (await res.json()) as T;
}

function listPath(params: Record<string, string | number | undefined>) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') qs.set(k, String(v));
  return `/products/list?${qs}`;
}

async function listAll(): Promise<ApiListItem[]> {
  const items: ApiListItem[] = [];
  for (let page = 1; ; page++) {
    const data = await api<ApiList>(listPath({ page, limit: MAX_LIMIT }));
    items.push(...data.items);
    if (!data.items.length || items.length >= data.meta.total) return items;
  }
}

const asImage = (img: CmsImage) => (typeof img === 'string' ? { url: img, alt: undefined } : img);

/** "<p>a</p><p>b</p>" → ["a", "b"] */
function paragraphs(html: string | null | undefined): string[] {
  if (!html) return [];
  return html
    .split(/<\/p>|<br\s*\/?>\s*<br\s*\/?>/i)
    .map((chunk) => htmlToText(chunk))
    .filter((t): t is string => Boolean(t));
}

/**
 * Fields both endpoints have. Without title or slug the product is skipped;
 * without image it stays (the card shows a placeholder), so a page of the API
 * always matches a page on the site.
 */
function base(p: ApiProductBase, images: CmsImage[]): CatalogProduct | null {
  const imgs = images.map(asImage).filter((i) => i.url);
  if (!p.slug || !p.title) {
    console.warn(`[products] Producto ${p.id} sin slug o título: se omite`);
    return null;
  }
  const price = p.price ? Number(p.price) : NaN;
  return {
    slug: p.slug,
    name: p.title,
    brand: p.brand?.name ?? '',
    category: p.category?.name ?? 'Otros',
    categoryId: p.category?.id,
    price: price > 0 ? price : undefined,
    currency: p.is_dolar ? 'USD' : 'PYG',
    outOfStock: Boolean(p.out_of_stock),
    summary: htmlToText(p.short_description) ?? '',
    description: [],
    images: imgs.map((i) => i.url),
    imageAlt: imgs[0]?.alt || undefined,
    updatedAt: p.changed || undefined,
  };
}

const fromList = (items: ApiListItem[]) =>
  items.map((i) => base(i, i.image ? [i.image] : [])).filter((p): p is CatalogProduct => p !== null);

/** All products, from the list endpoint only (sitemap, generateStaticParams). */
export async function fetchTuPanelProducts(): Promise<CatalogProduct[]> {
  return fromList(await listAll());
}

/** One page of the list; search, category and order are resolved by TuPanel. */
export async function fetchTuPanelProductsPage(query: {
  page: number;
  limit: number;
  category?: string;
  q?: string;
  sort?: CatalogSort;
}): Promise<{ products: CatalogProduct[]; total: number }> {
  const data = await api<ApiList>(
    listPath({
      page: query.page,
      limit: Math.min(query.limit, MAX_LIMIT),
      category: query.category,
      q: query.q,
      sort: query.sort,
    }),
  );
  return { products: fromList(data.items), total: data.meta.total };
}

/** Product categories with how many published products each one has. */
export async function fetchTuPanelCategories(): Promise<CatalogCategory[]> {
  const terms = await api<ApiTerm[]>('/product-categories');
  return terms
    .filter((t) => t.slug && t.name)
    .map((t) => ({ id: t.tid, name: t.name, slug: t.slug, count: t.count ?? 0 }));
}

/** One full product; undefined when TuPanel answers 404. */
export async function fetchTuPanelProduct(slug: string): Promise<CatalogProduct | undefined> {
  let p: ApiProduct;
  try {
    p = await api<ApiProduct>(`/product?slug=${encodeURIComponent(slug)}`);
  } catch (error) {
    if (error instanceof NotFound) return undefined;
    throw error;
  }
  const product = base(p, p.images ?? []);
  if (!product) return undefined;
  const description = paragraphs(p.description);
  const features = (p.key_features ?? []).map((f) => f?.trim()).filter(Boolean) as string[];
  // TuPanel may send empty rows; with none left, no specs block at all.
  const specs = (p.specifications ?? [])
    .map((s) => ({ label: s.title?.trim() ?? '', value: htmlToText(s.text) ?? '' }))
    .filter((s) => s.label && s.value);
  return {
    ...product,
    description,
    features: features.length ? features : undefined,
    specs: specs.length ? specs : undefined,
  };
}
