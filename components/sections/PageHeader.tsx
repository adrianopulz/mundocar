import Image from 'next/image';
import type { ReactNode } from 'react';
import { Breadcrumbs, type Crumb } from '@/components/ui/Breadcrumbs';
import { Container } from '@/components/ui/Container';
import { GearRing } from '@/components/ui/icons';

/**
 * Header for every inner page. The photo is a darkened backdrop (atmosphere),
 * never a second content image — so mobile shows one band, not stacked photos.
 * Without an image it falls back to the brand gear + glow.
 */
export function PageHeader({
  title,
  description,
  image,
  breadcrumb,
  children,
}: {
  title: string;
  description?: string;
  image?: string;
  breadcrumb: Crumb[];
  children?: ReactNode;
}) {
  return (
    <section className="relative mb-10 overflow-hidden border-b border-line md:mb-14">
      {image ? (
        <Image
          src={image}
          alt=""
          fill
          preload
          sizes="100vw"
          className="animate-ken-burns object-cover opacity-50"
        />
      ) : (
        <GearRing className="absolute -right-24 top-1/2 size-[520px] -translate-y-1/2 animate-spin-slow text-brand/15 will-change-transform" />
      )}
      {/* Legibility: dark from the text side and from the bottom */}
      <div className="absolute inset-0 bg-linear-to-r from-black via-black/75 to-black/20" />
      <div className="absolute inset-0 bg-linear-to-t from-black via-black/20 to-black/40" />
      {/* Radial gradient instead of filter blur (slow on iOS Safari) */}
      <div className="pointer-events-none absolute -left-40 -top-16 size-[32rem] rounded-full" style={{ background: 'radial-gradient(closest-side, rgb(0 138 206 / 0.15), transparent)' }} />

      <Container className="relative py-12 md:py-20">
        <Breadcrumbs items={breadcrumb} className="animate-fade-up" />
        <h1 className="mt-4 max-w-3xl animate-fade-up text-4xl font-medium leading-tight sm:text-5xl lg:text-[56px] [animation-delay:80ms]">
          {title}
        </h1>
        {description && (
          <p className="mt-4 max-w-xl animate-fade-up text-lg leading-relaxed text-white/80 sm:text-xl [animation-delay:160ms]">
            {description}
          </p>
        )}
        {children && <div className="mt-8 animate-fade-up [animation-delay:240ms]">{children}</div>}
      </Container>

      {/* LED line */}
      <span className="absolute inset-x-0 bottom-0 h-[2px] bg-linear-to-r from-transparent via-brand to-transparent shadow-[0_0_16px_2px] shadow-brand/60" />
    </section>
  );
}
