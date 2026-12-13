import Image from 'next/image';
import Link from 'next/link';
import { QuickAdd } from '@/components/cart/AddToCart';
import { ProductPlaceholder } from '@/components/catalog/ProductPlaceholder';
import type { ProductCardData } from '@/lib/catalog';
import { formatPrice } from '@/lib/format';

/**
 * Light tile on purpose: supplier packshots come as JPGs with white
 * backgrounds. `mix-blend-multiply` turns that white into the tile colour,
 * so no transparent PNGs are needed.
 */
export function ProductCard({ product, priority = false }: { product: ProductCardData; priority?: boolean }) {
  const image = product.images[0];
  return (
    <article className="group relative">
      <Link
        href={`/productos/${product.slug}`}
        className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
      >
        <div className="relative aspect-square overflow-hidden rounded-lg bg-tile">
          {image ? (
            <Image
              src={image}
              alt={product.imageAlt || product.name}
              fill
              loading={priority ? 'eager' : 'lazy'}
              sizes="(min-width: 1024px) 280px, (min-width: 640px) 30vw, 45vw"
              className="object-contain p-[8%] mix-blend-multiply transition duration-700 group-hover:scale-105"
            />
          ) : (
            <ProductPlaceholder />
          )}
        </div>
        <p className="mt-4 font-display text-xs font-medium uppercase tracking-[0.15em] text-muted">{product.brand}</p>
        <h3 className="mt-1 font-sans text-[16px] font-normal leading-snug text-white transition-colors group-hover:text-brand">
          {product.name}
        </h3>
        <p className="mt-2 font-display text-[17px] font-medium text-brand">
          {product.price ? formatPrice(product.price, product.currency) : 'Consultar precio'}
          {product.outOfStock && <span className="ml-2 text-xs font-normal text-muted">Sin stock</span>}
        </p>
      </Link>
      {!product.outOfStock && (
        <div className="absolute right-3 top-3 opacity-100 transition lg:translate-y-1 lg:opacity-0 lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100 lg:group-hover:translate-y-0 lg:group-hover:opacity-100">
          {/* The cart totals in guaraníes: a dollar price goes as "consultar precio". */}
          <QuickAdd
            item={{
              slug: product.slug,
              name: product.name,
              price: product.currency === 'USD' ? undefined : product.price,
              image,
            }}
          />
        </div>
      )}
    </article>
  );
}
