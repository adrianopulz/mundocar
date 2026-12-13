import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ProductBrowser } from '@/components/catalog/ProductBrowser';
import { ProductList } from '@/components/catalog/ProductList';
import { PageHeader } from '@/components/sections/PageHeader';
import { Container } from '@/components/ui/Container';
import { pageMetadata, pages } from '@/data/pages';
import { getCategories, getProducts } from '@/lib/catalog';
import { getSiteContact } from '@/lib/cms';

const page = pages.productos;
export const metadata: Metadata = pageMetadata(page);

export default async function ProductosPage() {
  const [products, contact] = await Promise.all([getProducts(), getSiteContact()]);
  const categories = getCategories(products);

  return (
    <>
      <PageHeader title={page.title} description={page.description} image={page.image} breadcrumb={[{ label: page.label }]} />
      <Container>
        {/* The browser reads URL filters on the client; the fallback is the full,
            crawlable list in the static HTML. */}
        <Suspense fallback={<ProductList products={products} />}>
          <ProductBrowser products={products} categories={categories} contact={contact} />
        </Suspense>
      </Container>
    </>
  );
}
