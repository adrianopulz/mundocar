import type { Metadata } from 'next';
import { BrandsStrip } from '@/components/sections/BrandsStrip';
import { FeaturedProducts } from '@/components/sections/FeaturedProducts';
import { Hero } from '@/components/sections/Hero';
import { PromoBanner } from '@/components/sections/PromoBanner';
import { ServicesGrid } from '@/components/sections/ServicesGrid';
import { VisitUs } from '@/components/sections/VisitUs';
import { WorksGallery } from '@/components/sections/WorksGallery';
import { promo, works } from '@/data/content';
import { site } from '@/data/site';
import { pageMetadata, pages } from '@/data/pages';
import { getFeaturedProducts } from '@/lib/catalog';
import { getHomeFeaturedServices, getHomeHero } from '@/lib/cms';

export const metadata: Metadata = pageMetadata(pages.home);

export default async function Home() {
  const [hero, featuredServices, featured] = await Promise.all([
    getHomeHero(),
    getHomeFeaturedServices(),
    getFeaturedProducts(4),
  ]);
  return (
    <>
      <Hero {...hero} />
      <BrandsStrip brands={site.brands} />
      <ServicesGrid {...featuredServices} />
      <WorksGallery title="Trabajos recientes" works={works} />
      <FeaturedProducts title="Productos destacados" products={featured} />
      <PromoBanner {...promo} />
      <VisitUs />
    </>
  );
}
