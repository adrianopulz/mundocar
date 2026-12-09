import Link from 'next/link';
import { cacheLife } from 'next/cache';
import { Container } from '@/components/ui/Container';
import { menuItems, site } from '@/data/site';

async function CurrentYear() {
  'use cache';
  cacheLife('days');
  return <>{new Date().getFullYear()}</>;
}

export function Footer() {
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
        <address className="pb-28 text-center not-italic leading-relaxed sm:pb-12">
          {site.address}
          <br />
          <a href={`tel:${site.phoneE164}`} className="transition-colors hover:text-white">
            {site.phoneDisplay}
          </a>
        </address>
      </Container>
    </footer>
  );
}
