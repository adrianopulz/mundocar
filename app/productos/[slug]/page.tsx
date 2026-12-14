import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildMetadata, productDescription, productJsonLd, productTitle } from '@/lib/seo';
import { AddToCart } from '@/components/cart/AddToCart';
import { ProductGallery } from '@/components/catalog/ProductGallery';
import { ProductCard } from '@/components/sections/ProductCard';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Container } from '@/components/ui/Container';
import { CheckIcon, WhatsappIcon } from '@/components/ui/icons';
import { buttonVariants } from '@/components/ui/Button';
import { whatsappLink } from '@/data/site';
import { getProduct, getProducts, getRelatedProducts } from '@/lib/catalog';
import { catalogHref } from '@/lib/catalog-query';
import { getSiteContact } from '@/lib/cms';
import { formatPrice } from '@/lib/format';

// Cache Components refuses an empty generateStaticParams. With no products in
// TuPanel yet, a placeholder keeps the build going and renders a 404 (product
// slugs never start with "_"). Real slugs are still served on demand.
const PLACEHOLDER_SLUG = '__placeholder__';

export async function generateStaticParams() {
  const products = await getProducts();
  if (products.length === 0) return [{ slug: PLACEHOLDER_SLUG }];
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<'/productos/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  if (slug === PLACEHOLDER_SLUG) return {};
  const product = await getProduct(slug);
  if (!product) return {};
  return buildMetadata({
    path: `/productos/${product.slug}`,
    title: productTitle(product.name, product.brand),
    description: productDescription(product),
    // No photo: buildMetadata falls back to the site image and its own alt.
    image: product.images[0],
    imageAlt: product.images[0] ? product.imageAlt || product.name : undefined,
  });
}

/**
 * The slug is read inside <Suspense>. Products returned by generateStaticParams
 * are prerendered whole at build time; a product created later is generated on
 * its first request, and with `params` awaited outside Suspense that render had
 * no static shell: an empty body locally and a 500 on Netlify for unknown
 * slugs. Now the layout (header, footer) is the shell and the product streams in.
 */
export default function ProductPage({ params }: PageProps<'/productos/[slug]'>) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      {params.then(({ slug }) => (
        <ProductDetail slug={slug} />
      ))}
    </Suspense>
  );
}

function ProductSkeleton() {
  return (
    <Container className="pt-2">
      <div className="mb-8 h-5 w-48 animate-pulse rounded bg-surface-2" />
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="aspect-square animate-pulse rounded-xl bg-surface-2" />
        <div className="space-y-4">
          <div className="h-4 w-24 animate-pulse rounded bg-surface-2" />
          <div className="h-10 w-3/4 animate-pulse rounded bg-surface-2" />
          <div className="h-8 w-40 animate-pulse rounded bg-surface-2" />
        </div>
      </div>
    </Container>
  );
}

async function ProductDetail({ slug }: { slug: string }) {
  if (slug === PLACEHOLDER_SLUG) notFound();
  const product = await getProduct(slug);
  if (!product) notFound();
  const [related, contact] = await Promise.all([getRelatedProducts(product), getSiteContact()]);
  const hasDescription = product.description.length > 0;
  const hasSpecs = !!product.specs?.length;

  return (
    <>
      <JsonLd data={productJsonLd(product)} />
      <Container className="pt-2">
        <Breadcrumbs
          className="mb-8"
          items={[
            { label: 'Productos', href: '/productos' },
            {
              label: product.category,
              href: product.categorySlug ? catalogHref({ cat: product.categorySlug }) : catalogHref({}),
            },
            { label: product.name },
          ]}
        />

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="animate-fade-up">
            <ProductGallery images={product.images} alt={product.name} />
          </div>

          <div className="animate-fade-up [animation-delay:120ms]">
            <p className="font-display text-sm font-medium uppercase tracking-[0.2em] text-brand">{product.brand}</p>
            <h1 className="mt-3 text-3xl font-medium leading-tight sm:text-[40px]">{product.name}</h1>
            {/* Only TuPanel's short description: falling back to the long one would repeat it below. */}
            {product.summary && <p className="mt-5 text-lg leading-relaxed text-white/80">{product.summary}</p>}

            <p className="mt-8 font-display text-3xl font-medium">
              {product.price ? (
                formatPrice(product.price, product.currency)
              ) : (
                <span className="text-white/80">Consultar precio</span>
              )}
            </p>
            {product.outOfStock && (
              <p className="mt-3 inline-flex rounded-md border border-line px-3 py-1 text-sm font-normal text-muted">
                Sin stock por el momento
              </p>
            )}

            <div className="mt-8 flex flex-col gap-4">
              {/* Out of stock: only the WhatsApp question. The cart totals in guaraníes,
                  so a dollar price goes as "consultar precio". */}
              {!product.outOfStock && (
                <AddToCart
                  item={{
                    slug: product.slug,
                    name: product.name,
                    price: product.currency === 'USD' ? undefined : product.price,
                    image: product.images[0],
                  }}
                />
              )}
              <a
                href={whatsappLink(contact, `¡Hola Mundo Car! Quiero consultar por: ${product.name}`)}
                target="_blank"
                rel="noopener noreferrer"
                className={`${buttonVariants.ghost} self-start`}
              >
                <WhatsappIcon className="size-5" /> Consultar este producto
              </a>
            </div>

            {!!product.features?.length && (
              <ul className="mt-10 space-y-3 border-t border-line pt-8">
                {product.features.map((f) => (
                  <li key={f} className="flex gap-3 font-normal text-white/85">
                    <CheckIcon className="mt-0.5 size-5 shrink-0 text-cta" />
                    {f}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Without specs the description takes the full row; without either, no block. */}
        {(hasDescription || hasSpecs) && (
          <section
            className={`mt-16 grid gap-10 border-t border-line pt-12 lg:gap-16 ${hasDescription && hasSpecs ? 'lg:grid-cols-[1.4fr_1fr]' : ''}`}
          >
            {hasDescription && (
              <div>
                <h2 className="text-2xl font-medium">Descripción</h2>
                <div className="mt-5 space-y-4 text-[17px] leading-relaxed text-white/80">
                  {product.description.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </div>
            )}
            {hasSpecs && (
              <div>
                <h2 className="text-2xl font-medium">Especificaciones</h2>
                <dl className="mt-5 divide-y divide-line rounded-xl border border-line">
                  {product.specs!.map((s) => (
                    <div key={s.label} className="flex justify-between gap-4 px-5 py-3.5 font-normal">
                      <dt className="text-muted">{s.label}</dt>
                      <dd className="text-right">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </section>
        )}
      </Container>

      {related.length > 0 && (
        <section className="mt-20">
          <Container>
            <h2 className="text-3xl">También te puede interesar</h2>
            <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
              {related.map((p) => (
                <li key={p.slug}>
                  <ProductCard product={p} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  );
}
