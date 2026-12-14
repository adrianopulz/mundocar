import type { Metadata } from 'next';
import { BrandsStrip } from '@/components/sections/BrandsStrip';
import { FeaturedProducts } from '@/components/sections/FeaturedProducts';
import { Hero } from '@/components/sections/Hero';
import { PromoBanner } from '@/components/sections/PromoBanner';
import { ServicesGrid } from '@/components/sections/ServicesGrid';
import { VisitUs } from '@/components/sections/VisitUs';
import { WorksGallery } from '@/components/sections/WorksGallery';
import { pageMetadata } from '@/data/pages';
import {
  getHomeBrands,
  getHomeFeaturedProducts,
  getHomeFeaturedServices,
  getHomeHero,
  getHomeRecentWorks,
  getPage,
  getProductBanners,
  getSiteContact,
  getVisitUs,
} from '@/lib/cms';

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getPage('home'));
}

export default async function Home() {
  const [page, contact, hero, brands, featuredServices, recentWorks, featured, banners, visit] = await Promise.all([
    getPage('home'),
    getSiteContact(),
    getHomeHero(),
    getHomeBrands(),
    getHomeFeaturedServices(),
    getHomeRecentWorks(),
    getHomeFeaturedProducts(),
    getProductBanners('home'),
    getVisitUs('home'),
  ]);
  return (
    <>
      {/* Sections from TuPanel render only when their paragraph exists. Without
          the hero, the page still needs its single H1 (the node title is just
          "Home", so the SEO title is used). */}
      {hero ? <Hero {...hero} contact={contact} /> : <h1 className="sr-only">{page.seoTitle}</h1>}
      {brands && <BrandsStrip {...brands} />}
      {featuredServices && <ServicesGrid {...featuredServices} />}
      {recentWorks && <WorksGallery {...recentWorks} facebook={contact.social.facebook} />}
      {featured && <FeaturedProducts {...featured} />}
      {banners.map((b, i) => (
        <PromoBanner key={i} {...b} contact={contact} />
      ))}
      {visit && <VisitUs {...visit} contact={contact} />}
    </>
  );
}
