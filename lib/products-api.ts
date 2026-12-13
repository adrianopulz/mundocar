// TuPanel products endpoints → CatalogProduct. Only lib/catalog.ts calls this.
//   GET /api/products/list?page=&limit=   (max 100 per page; card fields)
//   GET /api/product?slug=<slug>           (full product; unknown slug = 404)
// Same host and X-TuPanel-Key as the main endpoint (API_SITE_ENDPOINT).
// See docs/tupanel.md.
import 'server-only';
import type { CatalogProduct } from '@/data/catalog-mock';
import type { CmsImage } from '@/lib/cms';
import { htmlToText } from '@/lib/format';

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

const PAGE_SIZE = 100;

class NotFound extends Error {}

async function api<T>(path: string): Promise<T> {
  const base = process.env.API_SITE_ENDPOINT;
  if (!base) throw new Error('API_SITE_ENDPOINT is not set');
  const url = new URL(path, base);
  // Caching happens in lib/catalog.ts ('use cache' + tag), never in fetch.
  const res = await fetch(url, {
    headers: { 'X-TuPanel-Key': process.env.API_KEY ?? '' },
    cache: 'no-store',
  });
  if (res.status === 404) throw new NotFound(url.pathname + url.search);
  if (!res.ok) throw new Error(`TuPanel ${url.pathname}${url.search}: HTTP ${res.status}`);
  return (await res.json()) as T;
}

async function listAll(): Promise<ApiListItem[]> {
  const items: ApiListItem[] = [];
  for (let page = 1; ; page++) {
    const data = await api<ApiList>(`/api/products/list?page=${page}&limit=${PAGE_SIZE}`);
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

/** Fields both endpoints have. Without title, slug or image the product is skipped. */
function base(p: ApiProductBase, images: CmsImage[]): CatalogProduct | null {
  const imgs = images.map(asImage);
  if (!p.slug || !p.title || !imgs.length) {
    console.warn(`[products] Producto ${p.id} sin slug, título o imagen: se omite`);
    return null;
  }
  const price = p.price ? Number(p.price) : NaN;
  return {
    slug: p.slug,
    name: p.title,
    brand: p.brand?.name ?? '',
    category: p.category?.name ?? 'Otros',
    price: price > 0 ? price : undefined,
    currency: p.is_dolar ? 'USD' : 'PYG',
    outOfStock: Boolean(p.out_of_stock),
    summary: htmlToText(p.short_description) ?? '',
    description: [],
    images: imgs.map((i) => i.url),
    imageAlt: imgs[0].alt || undefined,
    updatedAt: p.changed || undefined,
  };
}

/** All products, from the list endpoint only (enough for cards, catalog, sitemap). */
export async function fetchTuPanelProducts(): Promise<CatalogProduct[]> {
  const items = await listAll();
  return items.map((i) => base(i, i.image ? [i.image] : [])).filter((p): p is CatalogProduct => p !== null);
}

/** One full product; undefined when TuPanel answers 404. */
export async function fetchTuPanelProduct(slug: string): Promise<CatalogProduct | undefined> {
  let p: ApiProduct;
  try {
    p = await api<ApiProduct>(`/api/product?slug=${encodeURIComponent(slug)}`);
  } catch (error) {
    if (error instanceof NotFound) return undefined;
    throw error;
  }
  const product = base(p, p.images ?? []);
  if (!product) return undefined;
  const description = paragraphs(p.description);
  return {
    ...product,
    summary: product.summary || description[0] || '',
    description,
    features: p.key_features?.length ? p.key_features : undefined,
    specs: p.specifications
      ?.map((s) => ({ label: s.title?.trim() ?? '', value: htmlToText(s.text) ?? '' }))
      .filter((s) => s.label && s.value),
  };
}
