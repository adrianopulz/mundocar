// Catalog URL state: /productos?cat=<slug>&q=<text>&sort=<sort>&page=<n>.
// Shared by the server (parsing searchParams, metadata) and the client
// (search box, chips, pagination). Defaults are left out of the URL, so the
// first page with no filters is just /productos.
import { CATALOG_SORTS, type CatalogSort } from '@/data/catalog-mock';

export const CATALOG_PATH = '/productos';

/** Products per page (the TuPanel list endpoint serves up to 100). */
export const CATALOG_PAGE_SIZE = 20;

/** Shorter searches wait: one or two letters match almost everything. */
export const SEARCH_MIN_LENGTH = 2;

/** Pause after the last keystroke before the search runs. */
export const SEARCH_DEBOUNCE_MS = 400;

export const DEFAULT_SORT: CatalogSort = 'name';

export const SORT_LABELS: Record<CatalogSort, string> = {
  name: 'Nombre',
  newest: 'Más nuevos',
  price_asc: 'Menor precio',
  price_desc: 'Mayor precio',
};

export type CatalogQuery = {
  page: number;
  /** Category slug. */
  cat?: string;
  q?: string;
  sort: CatalogSort;
};

type RawParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Untrusted URL → a valid query: bad values fall back to the defaults. */
export function parseCatalogQuery(params: RawParams): CatalogQuery {
  const page = Number(first(params.page));
  const cat = first(params.cat)?.trim().toLowerCase();
  const q = first(params.q)?.replace(/\s+/g, ' ').trim().slice(0, 80);
  const sort = first(params.sort) as CatalogSort | undefined;
  return {
    page: Number.isInteger(page) && page > 1 ? page : 1,
    cat: cat && /^[a-z0-9-]{1,64}$/.test(cat) ? cat : undefined,
    q: q && q.length >= SEARCH_MIN_LENGTH ? q : undefined,
    sort: sort && CATALOG_SORTS.includes(sort) ? sort : DEFAULT_SORT,
  };
}

/** Query → "/productos?cat=…". Changing a filter should reset `page` to 1. */
export function catalogHref(query: Partial<CatalogQuery>): string {
  const params = new URLSearchParams();
  if (query.cat) params.set('cat', query.cat);
  if (query.q) params.set('q', query.q);
  if (query.sort && query.sort !== DEFAULT_SORT) params.set('sort', query.sort);
  if (query.page && query.page > 1) params.set('page', String(query.page));
  const qs = params.toString();
  return qs ? `${CATALOG_PATH}?${qs}` : CATALOG_PATH;
}
