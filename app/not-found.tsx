import type { Metadata } from 'next';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';

// 404 for unknown URLs and notFound() (e.g. a product slug that does not
// exist). Static on purpose: no data, params or request APIs, so it renders
// inside any prerender, including a product generated on demand.
export const metadata: Metadata = {
  title: 'Página no encontrada',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <Container className="flex flex-col items-center py-24 text-center md:py-32">
      <p className="font-display text-sm font-medium uppercase tracking-[0.3em] text-brand">Error 404</p>
      <h1 className="mt-4 text-4xl font-medium sm:text-5xl">Página no encontrada</h1>
      <p className="mt-5 max-w-md text-lg text-white/75">
        La página que buscás no existe o el producto ya no está disponible.
      </p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Button href="/productos">Ver productos</Button>
        <Button href="/" variant="ghost">
          Ir al inicio
        </Button>
      </div>
    </Container>
  );
}
