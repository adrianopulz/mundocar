// TuPanel products endpoints → CatalogProduct. Only lib/catalog.ts calls this.
//   GET /api/products/list?page=&limit=   (max 100 per page; no price/stock)
//   GET /api/product?slug=<slug>           (full product; unknown slug = 422)
// Same host and X-TuPanel-Key as the main endpoint (API_SITE_ENDPOINT).
// See docs/tupanel.md.
import 'server-only';
import type { CatalogProduct } from '@/data/catalog-mock';
import type { CmsImage } from '@/lib/cms';
import { htmlToText } from '@/lib/format';

type Ref = { id: string; name?: string } | null;

type ApiListItem = { id: string; title?: string; slug?: string; category?: Ref; brand?: Ref; image?: CmsImage | null };
type ApiList = { meta: { page: number; limit: number; total: number }; items: ApiListItem[] };

type ApiProduct = {
  id: string;
  title?: string;
  slug?: string;
  category?: Ref;
  brand?: Ref;
  out_of_stock?: boolean;
  is_dolar?: boolean;
  short_description?: string | null;
  sku?: string | null;
  /** Decimal string ("1750000.00") or null. */
  price?: string | null;
  images?: CmsImage[];
  /** HTML */
  description?: string | null;
  key_features?: string[] | null;
  specifications?: { title?: string; text?: string | null }[] | null;
};

const PAGE_SIZE = 100;

async function api<T>(path: string): Promise<T> {
  const base = process.env.API_SITE_ENDPOINT;
  if (!base) throw new Error('API_SITE_ENDPOINT is not set');
  const url = new URL(path, base);
  // Caching happens in lib/catalog.ts ('use cache' + tag), never in fetch.
  const res = await fetch(url, {
    headers: { 'X-TuPanel-Key': process.env.API_KEY ?? '' },
    cache: 'no-store',
  });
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

const url = (img: CmsImage) => (typeof img === 'string' ? img : img.url);

/** "<p>a</p><p>b</p>" → ["a", "b"] */
function paragraphs(html: string | null | undefined): string[] {
  if (!html) return [];
  return html
    .split(/<\/p>|<br\s*\/?>\s*<br\s*\/?>/i)
    .map((chunk) => htmlToText(chunk))
    .filter((t): t is string => Boolean(t));
}

function toCatalogProduct(p: ApiProduct): CatalogProduct | null {
  const images = (p.images ?? []).map(url);
  if (!p.slug || !p.title || !images.length) {
    console.warn(`[products] Producto ${p.id} sin slug, título o imagen: se omite`);
    return null;
  }
  const price = p.price ? Number(p.price) : NaN;
  const description = paragraphs(p.description);
  return {
    slug: p.slug,
    name: p.title,
    brand: p.brand?.name ?? '',
    category: p.category?.name ?? 'Otros',
    price: price > 0 ? price : undefined,
    currency: p.is_dolar ? 'USD' : 'PYG',
    outOfStock: Boolean(p.out_of_stock),
    summary: htmlToText(p.short_description) ?? description[0] ?? '',
    description,
    features: p.key_features?.length ? p.key_features : undefined,
    specs: p.specifications
      ?.map((s) => ({ label: s.title?.trim() ?? '', value: htmlToText(s.text) ?? '' }))
      .filter((s) => s.label && s.value),
    images,
  };
}

/**
 * Every product with its details. The list has no price/stock, so each item's
 * detail is fetched too (in parallel). A product whose detail fails is skipped;
 * a failing list throws, so a build never ships an empty catalog.
 */
export async function fetchTuPanelProducts(): Promise<CatalogProduct[]> {
  const list = await listAll();
  const details = await Promise.allSettled(
    list.filter((i) => i.slug).map((i) => api<ApiProduct>(`/api/product?slug=${encodeURIComponent(i.slug!)}`)),
  );
  return details.flatMap((d) => {
    if (d.status === 'rejected') {
      console.warn('[products]', d.reason instanceof Error ? d.reason.message : d.reason);
      return [];
    }
    const product = toCatalogProduct(d.value);
    return product ? [product] : [];
  });
}
