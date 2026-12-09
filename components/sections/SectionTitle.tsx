import type { ReactNode } from 'react';
import { Reveal } from '@/components/ui/Reveal';

export function SectionTitle({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <Reveal className={className}>
      <h2 className="text-[34px] leading-tight text-white sm:text-5xl">{children}</h2>
    </Reveal>
  );
}
