import Image from 'next/image';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import type { SiteContact } from '@/data/site';
import { CartButton } from '@/components/cart/CartButton';
import { NavLinks } from './NavLinks';
import { TopBar } from './TopBar';

export function Header({ contact }: { contact: SiteContact }) {
  return (
    <header className="relative z-30">
      <TopBar contact={contact} />
      <Container className="flex h-[76px] items-center justify-between md:h-[150px]">
        <Link href="/" aria-label="Mundo Car — inicio" className="shrink-0">
          {/* Pre-optimized WebP served as a static file (no image optimizer round trip). */}
          <Image
            src="/logo.webp"
            unoptimized
            alt="Mundo Car Equipamientos"
            width={362}
            height={284}
            loading="eager"
            className="h-[60px] w-auto md:h-[110px]"
          />
        </Link>
        <div className="flex items-center gap-2 md:gap-8">
          <NavLinks contact={contact} />
          <CartButton />
        </div>
      </Container>
    </header>
  );
}
