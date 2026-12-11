import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import type { ProductCardData } from '@/lib/catalog';
import { ProductCard } from './ProductCard';
import { SectionTitle } from './SectionTitle';

export function FeaturedProducts({ title, products }: { title: string; products: ProductCardData[] }) {
  return (
    <section className="py-12 md:py-16">
      <Container>
        <div className="flex items-end justify-between gap-6">
          <SectionTitle>{title}</SectionTitle>
          <Button href="/productos" variant="ghost" className="hidden sm:inline-flex">
            Ver todos
          </Button>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {products.map((p, i) => (
            <Reveal as="li" key={p.slug} delay={i * 90}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </ul>
        <div className="mt-10 flex justify-center sm:hidden">
          <Button href="/productos">Ver todos los productos</Button>
        </div>
      </Container>
    </section>
  );
}
