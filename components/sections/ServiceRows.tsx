import Image from 'next/image';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import type { ServiceList } from '@/data/content';
import { whatsappLink, type SiteContact } from '@/data/site';
import { formatPrice } from '@/lib/format';

export function ServiceRows({ title, text, services, contact }: ServiceList & { contact: SiteContact }) {
  if (!services.length) return null;
  // With a list heading (H2), each service is an H3; without it, services are H2.
  const ItemHeading = title ? 'h3' : 'h2';
  return (
    <section className="py-6">
      <Container className="flex flex-col gap-14 md:gap-24">
        {(title || text) && (
          <Reveal className="max-w-3xl">
            {title && <h2 className="text-3xl font-medium text-white sm:text-4xl">{title}</h2>}
            {text && <p className="mt-4 text-lg text-white/75">{text}</p>}
          </Reveal>
        )}
        {services.map((s, i) => {
          const reversed = i % 2 === 1;
          return (
            <article
              id={s.slug}
              key={s.slug}
              className={`grid scroll-mt-24 items-center gap-6 md:gap-12 ${s.image ? 'md:grid-cols-2' : ''}`}
            >
              {s.image && (
                <Reveal className={`relative aspect-[3/2] overflow-hidden rounded-xl ${reversed ? 'md:order-2' : ''}`}>
                  <Image
                    src={s.image}
                    alt={s.imageAlt || s.title}
                    fill
                    sizes="(min-width: 768px) 45vw, 100vw"
                    className="object-cover transition duration-700 hover:scale-105"
                  />
                </Reveal>
              )}
              {/* No image: text only, kept to a readable width. */}
              <Reveal delay={s.image ? 120 : 0} className={s.image ? (reversed ? 'md:pl-6' : 'md:pr-6') : 'max-w-3xl'}>
                <ItemHeading className="text-2xl font-medium text-white sm:text-3xl">{s.title}</ItemHeading>
                {s.price && (
                  <p className="mt-3 font-display text-lg text-brand">
                    Desde <span className="font-semibold">{formatPrice(s.price, s.currency)}</span>
                  </p>
                )}
                {s.description && (
                  <p className="mt-5 text-[17px] font-light leading-relaxed text-white/70">{s.description}</p>
                )}
                <div className="mt-7 flex flex-wrap gap-3">
                  <Button href={whatsappLink(contact, `¡Hola! Quiero consultar por: ${s.title}`)} external>
                    Consultar
                  </Button>
                  {s.link && (
                    <Button href={s.link.url} variant="ghost" external={/^https?:\/\//.test(s.link.url)}>
                      {s.link.text}
                    </Button>
                  )}
                </div>
              </Reveal>
            </article>
          );
        })}
      </Container>
    </section>
  );
}
