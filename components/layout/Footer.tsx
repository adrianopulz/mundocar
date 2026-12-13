import Image from 'next/image';
import Link from 'next/link';
import { cacheLife } from 'next/cache';
import { Container } from '@/components/ui/Container';
import { addressLine, menuItems, site, type SiteContact } from '@/data/site';
import { PULZLAB_ORG } from '@/lib/seo';

async function CurrentYear() {
  'use cache';
  cacheLife('days');
  return <>{new Date().getFullYear()}</>;
}

export function Footer({ contact }: { contact: SiteContact }) {
  return (
    <footer className="mt-24 text-sm font-normal text-muted">
      <Container>
        <div className="flex flex-col items-center gap-4 border-t border-line py-8 sm:flex-row sm:justify-between">
          <p>
            © <CurrentYear /> {site.name}
          </p>
          <nav aria-label="Pie de página">
            <ul className="flex flex-wrap justify-center gap-4">
              {menuItems.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition-colors hover:text-brand">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <address className="text-center not-italic leading-relaxed">
          {addressLine(contact)}
          <br />
          <a href={`tel:${contact.phoneE164}`} className="transition-colors hover:text-white">
            {contact.phoneDisplay}
          </a>
        </address>
        {/* Ecosystem credit: followable link (rel="noopener" only — see docs/seo.md) */}
        <div className="flex justify-center pb-28 pt-8 sm:pb-12">
          <a
            href={PULZLAB_ORG.url}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-2 text-xs text-white/40 transition-colors hover:text-white/80 [&>img]:opacity-50 [&>img]:transition-opacity hover:[&>img]:opacity-90"
          >
            <span>Desarrollado por</span>
            <Image src="/pulzlab-logo-white.svg" alt={PULZLAB_ORG.name} width={71} height={18} className="h-[18px] w-auto" />
          </a>
        </div>
      </Container>
    </footer>
  );
}
