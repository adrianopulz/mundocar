import Image from 'next/image';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import type { Brand, BrandsSection } from '@/data/content';

/** Logo when TuPanel sends one; otherwise the name as a text wordmark. */
function BrandMark({ name, logo, logoAlt }: Brand) {
  if (!logo) return name;
  return (
    <span className="relative block h-10 w-28">
      <Image
        src={logo}
        alt={logoAlt || name}
        fill
        sizes="112px"
        // next/image does not optimize SVG; serve it as is.
        unoptimized={/\.svg(\?|$)/i.test(logo)}
        className="object-contain"
      />
    </span>
  );
}

export function BrandsStrip({ title, brands }: BrandsSection) {
  return (
    <section aria-label={title} className="border-y border-line bg-surface-0">
      <Container className="flex flex-col items-center gap-4 py-7 sm:flex-row sm:justify-between">
        <p className="font-display text-xs font-medium uppercase tracking-[0.25em] text-muted">{title}</p>
        <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
          {brands.map((b) => {
            const mark = <BrandMark {...b} />;
            const style = `block font-display text-2xl font-semibold uppercase tracking-[0.12em] text-white/45 transition hover:text-white ${b.logo ? 'opacity-60 grayscale hover:opacity-100 hover:grayscale-0' : ''}`;
            return (
              <li key={b.name}>
                {b.href ? (
                  /^https?:\/\//.test(b.href) ? (
                    <a href={b.href} target="_blank" rel="noopener noreferrer" className={style}>
                      {mark}
                    </a>
                  ) : (
                    <Link href={b.href} className={style}>
                      {mark}
                    </Link>
                  )
                ) : (
                  <span className={style}>{mark}</span>
                )}
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
