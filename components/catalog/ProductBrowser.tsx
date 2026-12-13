'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { CatalogProduct } from '@/lib/catalog';
import { normalize } from '@/lib/format';
import { whatsappLink, type SiteContact } from '@/data/site';
import { buttonVariants } from '@/components/ui/Button';
import { CloseIcon, SearchIcon, WhatsappIcon } from '@/components/ui/icons';
import { ProductList } from './ProductList';

export function ProductBrowser({
  products,
  categories,
  contact,
}: {
  products: CatalogProduct[];
  categories: string[];
  contact: Pick<SiteContact, 'whatsapp'>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const category = searchParams.get('cat') ?? '';
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function pushParams(next: { q?: string; cat?: string }) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(next)) {
      if (v) params.set(k, v);
      else params.delete(k);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function onQueryChange(value: string) {
    setQuery(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => pushParams({ q: value.trim() }), 300);
  }

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    products.forEach((p) => map.set(p.category, (map.get(p.category) ?? 0) + 1));
    return map;
  }, [products]);

  const results = useMemo(() => {
    const terms = normalize(query).split(/\s+/).filter(Boolean);
    return products.filter((p) => {
      if (category && p.category !== category) return false;
      if (!terms.length) return true;
      const haystack = normalize(`${p.name} ${p.brand} ${p.category} ${p.summary}`);
      return terms.every((t) => haystack.includes(t));
    });
  }, [products, query, category]);

  const chip = (active: boolean) =>
    `shrink-0 rounded-full border px-4 py-2 text-sm font-normal transition-colors ${
      active ? 'border-brand bg-brand-strong text-white' : 'border-line text-white/80 hover:border-white/40 hover:text-white'
    }`;

  return (
    <>
      {/* Sticky search + categories */}
      <div className="sticky top-0 z-20 -mx-5 mb-8 border-b border-line bg-ink/90 px-5 py-4 backdrop-blur sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <label className="relative block lg:w-80">
            <span className="sr-only">Buscar productos</span>
            <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Buscar por nombre o marca…"
              className="h-12 w-full rounded-md border border-line bg-surface-2 pl-12 pr-10 font-normal text-white placeholder:text-muted focus:border-brand focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center text-muted hover:text-white"
                aria-label="Limpiar búsqueda"
              >
                <CloseIcon className="size-4" />
              </button>
            )}
          </label>
          <div
            className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
            role="group"
            aria-label="Categorías"
          >
            <button type="button" className={chip(!category)} aria-pressed={!category} onClick={() => pushParams({ cat: '' })}>
              Todos <span className="opacity-60">({products.length})</span>
            </button>
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                className={chip(category === c)}
                aria-pressed={category === c}
                onClick={() => pushParams({ cat: category === c ? '' : c })}
              >
                {c} <span className="opacity-60">({counts.get(c) ?? 0})</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="mb-6 text-sm font-normal text-muted" aria-live="polite">
        {results.length === 1 ? '1 producto' : `${results.length} productos`}
        {category && ` en ${category}`}
        {query.trim() && ` para “${query.trim()}”`}
      </p>

      {results.length > 0 ? (
        <ProductList key={`${category}|${query}`} products={results} />
      ) : (
        <div className="flex flex-col items-center gap-5 rounded-2xl border border-line bg-surface px-6 py-16 text-center">
          <p className="text-xl">
            No encontramos {query.trim() ? `“${query.trim()}”` : 'productos'}
            {category && ` en ${category}`}.
          </p>
          <p className="max-w-md font-normal text-muted">
            Trabajamos con muchos más productos de los que están en la web. Preguntanos y te decimos si lo tenemos.
          </p>
          <a
            href={whatsappLink(contact, `¡Hola Mundo Car! ¿Tienen ${query.trim() || 'este producto'}?`)}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants.cta}
          >
            <WhatsappIcon className="size-5" /> Preguntar por WhatsApp
          </a>
        </div>
      )}
    </>
  );
}
