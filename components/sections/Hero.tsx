import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { CheckIcon, WhatsappIcon } from '@/components/ui/icons';
import { whatsappLink, type SiteContact } from '@/data/site';
import { HeroSlides, type HeroImage } from './HeroSlides';

export type HeroProps = {
  eyebrow: string;
  titleLead: string;
  titleBrand: string;
  subtitle: string;
  /** Null when TuPanel sends no link: only the WhatsApp button shows. */
  cta: { label: string; href: string } | null;
  whatsappMessage: string;
  /** One or more photos; several rotate every ~5.5s. */
  images: HeroImage[];
  highlights: string[];
};

const delay = (ms: number) => ({ animationDelay: `${ms}ms` });
/** Comet-like arc of light, masked down to a ring `px` thick. */
const halo = (px: number) => {
  const mask = `radial-gradient(farthest-side, transparent calc(100% - ${px + 1}px), #000 calc(100% - ${px}px))`;
  return {
    background:
      'conic-gradient(from 0turn, transparent 0turn 0.55turn, rgb(0 138 206 / 0.15) 0.65turn, #008ace 0.86turn, #dff3ff 0.9turn, transparent 0.905turn)',
    mask,
    WebkitMask: mask,
  };
};
const HALO = halo(2);
// Soft glow around the ring, drawn with gradients only. A CSS `filter: blur()`
// on a continuously rotating, masked layer is very slow in iOS Safari (the
// page could stay blank for seconds), so the softness lives in the mask.
const HALO_GLOW = (() => {
  const mask = 'radial-gradient(farthest-side, transparent calc(100% - 26px), #000 calc(100% - 12px), transparent 100%)';
  return {
    background:
      'conic-gradient(from 0turn, transparent 0turn 0.5turn, rgb(0 138 206 / 0.12) 0.65turn, #008ace 0.86turn, #dff3ff 0.9turn, transparent 0.95turn)',
    mask,
    WebkitMask: mask,
  };
})();

export function Hero({
  eyebrow,
  titleLead,
  titleBrand,
  subtitle,
  cta,
  whatsappMessage,
  images,
  highlights,
  contact,
}: HeroProps & { contact: SiteContact }) {
  return (
    <section className="relative overflow-hidden">
      <Container className="grid items-center gap-6 pb-12 pt-0 md:grid-cols-[1.05fr_1fr] md:pb-16 md:pt-6">
        {/* Copy */}
        <div className="relative z-10 order-2 md:order-1">
          <p className="animate-fade-up font-display text-sm font-medium uppercase tracking-[0.25em] text-brand" style={delay(50)}>
            {eyebrow}
          </p>
          <h1
            className="mt-4 animate-fade-up text-[34px] font-medium leading-[1.1] text-white sm:text-5xl lg:text-[54px]"
            style={delay(120)}
          >
            {titleLead}
            {titleBrand && (
              <>
                {' '}
                <span className="animate-shine bg-linear-to-r from-brand via-white to-brand bg-[length:200%_100%] bg-clip-text text-transparent">
                  {titleBrand}
                </span>
              </>
            )}
          </h1>
          {subtitle && (
            <p className="mt-6 max-w-md animate-fade-up text-xl leading-snug text-white/80 sm:text-2xl" style={delay(250)}>
              {subtitle}
            </p>
          )}
          <div className="mt-9 flex animate-fade-up flex-wrap gap-3" style={delay(380)}>
            {cta && <Button href={cta.href}>{cta.label}</Button>}
            <Button href={whatsappLink(contact, whatsappMessage)} variant="ghost" external>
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

        {/* Visual: photo in a crisp circle + LED halo orbiting the ring */}
        <div className="relative order-1 mx-auto aspect-square w-full max-w-[420px] md:order-2 md:max-w-[560px]">
          {/* Backlight: radial gradient, not filter blur (slow on iOS Safari) */}
          <div
            className="absolute -inset-[4%] rounded-full"
            style={{ background: 'radial-gradient(closest-side, rgb(0 138 206 / 0.3), transparent)' }}
          />

          {/* Speedometer-style tick ring, slow */}
          <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 size-full animate-spin-slow text-white/15 will-change-transform">
            <circle cx="50" cy="50" r="49" fill="none" stroke="currentColor" strokeWidth="0.6" strokeDasharray="0.4 2.2" />
          </svg>

          {/* Static ring + orbiting light (soft wide copy = glow) */}
          <div className="absolute inset-[4%] rounded-full border border-white/10" />
          <div className="absolute inset-[calc(4%-12px)] animate-orbit rounded-full opacity-70 will-change-transform" style={HALO_GLOW} />
          <div className="absolute inset-[4%] animate-orbit rounded-full will-change-transform" style={HALO} />

          {/* Photo */}
          <div className="absolute inset-[8%] animate-fade-up overflow-hidden rounded-full bg-surface ring-1 ring-white/10">
            <HeroSlides images={images} />
            <div className="absolute inset-y-0 left-0 w-1/4 animate-sweep bg-linear-to-r from-transparent via-white/15 to-transparent" />
            {/* Vignette so the edge reads as a lens, not a crop */}
            <div className="absolute inset-0 rounded-full shadow-[inset_0_0_60px_20px_rgba(0,0,0,0.75)]" />
          </div>
        </div>
      </Container>
    </section>
  );
}
