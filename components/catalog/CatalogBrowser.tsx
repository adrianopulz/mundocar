'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition, type MouseEvent, type ReactNode } from 'react';
import { CATALOG_SORTS, type CatalogCategory } from '@/data/catalog-mock';
import {
  CATALOG_PATH,
  SEARCH_DEBOUNCE_MS,
  SEARCH_MIN_LENGTH,
  SORT_LABELS,
  catalogHref,
  type CatalogQuery,
} from '@/lib/catalog-query';
import { CloseIcon, SearchIcon } from '@/components/ui/icons';
import { Pagination } from './Pagination';

/**
 * Search box, sort and category chips over a server-rendered page of results
 * (`children`). The URL is the state: every change navigates to a new
 * /productos?… and the server renders that page. Chips and page numbers are
 * real links (crawlable, open in a new tab); the search box is a real GET form,
 * so it also works before JS loads.
 */
export function CatalogBrowser({
  query,
  categories,
  total,
  pageCount,
  children,
}: {
  query: CatalogQuery;
  categories: CatalogCategory[];
  total: number;
  pageCount: number;
  children: ReactNode;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const listTop = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // The box keeps what the person types; it only follows the URL when the URL
  // changes from outside (back button, a link), not when our own search lands.
  const [text, setText] = useState(query.q ?? '');
  const [shownQ, setShownQ] = useState(query.q);
  const [sentQ, setSentQ] = useState(query.q);
  if (query.q !== shownQ) {
    setShownQ(query.q);
    if (query.q !== sentQ) {
      setSentQ(query.q);
      setText(query.q ?? '');
    }
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  // push, not replace: Back returns to the previous search or page. The
  // debounce keeps keystrokes out of the history.
  function go(href: string, { scroll = false } = {}) {
    startTransition(() => router.push(href, { scroll: false }));
    if (scroll) listTop.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /** Runs the search for `value`; short text clears it. New search = page 1. */
  function search(value: string) {
    clearTimeout(timer.current);
    const q = value.replace(/\s+/g, ' ').trim();
    const next = q.length >= SEARCH_MIN_LENGTH ? q : undefined;
    if (next === sentQ) return;
    setSentQ(next);
    go(catalogHref({ ...query, q: next, page: 1 }));
  }

  function onType(value: string) {
    setText(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => search(value), SEARCH_DEBOUNCE_MS);
  }

  /** Client navigation for links, keeping new-tab / modified clicks native. */
  const linkClick = (href: string, scroll: boolean) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    go(href, { scroll });
  };

  const category = categories.find((c) => c.slug === query.cat);
  // Past the last page the list is empty and offers a link back to page 1.
  const inRange = query.page <= pageCount;

  const chip = (active: boolean) =>
    `shrink-0 rounded-full border px-4 py-2 text-sm font-normal transition-colors ${
      active ? 'border-brand bg-brand-strong text-white' : 'border-line text-white/80 hover:border-white/40 hover:text-white'
    }`;

  const chipLink = (label: ReactNode, cat: string | undefined, active: boolean) => {
    const href = catalogHref({ ...query, cat, page: 1 });
    return (
      <Link
        key={cat ?? 'all'}
        href={href}
        scroll={false}
        className={chip(active)}
        aria-current={active ? 'page' : undefined}
        onClick={linkClick(href, false)}
      >
        {label}
      </Link>
    );
  };

  return (
    <>
      {/* Sticky search + sort + categories */}
      <div className="sticky top-0 z-20 -mx-5 mb-8 border-b border-line bg-ink/90 px-5 py-4 backdrop-blur sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10">
        <div className="flex flex-col gap-4">
          <form
            role="search"
            action={CATALOG_PATH}
            className="flex items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              search(text);
            }}
          >
            {query.cat && <input type="hidden" name="cat" value={query.cat} />}
            <label className="relative block min-w-0 flex-1 sm:max-w-md">
              <span className="sr-only">Buscar productos</span>
              <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
              <input
                type="search"
                name="q"
                value={text}
                onChange={(e) => onType(e.target.value)}
                placeholder="¿Qué buscás?"
                enterKeyHint="search"
                autoComplete="off"
                className={`h-12 w-full rounded-md border border-line bg-surface-2 pl-12 ${text ? 'pr-10' : 'pr-3'} font-normal text-white placeholder:text-muted focus:border-brand focus:outline-none [&::-webkit-search-cancel-button]:hidden`}
              />
              {text && (
                <button
                  type="button"
                  onClick={() => {
                    setText('');
                    search('');
                  }}
                  className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center text-muted hover:text-white"
                  aria-label="Limpiar búsqueda"
                >
                  <CloseIcon className="size-4" />
                </button>
              )}
            </label>
            <label className="shrink-0">
              <span className="mb-1 block text-xs font-normal text-muted">Ordenar por</span>
              <span className="relative block">
                <select
                  name="sort"
                  value={query.sort}
                  onChange={(e) =>
                    go(catalogHref({ ...query, sort: e.target.value as CatalogQuery['sort'], page: 1 }))
                  }
                  className="h-12 w-36 cursor-pointer appearance-none rounded-md border border-line bg-surface-2 pl-3 pr-10 text-sm font-normal text-white focus:border-brand focus:outline-none sm:w-44 sm:text-base"
                >
                  {CATALOG_SORTS.map((s) => (
                    <option key={s} value={s}>
                      {SORT_LABELS[s]}
                    </option>
                  ))}
                </select>
                {/* Own chevron: the native arrow sits against the border and can't be padded. */}
                <svg
                  aria-hidden
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted"
                >
                  <path d="m5 8 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </label>
          </form>
          <nav
            className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
            aria-label="Categorías"
          >
            {chipLink('Todos', undefined, !query.cat)}
            {categories.map((c) =>
              chipLink(
                <>
                  {c.name} <span className="opacity-60">({c.count})</span>
                </>,
                c.slug,
                c.slug === query.cat,
              ),
            )}
          </nav>
        </div>
      </div>

      <div ref={listTop} className="scroll-mt-40" />
      <p className="mb-6 text-sm font-normal text-muted" aria-live="polite">
        {total === 1 ? '1 producto' : `${total} productos`}
        {category && ` en ${category.name}`}
        {query.q && ` para “${query.q}”`}
        {pageCount > 1 && inRange && ` · página ${query.page} de ${pageCount}`}
      </p>

      <div aria-busy={pending} className={`transition-opacity duration-200 ${pending ? 'pointer-events-none opacity-40' : ''}`}>
        {children}
      </div>

      <Pagination
        page={query.page}
        hidden={!inRange}
        pageCount={pageCount}
        href={(page) => catalogHref({ ...query, page })}
        onNavigate={(href) => linkClick(href, true)}
      />
    </>
  );
}
