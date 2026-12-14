import Image from 'next/image';
import type { Metadata } from 'next';
import { cacheLife } from 'next/cache';
import { FacebookIcon, InstagramIcon, PhoneIcon, PinIcon, WhatsappIcon } from '@/components/ui/icons';
import { contact, site, whatsappLink } from '@/data/site';
import { buildMetadata, DEFAULT_DESCRIPTION, DEFAULT_TITLE, PULZLAB_ORG } from '@/lib/seo';

// Coming-soon page, served on the production domain until the full site
// (branch `dev`) launches. Same title/description as the future home, so the
// URL keeps its identity in Google when the real site replaces it.
export const metadata: Metadata = buildMetadata({ path: '/', title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION });

const delay = (ms: number) => ({ animationDelay: `${ms}ms` });

/** Comet-like arc of light, masked down to a ring `px` thick (same as the site's hero). */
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
// page could stay black for seconds), so the softness lives in the mask.
const HALO_GLOW = (() => {
  const mask = 'radial-gradient(farthest-side, transparent calc(100% - 26px), #000 calc(100% - 12px), transparent 100%)';
  return {
    background:
      'conic-gradient(from 0turn, transparent 0turn 0.5turn, rgb(0 138 206 / 0.12) 0.65turn, #008ace 0.86turn, #dff3ff 0.9turn, transparent 0.95turn)',
    mask,
    WebkitMask: mask,
  };
})();

async function CurrentYear() {
  'use cache';
  cacheLife('days');
  return <>{new Date().getFullYear()}</>;
}

export default function ComingSoon() {
  const social = [
    { label: 'Instagram', href: contact.social.instagram, Icon: InstagramIcon },
    { label: 'Facebook', href: contact.social.facebook, Icon: FacebookIcon },
  ].filter((l): l is { label: string; href: string; Icon: typeof InstagramIcon } => Boolean(l.href));

  return (
    <main className="relative flex min-h-svh flex-col items-center overflow-hidden px-6">
      {/* Ambient light: a radial gradient, not a 120px blur (expensive on iOS Safari) */}
      <div
        className="pointer-events-none absolute left-1/2 top-[18%] size-[760px] -translate-x-1/2 -translate-y-[120px] rounded-full"
        style={{ background: 'radial-gradient(closest-side, rgb(0 138 206 / 0.15), transparent)' }}
      />

      <div className="relative flex w-full max-w-3xl flex-1 flex-col items-center justify-center py-8 text-center">
        {/* Logo inside the LED ring */}
        <div className="relative aspect-square w-[220px] animate-fade-up sm:w-[240px]" style={delay(0)}>
          <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 size-full animate-spin-slow text-white/15 will-change-transform">
            <circle cx="50" cy="50" r="49" fill="none" stroke="currentColor" strokeWidth="0.6" strokeDasharray="0.4 2.2" />
          </svg>
          <div className="absolute inset-[6%] rounded-full border border-white/10" />
          <div className="absolute inset-[calc(6%-12px)] animate-orbit rounded-full opacity-70 will-change-transform" style={HALO_GLOW} />
          <div className="absolute inset-[6%] animate-orbit rounded-full will-change-transform" style={HALO} />
          <div className="absolute inset-[10%] flex items-center justify-center rounded-full bg-surface/60 shadow-[inset_0_0_60px_10px_rgba(0,0,0,0.8)]">
            {/* Pre-optimized WebP (22 KB) served as a static file: no round trip to
                the image optimizer, which revalidates on every request here. */}
            <Image
              src="/logo.webp"
              alt={`${site.name} ${site.tagline}`}
              width={362}
              height={284}
              unoptimized
              preload
              fetchPriority="high"
              className="w-[68%] h-auto"
            />
          </div>
        </div>

        <p
          className="mt-8 animate-fade-up font-display text-sm font-medium uppercase tracking-[0.3em] text-brand"
          style={delay(150)}
        >
          Muy pronto
        </p>
        <h1 className="mt-4 max-w-2xl animate-fade-up text-[32px] font-medium leading-[1.15] sm:text-5xl" style={delay(250)}>
          Algo nuevo está llegando a{' '}
          <span className="animate-shine whitespace-nowrap bg-linear-to-r from-brand via-white to-brand bg-[length:200%_100%] bg-clip-text text-transparent">
            {site.name}
          </span>
        </h1>
        <div className="mt-6 max-w-2xl animate-fade-up space-y-3 text-[17px] leading-relaxed text-white/75" style={delay(380)}>
          <p>
            Estamos preparando nuestro nuevo sitio web para brindarte una mejor atención y más comodidad.
          </p>
          <p>
            Acá vas a encontrar productos de estética automotriz, multimedias y accesorios. En nuestro taller realizamos
            instalación de multimedia, polarizados y barras LED, y contamos con restauración de faros, pulido,
            protección cerámica y mucho más.
          </p>
          <p className="text-white">Mientras tanto, escribinos por WhatsApp o visitanos en Encarnación.</p>
        </div>

        <div className="mt-8 flex animate-fade-up flex-col items-center gap-5" style={delay(500)}>
          <a
            href={whatsappLink(contact, '¡Hola Mundo Car! Quiero hacer una consulta.')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md bg-cta px-6 py-3 font-display font-semibold uppercase tracking-wide text-black transition hover:bg-cta-light"
          >
            <WhatsappIcon className="size-5" /> Escribinos por WhatsApp
          </a>
          {social.length > 0 && (
            <ul className="flex items-center gap-5">
              {social.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${site.name} en ${label}`}
                    className="flex size-12 items-center justify-center rounded-full border border-line text-white/70 transition-colors hover:border-brand hover:text-brand"
                  >
                    <Icon className="size-[22px]" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <address className="mt-8 flex animate-fade-up flex-col items-center gap-2 text-[15px] not-italic text-muted sm:flex-row sm:gap-6" style={delay(620)}>
          <span>
            <PinIcon className="-mt-0.5 mr-2 inline size-4 text-brand" />
            {site.address}
          </span>
          <a href={`tel:${contact.phoneE164}`} className="flex items-center gap-2 transition-colors hover:text-white">
            <PhoneIcon className="size-4 text-brand" /> {contact.phoneDisplay}
          </a>
        </address>
      </div>

      <footer className="relative flex flex-col items-center gap-3 pb-6 text-xs text-white/40">
        <p>
          © <CurrentYear /> {site.name} {site.tagline}
        </p>
        {/* Ecosystem credit: followable link (rel="noopener" only) */}
        <a
          href={PULZLAB_ORG.url}
          target="_blank"
          rel="noopener"
          className="inline-flex items-center gap-2 transition-colors hover:text-white/80 [&>img]:opacity-50 [&>img]:transition-opacity hover:[&>img]:opacity-90"
        >
          <span>Desarrollado por</span>
          <Image src="/pulzlab-logo-white.svg" alt={PULZLAB_ORG.name} width={71} height={18} className="h-[18px] w-auto" />
        </a>
      </footer>
    </main>
  );
}
