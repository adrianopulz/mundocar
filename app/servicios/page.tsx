import type { Metadata } from 'next';
import { PageHeader } from '@/components/sections/PageHeader';
import { PromoBanner } from '@/components/sections/PromoBanner';
import { ServiceRows } from '@/components/sections/ServiceRows';
import { VisitUs } from '@/components/sections/VisitUs';
import { pageMetadata } from '@/data/pages';
import { getPage, getProductBanners, getServiceLists, getSiteContact, getVisitUs } from '@/lib/cms';

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getPage('servicios'));
}

export default async function ServiciosPage() {
  const [page, contact, visit, lists, banners] = await Promise.all([
    getPage('servicios'),
    getSiteContact(),
    getVisitUs('servicios'),
    getServiceLists(),
    getProductBanners('servicios'),
  ]);
  // Chips jump to every service of every list.
  const services = lists.flatMap((l) => l.services);
  return (
    <>
      <PageHeader title={page.title} description={page.description} image={page.image} breadcrumb={[{ label: page.label }]}>
        {services.length > 0 && (
          <nav aria-label="Servicios">
            <ul className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
              {services.map((s) => (
                <li key={s.slug} className="shrink-0">
                  <a
                    href={`#${s.slug}`}
                    className="block rounded-full border border-white/20 bg-black/40 px-4 py-2 text-sm font-normal text-white/85 backdrop-blur transition-colors hover:border-brand hover:text-white"
                  >
                    {s.shortTitle}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </PageHeader>
      {lists.map((list, i) => (
        <ServiceRows key={i} {...list} contact={contact} />
      ))}
      {banners.map((b, i) => (
        <PromoBanner key={i} {...b} contact={contact} />
      ))}
      {visit && <VisitUs {...visit} contact={contact} />}
    </>
  );
}
