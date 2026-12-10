import type { Metadata } from 'next';
import { BrandsStrip } from '@/components/sections/BrandsStrip';
import { FeaturedProducts } from '@/components/sections/FeaturedProducts';
import { Hero } from '@/components/sections/Hero';
import { PromoBanner } from '@/components/sections/PromoBanner';
import { ServicesGrid } from '@/components/sections/ServicesGrid';
import { VisitUs } from '@/components/sections/VisitUs';
import { WorksGallery } from '@/components/sections/WorksGallery';
import { promo, topServices, works } from '@/data/content';
import { site } from '@/data/site';
import { pageMetadata, pages } from '@/data/pages';
import { getFeaturedProducts } from '@/lib/catalog';
import { getHomeHero } from '@/lib/cms';

export const metadata: Metadata = pageMetadata(pages.home);

export default async function Home() {
  const [hero, featured] = await Promise.all([getHomeHero(), getFeaturedProducts(4)]);
  return (
    <>
      <Hero {...hero} />
      <BrandsStrip brands={site.brands} />
      <ServicesGrid title="Servicios más buscados" services={topServices} />
      <WorksGallery title="Trabajos recientes" works={works} />
      <FeaturedProducts title="Productos destacados" products={featured} />
      <PromoBanner {...promo} />
      <VisitUs />
    </>
  );
}
