import { site, whatsappLink } from '@/data/site';
import { Container } from '@/components/ui/Container';
import { FacebookIcon, InstagramIcon, WhatsappIcon } from '@/components/ui/icons';

export function SocialLinks({ className = '' }: { className?: string }) {
  const links = [
    { label: 'WhatsApp', href: whatsappLink(), Icon: WhatsappIcon },
    { label: 'Instagram', href: site.social.instagram, Icon: InstagramIcon },
    { label: 'Facebook', href: site.social.facebook, Icon: FacebookIcon },
  ].filter((l): l is { label: string; href: string; Icon: typeof WhatsappIcon } => Boolean(l.href));
  return (
    <ul className={`flex items-center gap-3 ${className}`}>
      {links.map(({ label, href, Icon }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="text-muted transition-colors hover:text-brand"
          >
            <Icon className="size-[22px]" />
          </a>
        </li>
      ))}
    </ul>
  );
}

export function TopBar() {
  return (
    <div className="hidden bg-surface-2 text-[13px] font-normal md:block">
      <Container className="flex h-10 items-center justify-end gap-6">
        <a href={`tel:${site.phoneE164}`} className="font-light text-muted transition-colors hover:text-white">
          {site.phoneDisplay}
        </a>
        <SocialLinks />
      </Container>
    </div>
  );
}
