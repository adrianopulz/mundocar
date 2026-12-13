import type { Metadata } from 'next';
import { BrandsStrip } from '@/components/sections/BrandsStrip';
import { FeaturedProducts } from '@/components/sections/FeaturedProducts';
import { Hero } from '@/components/sections/Hero';
import { PromoBanner } from '@/components/sections/PromoBanner';
import { ServicesGrid } from '@/components/sections/ServicesGrid';
import { VisitUs } from '@/components/sections/VisitUs';
import { WorksGallery } from '@/components/sections/WorksGallery';
import { promo } from '@/data/content';
import { site } from '@/data/site';
import { pageMetadata } from '@/data/pages';
import {
  getHomeFeaturedProducts,
  getHomeFeaturedServices,
  getHomeHero,
  getHomeRecentWorks,
  getPage,
  getSiteContact,
  getVisitUs,
} from '@/lib/cms';

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getPage('home'));
}

export default async function Home() {
  const [contact, hero, featuredServices, recentWorks, featured, visit] = await Promise.all([
    getSiteContact(),
    getHomeHero(),
    getHomeFeaturedServices(),
    getHomeRecentWorks(),
    getHomeFeaturedProducts(),
    getVisitUs('home'),
  ]);
  return (
    <>
      <Hero {...hero} contact={contact} />
      <BrandsStrip brands={site.brands} />
      <ServicesGrid {...featuredServices} />
      <WorksGallery {...recentWorks} facebook={contact.social.facebook} />
      <FeaturedProducts {...featured} />
      <PromoBanner {...promo} contact={contact} />
      <VisitUs {...visit} contact={contact} />
    </>
  );
}
