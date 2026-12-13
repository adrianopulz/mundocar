'use client';

import Link from 'next/link';
import type { MouseEvent } from 'react';

/** 1 … 4 5 [6] 7 8 … 20: first, last and two on each side of the current page. */
function pageList(page: number, pageCount: number): (number | 'gap')[] {
  const pages = new Set([1, pageCount]);
  for (let p = page - 2; p <= page + 2; p++) if (p >= 1 && p <= pageCount) pages.add(p);
  const sorted = [...pages].sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? (['gap', p] as const) : [p]));
}

/** Plain links (crawlable, work without JS); `onNavigate` turns them into client navigations. */
export function Pagination({
  page,
  pageCount,
  href,
  onNavigate,
  hidden = false,
}: {
  page: number;
  hidden?: boolean;
  pageCount: number;
  href: (page: number) => string;
  onNavigate?: (href: string) => (e: MouseEvent<HTMLAnchorElement>) => void;
}) {
  if (hidden || pageCount <= 1) return null;

  const item = 'flex h-11 min-w-11 items-center justify-center rounded-md border px-3 text-sm font-normal transition-colors';
  const idle = 'border-line text-white/80 hover:border-white/40 hover:text-white';
  const link = (p: number, label: string, extra = '', rel?: string) => {
    const to = href(p);
    return (
      <Link href={to} rel={rel} scroll={false} className={`${item} ${idle} ${extra}`} onClick={onNavigate?.(to)}>
        {label}
      </Link>
    );
  };

  return (
    <nav aria-label="Páginas" className="mt-14 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && link(page - 1, 'Anterior', '', 'prev')}
      {pageList(page, pageCount).map((p, i) =>
        p === 'gap' ? (
          <span key={`gap-${i}`} className="px-1 text-muted max-sm:hidden" aria-hidden>
            …
          </span>
        ) : p === page ? (
          <span key={p} aria-current="page" className={`${item} border-brand bg-brand-strong text-white`}>
            {p}
          </span>
        ) : (
          <span key={p} className="contents">
            {link(p, String(p), 'max-sm:hidden')}
          </span>
        ),
      )}
      {page < pageCount && link(page + 1, 'Siguiente', '', 'next')}
    </nav>
  );
}
