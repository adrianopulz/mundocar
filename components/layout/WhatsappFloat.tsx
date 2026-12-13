import { whatsappLink, type SiteContact } from '@/data/site';
import { WhatsappIcon } from '@/components/ui/icons';

export function WhatsappFloat({ contact }: { contact: SiteContact }) {
  return (
    <a
      href={whatsappLink(contact, '¡Hola Mundo Car! Quiero hacer una consulta.')}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribinos por WhatsApp"
      className="group fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-full bg-cta p-3.5 text-black shadow-[0_10px_30px_-8px] shadow-cta/70 transition hover:scale-105 hover:bg-cta-light sm:bottom-8 sm:right-8"
    >
      <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-cta/40 [animation-duration:2.5s]" />
      <WhatsappIcon className="size-7" />
      <span className="hidden pr-1 font-display text-sm font-semibold uppercase tracking-wide lg:inline">Consultanos</span>
    </a>
  );
}
