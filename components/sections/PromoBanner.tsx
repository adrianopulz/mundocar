import Image from 'next/image';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { WhatsappIcon } from '@/components/ui/icons';
import { Reveal } from '@/components/ui/Reveal';
import type { Promo } from '@/data/content';
import { whatsappLink, type SiteContact } from '@/data/site';
import { formatGs } from '@/lib/format';

export function PromoBanner({
  badge,
  title,
  subtitle,
  price,
  oldPrice,
  validUntil,
  image,
  moreHref,
  buyMessage,
  contact,
}: Promo & { contact: SiteContact }) {
  return (
    <section className="py-12 md:py-16">
      <Container>
        <Reveal>
          <div className="relative grid items-center gap-8 overflow-hidden rounded-2xl border border-line bg-surface-2 p-7 sm:p-12 md:grid-cols-[1.3fr_1fr] md:px-16">
            <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-brand/15 blur-3xl" />
            <div className="relative">
              <div className="flex items-center gap-3">
                <span className="rounded-md bg-cta px-3 py-1 font-display text-lg font-semibold text-black">{badge}</span>
                <span className="font-display text-sm font-medium uppercase tracking-[0.2em] text-cta">Oferta</span>
              </div>
              <h2 className="mt-5 text-3xl font-medium leading-tight text-white sm:text-[42px]">{title}</h2>
              <p className="mt-4 max-w-md text-lg text-white/75">{subtitle}</p>
              <div className="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="font-display text-4xl font-semibold text-brand">{formatGs(price)}</span>
                {oldPrice && (
                  <span className="font-display text-xl text-muted line-through decoration-1">{formatGs(oldPrice)}</span>
                )}
              </div>
              {validUntil && <p className="mt-2 text-sm font-normal text-muted">{validUntil}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                <Button href={whatsappLink(contact, buyMessage)} variant="cta" external>
                  <WhatsappIcon className="size-5" /> Comprar ahora
                </Button>
                <Button href={moreHref} variant="ghost">
                  Ver productos
                </Button>
              </div>
            </div>
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl md:aspect-[4/5]">
              <Image
                src={image}
                alt={title}
                fill
                sizes="(min-width: 768px) 40vw, 90vw"
                className="object-cover transition duration-700 hover:scale-105"
              />
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
