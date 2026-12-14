import Image from 'next/image';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { WhatsappIcon } from '@/components/ui/icons';
import { Reveal } from '@/components/ui/Reveal';
import { promoDiscount, type Promo } from '@/data/content';
import { whatsappLink, type SiteContact } from '@/data/site';
import { formatPrice } from '@/lib/format';

export function PromoBanner({
  eyebrow,
  title,
  text,
  price,
  oldPrice,
  currency,
  validUntil,
  image,
  imageAlt,
  more,
  buyMessage,
  contact,
}: Promo & { contact: SiteContact }) {
  const discount = promoDiscount(price, oldPrice);
  return (
    <section className="py-12 md:py-16">
      <Container>
        <Reveal>
          <div
            className={`relative grid items-center gap-8 overflow-hidden rounded-2xl border border-line bg-surface-2 p-7 sm:p-12 md:px-16 ${image ? 'md:grid-cols-[1.3fr_1fr]' : ''}`}
          >
            {/* Radial gradient instead of filter blur (slow on iOS Safari) */}
            <div className="pointer-events-none absolute -right-40 -top-40 size-[28rem] rounded-full" style={{ background: 'radial-gradient(closest-side, rgb(0 138 206 / 0.15), transparent)' }} />
            <div className="relative">
              {(discount || eyebrow) && (
                <div className="flex items-center gap-3">
                  {discount && (
                    <span className="rounded-md bg-cta px-3 py-1 font-display text-lg font-semibold text-black">
                      -{discount}%
                    </span>
                  )}
                  {eyebrow && (
                    <span className="font-display text-sm font-medium uppercase tracking-[0.2em] text-cta">{eyebrow}</span>
                  )}
                </div>
              )}
              <h2 className="mt-5 text-3xl font-medium leading-tight text-white sm:text-[42px]">{title}</h2>
              {text && <p className="mt-4 max-w-md text-lg text-white/75">{text}</p>}
              {price !== undefined && (
                <div className="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span className="font-display text-4xl font-semibold text-brand">{formatPrice(price, currency)}</span>
                  {discount && oldPrice && (
                    <span className="font-display text-xl text-muted line-through decoration-1">
                      {formatPrice(oldPrice, currency)}
                    </span>
                  )}
                </div>
              )}
              {validUntil && <p className="mt-2 text-sm font-normal text-muted">{validUntil}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                <Button href={whatsappLink(contact, buyMessage)} variant="cta" external>
                  <WhatsappIcon className="size-5" /> Comprar ahora
                </Button>
                {more && (
                  <Button href={more.href} variant="ghost" external={/^https?:/.test(more.href)}>
                    {more.label}
                  </Button>
                )}
              </div>
            </div>
            {image && (
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl">
                <Image
                  src={image}
                  alt={imageAlt || title}
                  fill
                  sizes="(min-width: 768px) 40vw, 90vw"
                  className="object-cover transition duration-700 hover:scale-105"
                />
              </div>
            )}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
