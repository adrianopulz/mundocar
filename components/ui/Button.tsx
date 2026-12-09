import Link from 'next/link';
import type { ReactNode } from 'react';

type Variant = 'primary' | 'cta' | 'ghost';

const base =
  'inline-flex items-center justify-center gap-2 rounded-md px-7 py-3.5 font-display text-[16px] font-medium uppercase tracking-wide transition duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:pointer-events-none disabled:opacity-50';

export const buttonVariants: Record<Variant, string> = {
  primary: `${base} bg-brand-strong text-white hover:bg-brand-stronger hover:shadow-[0_8px_30px_-8px] hover:shadow-brand`,
  cta: `${base} bg-cta text-black hover:bg-cta-light hover:shadow-[0_8px_30px_-8px] hover:shadow-cta`,
  ghost: `${base} border border-white/25 text-white hover:border-brand hover:text-brand`,
};

export function Button({
  href,
  children,
  variant = 'primary',
  external = false,
  className = '',
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  external?: boolean;
  className?: string;
}) {
  const cls = `${buttonVariants[variant]} ${className}`;
  if (external) {
    return (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}
