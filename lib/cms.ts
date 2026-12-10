// TuPanel access layer (main endpoint: client data + every page with its
// paragraphs). Pages read data through the getters below and always get the
// local contract types back (data/*), so section components don't know where
// the data came from. See docs/tupanel.md.
import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { getSiteData } from '@adrianopulz/next-cms-core/server';
import type { HeroProps } from '@/components/sections/Hero';
import { hero as staticHero } from '@/data/content';
import { site } from '@/data/site';

// ---------------------------------------------------------------------------
// Raw API types (GET /api/site)
// ---------------------------------------------------------------------------

export type CmsLink = { url: string; text: string };
/** Today a plain URL; `{ url, alt }` is accepted for when TuPanel sends the alt. */
export type CmsImage = string | { url: string; alt?: string };

export type CmsComponent =
  | {
      type: 'hero';
      data: { title?: string; subtitle?: string; link?: CmsLink; images?: CmsImage[] };
    }
  | { type: string; data: Record<string, unknown> };

export type CmsPage = { title: string; slug: string | null; components: CmsComponent[] };

export type CmsSite = {
  client: {
    name?: string;
    phone?: string;
    facebook?: string;
    instagram?: string;
    whatsapp?: string;
  };
  /** Keyed by page slug ("home", …). */
  pages: Record<string, CmsPage>;
};

/** Tag sent by TuPanel to /api/invalidate-cache when content changes. */
export const SITE_DATA_TAG = 'site-data';

/**
 * Whole site payload, cached. Returns null when TuPanel is unreachable or not
 * configured, so every getter falls back to the static content.
 *
 * Caching is done only here ('use cache' + tag). The lib's own fetch cache is
 * turned off (`revalidate: 0`): it lands in .next/cache/fetch-cache, survives
 * between builds for 1h and made builds ship stale CMS content.
 */
export async function getCmsSite(): Promise<CmsSite | null> {
  'use cache';
  cacheTag(SITE_DATA_TAG);
  cacheLife('hours');
  if (!process.env.API_SITE_ENDPOINT) return null;
  try {
    return (await getSiteData({ revalidate: 0 })) as CmsSite;
  } catch (error) {
    console.error('[cms] TuPanel request failed, using static content:', error);
    return null;
  }
}

function findComponent<T extends CmsComponent['type']>(page: CmsPage | undefined, type: T) {
  return page?.components.find((c) => c.type === type) as Extract<CmsComponent, { type: T }> | undefined;
}

// ---------------------------------------------------------------------------
// Mappers → local contract types
// ---------------------------------------------------------------------------

/**
 * The design highlights the brand at the end of the title. If the CMS title
 * ends with the site name, split it off; otherwise render the title as is.
 */
function splitBrand(title: string): Pick<HeroProps, 'titleLead' | 'titleBrand'> {
  const brand = site.name;
  const trimmed = title.trim();
  if (trimmed.toLowerCase().endsWith(brand.toLowerCase())) {
    return { titleLead: trimmed.slice(0, -brand.length).trim(), titleBrand: trimmed.slice(-brand.length) };
  }
  return { titleLead: trimmed, titleBrand: '' };
}

/** Normalizes a CMS image. Without an alt from TuPanel, a generic one is used. */
function toImage(img: CmsImage) {
  const { url, alt } = typeof img === 'string' ? { url: img, alt: undefined } : img;
  return { src: url, alt: alt || `Trabajo realizado en el taller de ${site.name}, Encarnación` };
}

/** Home hero: TuPanel fields override the static ones; the rest stays static. */
export async function getHomeHero(): Promise<HeroProps> {
  const cms = await getCmsSite();
  const data = findComponent(cms?.pages.home, 'hero')?.data;
  if (!data) return staticHero;
  return {
    ...staticHero,
    ...(data.title ? splitBrand(data.title) : {}),
    subtitle: data.subtitle || staticHero.subtitle,
    cta: data.link?.url ? { href: data.link.url, label: data.link.text || staticHero.cta.label } : staticHero.cta,
    images: data.images?.length ? data.images.map(toImage) : staticHero.images,
  };
}
