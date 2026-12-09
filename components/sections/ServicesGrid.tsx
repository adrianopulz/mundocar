import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import type { Service } from '@/data/content';
import { SectionTitle } from './SectionTitle';

export function ServicesGrid({ title, services }: { title: string; services: Service[] }) {
  return (
    <section className="py-12 md:py-16">
      <Container>
        <SectionTitle>{title}</SectionTitle>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <Reveal as="li" key={s.slug} delay={i * 110}>
              <Link
                href={`/servicios#${s.slug}`}
                className="group flex h-full flex-col border border-line transition-colors duration-300 hover:border-brand/60"
              >
                <div className="relative aspect-[3/2] overflow-hidden">
                  <Image
                    src={s.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 90vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <h3 className="flex flex-1 items-center justify-center px-10 py-12 text-center text-[22px] leading-snug text-white transition-colors group-hover:text-brand">
                  {s.title}
                </h3>
              </Link>
            </Reveal>
          ))}
        </ul>
        <div className="mt-10 flex justify-center">
          <Button href="/servicios">Más servicios</Button>
        </div>
      </Container>
    </section>
  );
}
