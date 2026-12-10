import Image from 'next/image';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { CartButton } from '@/components/cart/CartButton';
import { NavLinks } from './NavLinks';
import { TopBar } from './TopBar';

export function Header() {
  return (
    <header className="relative z-30">
      <TopBar />
      <Container className="flex h-[76px] items-center justify-between md:h-[150px]">
        <Link href="/" aria-label="Mundo Car — inicio" className="shrink-0">
          <Image
            src="/logo.png"
            alt="Mundo Car Equipamientos"
            width={362}
            height={284}
            loading="eager"
            className="h-[60px] w-auto md:h-[110px]"
          />
        </Link>
        <div className="flex items-center gap-2 md:gap-8">
          <NavLinks />
          <CartButton />
        </div>
      </Container>
    </header>
  );
}
