import { Container } from '@/components/ui/Container';

/** Text wordmarks until we have the official brand logos (SVG). */
export function BrandsStrip({ brands }: { brands: string[] }) {
  return (
    <section aria-label="Marcas" className="border-y border-line bg-surface-0">
      <Container className="flex flex-col items-center gap-4 py-7 sm:flex-row sm:justify-between">
        <p className="font-display text-xs font-medium uppercase tracking-[0.25em] text-muted">Trabajamos con</p>
        <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
          {brands.map((b) => (
            <li key={b} className="font-display text-2xl font-semibold uppercase tracking-[0.12em] text-white/45 transition-colors hover:text-white">
              {b}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
