import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { CatalogBrowser } from '@/components/catalog/CatalogBrowser';
import { ProductList } from '@/components/catalog/ProductList';
import { PageHeader } from '@/components/sections/PageHeader';
import { buttonVariants } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { WhatsappIcon } from '@/components/ui/icons';
import { catalogSeo } from '@/data/pages';
import { whatsappLink, type SiteContact } from '@/data/site';
import { getCategories, getProductsPage } from '@/lib/catalog';
import { catalogHref, parseCatalogQuery, type CatalogQuery } from '@/lib/catalog-query';
import { getPage, getSiteContact } from '@/lib/cms';
import { buildMetadata, metaDescription } from '@/lib/seo';

/**
 * Indexable: /productos, its pages (?page=2) and category pages (?cat=…),
 * each with a self canonical. Search results and sorted lists (?q=, ?sort=)
 * are noindex,follow with the canonical on the unfiltered list, and so are
 * unknown categories and pages past the end.
 */
export async function generateMetadata({ searchParams }: PageProps<'/productos'>): Promise<Metadata> {
  const query = parseCatalogQuery(await searchParams);
  const [categories, result, page] = await Promise.all([getCategories(), getProductsPage(query), getPage('productos')]);
  const category = categories.find((c) => c.slug === query.cat);
  const badCategory = Boolean(query.cat && !category);
  const pastEnd = query.page > result.pageCount;
  const variant = Boolean(query.q || query.sort !== 'name');
  const noindex = badCategory || pastEnd || variant;

  const cat = badCategory ? undefined : query.cat;
  const title = category ? catalogSeo.categoryTitle(category.name) : page.seoTitle;
  return buildMetadata({
    path: catalogHref({ cat, page: noindex ? 1 : query.page }),
    title: catalogSeo.pageTitle(title, noindex ? 1 : query.page),
    description: category
      ? metaDescription([catalogSeo.categoryDescription(category.name)])
      : (page.seoDescription ?? page.description),
    image: page.image,
    noindex,
  });
}

export default async function ProductosPage({ searchParams }: PageProps<'/productos'>) {
  const page = await getPage('productos');
  return (
    <>
      <PageHeader title={page.title} description={page.description} image={page.image} breadcrumb={[{ label: page.label }]} />
      <Container>
        {/* The URL decides what to list, so this part renders per request. */}
        <Suspense fallback={<CatalogSkeleton />}>
          <Catalog searchParams={searchParams} />
        </Suspense>
      </Container>
    </>
  );
}

async function Catalog({ searchParams }: Pick<PageProps<'/productos'>, 'searchParams'>) {
  const query = parseCatalogQuery(await searchParams);
  const [categories, result, contact] = await Promise.all([getCategories(), getProductsPage(query), getSiteContact()]);
  const category = categories.find((c) => c.slug === query.cat);

  return (
    <CatalogBrowser query={query} categories={categories} total={result.total} pageCount={result.pageCount}>
      {result.products.length > 0 ? (
        <ProductList key={catalogHref(query)} products={result.products} />
      ) : (
        <CatalogEmpty query={query} categoryName={category?.name} pastEnd={result.total > 0} contact={contact} />
      )}
    </CatalogBrowser>
  );
}

function CatalogEmpty({
  query,
  categoryName,
  pastEnd,
  contact,
}: {
  query: CatalogQuery;
  categoryName?: string;
  pastEnd: boolean;
  contact: Pick<SiteContact, 'whatsapp'>;
}) {
  if (pastEnd) {
    return (
      <div className="flex flex-col items-center gap-5 rounded-2xl border border-line bg-surface px-6 py-16 text-center">
        <p className="text-xl">Esta página no existe.</p>
        <Link href={catalogHref({ ...query, page: 1 })} className={buttonVariants.ghost}>
          Volver a la primera página
        </Link>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center gap-5 rounded-2xl border border-line bg-surface px-6 py-16 text-center">
      <p className="text-xl">
        No encontramos {query.q ? `“${query.q}”` : 'productos'}
        {categoryName && ` en ${categoryName}`}.
      </p>
      <p className="max-w-md font-normal text-muted">
        Trabajamos con muchos más productos de los que están en la web. Preguntanos y te decimos si lo tenemos.
      </p>
      <a
        href={whatsappLink(contact, `¡Hola Mundo Car! ¿Tienen ${query.q || 'este producto'}?`)}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonVariants.cta}
      >
        <WhatsappIcon className="size-5" /> Preguntar por WhatsApp
      </a>
    </div>
  );
}

function CatalogSkeleton() {
  return (
    <div aria-hidden>
      <div className="-mx-5 mb-8 h-[9.75rem] border-b border-line px-5 py-4 sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10" />
      <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
        {Array.from({ length: 8 }, (_, i) => (
          <li key={i}>
            <div className="aspect-square animate-pulse rounded-lg bg-surface-2" />
            <div className="mt-4 h-3 w-1/3 rounded bg-surface-2" />
            <div className="mt-2 h-4 w-4/5 rounded bg-surface-2" />
          </li>
        ))}
      </ul>
    </div>
  );
}
