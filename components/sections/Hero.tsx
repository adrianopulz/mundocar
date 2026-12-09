import Image from 'next/image';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { CheckIcon, GearRing, WhatsappIcon } from '@/components/ui/icons';
import { whatsappLink } from '@/data/site';

type HeroProps = {
  eyebrow: string;
  titleLead: string;
  titleBrand: string;
  subtitle: string;
  cta: { label: string; href: string };
  whatsappMessage: string;
  image: string;
  highlights: string[];
};

const delay = (ms: number) => ({ animationDelay: `${ms}ms` });
const MASK = 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 45%, transparent 100%)';

export function Hero({ eyebrow, titleLead, titleBrand, subtitle, cta, whatsappMessage, image, highlights }: HeroProps) {
  return (
    <section className="relative overflow-hidden">
      <Container className="grid items-center gap-6 pb-12 pt-2 md:grid-cols-[1.05fr_1fr] md:pb-16 md:pt-6">
        {/* Copy */}
        <div className="relative z-10 order-2 md:order-1">
          <p className="animate-fade-up font-display text-sm font-medium uppercase tracking-[0.25em] text-brand" style={delay(50)}>
            {eyebrow}
          </p>
          <h1
            className="mt-4 animate-fade-up text-[34px] font-medium leading-[1.1] text-white sm:text-5xl lg:text-[54px]"
            style={delay(120)}
          >
            {titleLead}{' '}
            <span className="animate-shine bg-linear-to-r from-brand via-white to-brand bg-[length:200%_100%] bg-clip-text text-transparent">
              {titleBrand}
            </span>
          </h1>
          <p className="mt-6 max-w-md animate-fade-up text-xl leading-snug text-white/80 sm:text-2xl" style={delay(250)}>
            {subtitle}
          </p>
          <div className="mt-9 flex animate-fade-up flex-wrap gap-3" style={delay(380)}>
            <Button href={cta.href}>{cta.label}</Button>
            <Button href={whatsappLink(whatsappMessage)} variant="ghost" external>
              <WhatsappIcon className="size-5" /> Consultar
            </Button>
          </div>
          <ul className="mt-9 flex animate-fade-up flex-wrap gap-x-6 gap-y-2" style={delay(500)}>
            {highlights.map((h) => (
              <li key={h} className="flex items-center gap-2 text-sm font-normal text-white/70">
                <CheckIcon className="size-4 text-brand" /> {h}
              </li>
            ))}
          </ul>
        </div>

        {/* Visual */}
        <div className="relative order-1 aspect-[4/3] w-full md:order-2 md:aspect-square" aria-hidden="true">
          <div className="absolute left-1/2 top-1/2 size-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/25 blur-[90px]" />
          <GearRing className="absolute left-1/2 top-1/2 size-[100%] -translate-x-1/2 -translate-y-1/2 animate-spin-slow text-brand/25" />

          <div
            className="absolute inset-0 animate-fade-up overflow-hidden"
            style={{ ...delay(0), maskImage: MASK, WebkitMaskImage: MASK }}
          >
            <Image
              src={image}
              alt=""
              fill
              preload
              fetchPriority="high"
              sizes="(min-width: 768px) 50vw, 100vw"
              className="animate-ken-burns object-cover"
            />
            <div className="absolute inset-y-0 left-0 w-1/4 animate-sweep bg-linear-to-r from-transparent via-white/15 to-transparent" />
          </div>

          <div className="absolute bottom-[12%] left-[18%] right-[18%] h-[2px] origin-center animate-led rounded-full bg-linear-to-r from-transparent via-brand to-transparent shadow-[0_0_18px_3px] shadow-brand/70" />
        </div>
      </Container>
    </section>
  );
}
