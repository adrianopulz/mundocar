import Link from 'next/link';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbJsonLd } from '@/lib/seo';

export type Crumb = { label: string; href?: string };

/** Shared breadcrumb (+ BreadcrumbList JSON-LD). The last item is the current page (no link). */
export function Breadcrumbs({ items, className = '' }: { items: Crumb[]; className?: string }) {
  const all: Crumb[] = [{ label: 'Inicio', href: '/' }, ...items];
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(all)} />
      <nav aria-label="Ruta" className={`text-sm font-normal text-white/60 ${className}`}>
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {all.map((c, i) => {
            const last = i === all.length - 1;
            return (
              <li key={`${c.label}-${i}`} className="flex items-center gap-2">
                {last || !c.href ? (
                  <span className="text-white/90" aria-current={last ? 'page' : undefined}>
                    {c.label}
                  </span>
                ) : (
                  <Link href={c.href} className="transition-colors hover:text-white">
                    {c.label}
                  </Link>
                )}
                {!last && <span aria-hidden="true" className="text-white/30">/</span>}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
