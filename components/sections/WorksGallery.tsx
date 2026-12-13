import Image from 'next/image';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { FacebookIcon } from '@/components/ui/icons';
import { Reveal } from '@/components/ui/Reveal';
import type { WorksSection } from '@/data/content';
import { SectionTitle } from './SectionTitle';

const shapeClass = { tall: 'md:row-span-2', wide: 'md:col-span-2' } as const;

export function WorksGallery({ title, text, works, facebook }: WorksSection & { facebook: string | null }) {
  return (
    <section className="py-12 md:py-16">
      <Container>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionTitle>{title}</SectionTitle>
            {text && <p className="mt-3 max-w-lg text-lg text-white/70">{text}</p>}
          </div>
          {facebook && (
            <Button href={facebook} variant="ghost" external className="self-start sm:self-auto">
              <FacebookIcon className="size-5" /> Ver más trabajos
            </Button>
          )}
        </div>

        <ul className="mt-10 grid grid-flow-dense auto-rows-[220px] grid-cols-2 gap-3 md:auto-rows-[240px] md:grid-cols-4 md:gap-4">
          {works.map((w, i) => (
            <Reveal
              as="li"
              key={w.image + i}
              delay={i * 80}
              className={`group relative overflow-hidden rounded-xl ${w.shape ? shapeClass[w.shape] : ''} ${
                w.shape === 'wide' ? 'col-span-2' : ''
              }`}
            >
              <Image
                src={w.image}
                alt={w.alt || [w.title, w.tag].filter(Boolean).join(' — ')}
                fill
                sizes="(min-width: 768px) 25vw, 50vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                {w.tag && (
                  <p className="font-display text-xs font-medium uppercase tracking-[0.15em] text-brand">{w.tag}</p>
                )}
                <p className="mt-1 font-display text-lg font-medium leading-tight">{w.title}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}
