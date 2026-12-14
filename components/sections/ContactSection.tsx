import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { MailIcon, PhoneIcon, PinIcon, WhatsappIcon } from '@/components/ui/icons';
import { Reveal } from '@/components/ui/Reveal';
import { SocialLinks } from '@/components/layout/TopBar';
import { OpeningHoursItem } from './OpeningHoursItem';
import { addressLine, mapsQuery, site, whatsappLink, type SiteContact } from '@/data/site';

export function ContactSection({ contact }: { contact: SiteContact }) {
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(mapsQuery(contact))}&z=16&output=embed`;
  return (
    <section className="py-6">
      <Container className="grid gap-6 md:grid-cols-[1fr_1.4fr]">
        <Reveal className="flex flex-col gap-8 rounded-2xl bg-surface-2 p-8 sm:p-10">
          <ul className="flex flex-col gap-6 text-[17px] font-light text-white/85">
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
            {contact.email && (
              <li className="flex gap-4">
                <MailIcon className="mt-0.5 size-6 shrink-0 text-brand" />
                <a href={`mailto:${contact.email}`} className="break-all hover:text-brand">
                  {contact.email}
                </a>
              </li>
            )}
            <OpeningHoursItem hours={contact.hours} />
          </ul>
          <Button href={whatsappLink(contact, '¡Hola Mundo Car! Quiero hacer una consulta.')} variant="cta" external className="self-start">
            <WhatsappIcon className="size-5" /> Escribinos por WhatsApp
          </Button>
          <div>
            <p className="mb-3 text-sm font-light text-muted">Seguinos</p>
            <SocialLinks contact={contact} />
          </div>
        </Reveal>
        <Reveal delay={120} className="relative min-h-[360px] overflow-hidden rounded-2xl border border-line">
          <iframe
            title={`Ubicación de ${site.name}`}
            src={mapSrc}
            className="absolute inset-0 size-full grayscale invert-[.92] hue-rotate-180"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </Reveal>
      </Container>
    </section>
  );
}
