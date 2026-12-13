import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { PhoneIcon, PinIcon, WhatsappIcon } from '@/components/ui/icons';
import { Reveal } from '@/components/ui/Reveal';
import { addressLine, directionsUrl, site, whatsappLink, type SiteContact } from '@/data/site';
import type { VisitSection } from '@/data/content';

export function VisitUs({ title, text, contact }: VisitSection & { contact: SiteContact }) {
  return (
    <section className="py-12 md:py-16">
      <Container>
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl border border-line bg-surface p-8 sm:p-12">
            <span className="absolute inset-x-12 top-0 h-[2px] bg-linear-to-r from-transparent via-brand to-transparent shadow-[0_0_16px_2px] shadow-brand/60" />
            <div className="grid gap-10 md:grid-cols-[1.2fr_1fr] md:items-center">
              <div>
                <h2 className="text-3xl font-medium sm:text-4xl">{title}</h2>
                {text && <p className="mt-4 max-w-md text-lg text-white/75">{text}</p>}
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button href={whatsappLink(contact, '¡Hola Mundo Car! Quiero agendar una visita al taller.')} variant="cta" external>
                    <WhatsappIcon className="size-5" /> Agendar por WhatsApp
                  </Button>
                  <Button href={directionsUrl(contact)} variant="ghost" external>
                    Cómo llegar
                  </Button>
                </div>
              </div>
              <ul className="space-y-5 text-[17px]">
                <li className="flex gap-4">
                  <PinIcon className="mt-0.5 size-6 shrink-0 text-brand" />
                  <span>{addressLine(contact)}</span>
                </li>
                <li className="flex gap-4">
                  <PhoneIcon className="mt-0.5 size-6 shrink-0 text-brand" />
                  <a href={`tel:${contact.phoneE164}`} className="hover:text-brand">
                    {contact.phoneDisplay}
                  </a>
                </li>
                {site.hours && (
                  <li className="flex gap-4">
                    <span className="mt-0.5 size-6 shrink-0 text-center text-brand">◷</span>
                    <span>{site.hours}</span>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
