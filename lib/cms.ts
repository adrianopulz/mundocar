// TuPanel access layer (main endpoint GET <TUPANEL_API_URL>/site: client data + every page with its
// paragraphs). Pages read data through the getters below and always get the
// local contract types back (data/*), so section components don't know where
// the data came from. See docs/tupanel.md.
//
// Source of truth for integrated sections:
// - TuPanel not configured (no TUPANEL_API_URL): static content from data/*,
//   as a demo.
// - TuPanel configured: TuPanel only. A missing paragraph hides its section
//   (getter returns null / []); the static content is never mixed in.
// - TuPanel configured but failing: getCmsSite throws. A build fails instead
//   of shipping demo content; a live site keeps serving the last good cache.
import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { getSiteData } from '@adrianopulz/next-cms-core/server';
import type { HeroProps } from '@/components/sections/Hero';
import {
  BENTO_SHAPES,
  brandsSection as staticBrands,
  featuredServices as staticFeaturedServices,
  hero as staticHero,
  promo as staticPromo,
  promoMessage,
  recentWorks as staticRecentWorks,
  services as staticServices,
  visitUs as staticVisitUs,
} from '@/data/content';
import type { Brand, BrandsSection, Promo, Service, ServiceCard, ServiceList, ServicesSection, VisitSection, Work, WorksSection } from '@/data/content';
import { getFeaturedProducts, type ProductCardData } from '@/lib/catalog';
import { htmlToText, slugify } from '@/lib/format';
import { contact as staticContact, site, type SiteContact } from '@/data/site';
import { pages as staticPages, type PageKey, type PageMeta } from '@/data/pages';
import { parseBusinessHours } from '@/lib/hours';
import { hasTupanel, tupanelApi } from '@/lib/tupanel';

// ---------------------------------------------------------------------------
// Raw API types (GET /api/site)
// ---------------------------------------------------------------------------

export type CmsLink = { url: string; text?: string };
/** Today a plain URL; `{ url, alt }` is accepted for when TuPanel sends the alt. */
export type CmsImage = string | { url: string; alt?: string };

export type CmsComponent =
  | {
      type: 'hero';
      data: { title?: string; subtitle?: string; link?: CmsLink; images?: CmsImage[] };
    }
  | {
      type: 'cards';
      data: {
        title?: string;
        text?: string | null;
        /** Which section the cards are: 'featured_services', … */
        variation?: string;
        cards?: {
          title?: string;
          subtitle?: string | null;
          text?: string | null;
          link?: CmsLink | null;
          image?: CmsImage | null;
        }[];
      };
    }
  | { type: 'featured_products'; data: { title?: string | null; products?: CmsProductSummary[] } }
  | { type: 'text'; data: { title?: string | null; text?: string | null; variation?: string } }
  | {
      type: 'services_list';
      data: {
        /** Optional section heading and intro above the rows. */
        title?: string | null;
        text?: string | null;
        services?: {
          title?: string | null;
          /** Short chip label and anchor; empty = the title. */
          subtitle?: string | null;
          text?: string | null;
          /** Starting price (number or decimal string). */
          price?: number | string | null;
          is_dolar?: boolean;
          image?: CmsImage | null;
          link?: CmsLink | null;
        }[];
      };
    }
  | {
      type: 'product_banner';
      data: {
        title?: string | null;
        /** Small label ("Oferta"). */
        subtitle?: string | null;
        text?: string | null;
        /** Regular price (number or decimal string). */
        price?: number | string | null;
        /** Offer price; with `price`, the banner shows the discount. */
        new_price?: number | string | null;
        is_dolar?: boolean;
        valid_until?: string | null;
        image?: CmsImage | null;
        link?: CmsLink | null;
        variation?: string;
      };
    }
  | { type: string; data: Record<string, unknown> };

/** Product as TuPanel references it (content reference in a paragraph). */
export type CmsProductSummary = {
  id: string;
  title?: string;
  slug?: string;
  image?: CmsImage | null;
  brand?: { id: string; name?: string } | null;
  /** Decimal string, e.g. "1750000.00". */
  price?: string | null;
  /** true = `price` is in US dollars. */
  is_dolar?: boolean;
};

export type CmsPage = {
  title: string;
  slug: string | null;
  /** Shown under the H1 of inner pages. */
  short_description?: string | null;
  components: CmsComponent[];
};

export type CmsSite = {
  client: {
    name?: string;
    phone?: string;
    facebook?: string;
    instagram?: string;
    whatsapp?: string;
    email?: string;
    /** Street only ("Cerro Corá c/ Honorio González."). */
    address?: string;
    city?: string;
    region?: string;
    /** ISO code ("PY"); not sent yet. */
    country?: string;
    /** "Lunes a viernes: 08:00 a 12:00 y 14:00 a 18:00\r\nSábados: 08:00 a 16:00" */
    business_hours?: string | null;
    latitude?: number | string | null;
    longitude?: number | string | null;
  };
  /** Keyed by page slug ("home", …). */
  pages: Record<string, CmsPage>;
};

/** Tag sent by TuPanel to /api/invalidate-cache when content changes. */
export const SITE_DATA_TAG = 'site-data';

/**
 * Whole site payload, cached. Null only when TuPanel is not configured (the
 * getters then return the static demo content). A failed request throws.
 *
 * Caching is done only here ('use cache' + tag). The lib's own fetch cache is
 * turned off (`revalidate: 0`): it lands in .next/cache/fetch-cache, survives
 * between builds for 1h and made builds ship stale CMS content.
 */
export async function getCmsSite(): Promise<CmsSite | null> {
  'use cache';
  cacheTag(SITE_DATA_TAG);
  cacheLife('hours');
  if (!hasTupanel()) return null;
  const data = (await getSiteData({ endpoint: tupanelApi('/site'), revalidate: 0 })) as CmsSite | null;
  if (!data?.pages) throw new Error('[cms] TuPanel /site returned no pages');
  return data;
}

/**
 * First paragraph of a type in a page. A page can hold several paragraphs of
 * the same type (e.g. many `cards`); `variation` tells them apart.
 */
function findComponent<T extends CmsComponent['type']>(page: CmsPage | undefined, type: T, variation?: string) {
  return page?.components.find(
    (c) => c.type === type && (variation === undefined || (c.data as { variation?: string }).variation === variation),
  ) as Extract<CmsComponent, { type: T }> | undefined;
}

/** Every paragraph of a type (and variation) in a page, in page order. */
function findComponents<T extends CmsComponent['type']>(page: CmsPage | undefined, type: T, variation?: string) {
  return (page?.components ?? []).filter(
    (c) => c.type === type && (variation === undefined || (c.data as { variation?: string }).variation === variation),
  ) as Extract<CmsComponent, { type: T }>[];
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


function imageUrl(img: CmsImage) {
  return typeof img === 'string' ? img : img.url;
}

/** Normalizes a CMS image. Without an alt from TuPanel, a generic one is used. */
function toImage(img: CmsImage) {
  const { url, alt } = typeof img === 'string' ? { url: img, alt: undefined } : img;
  return { src: url, alt: alt || `Trabajo realizado en el taller de ${site.name}, Encarnación` };
}

/**
 * Home hero (`hero` paragraph). Content (title, subtitle, link, images) comes
 * only from TuPanel; design labels (eyebrow, highlights, WhatsApp message)
 * stay static. Without the paragraph or a title: null, and the page renders a
 * visually hidden H1 instead.
 */
export async function getHomeHero(): Promise<HeroProps | null> {
  const cms = await getCmsSite();
  if (!cms) return staticHero;
  const data = findComponent(cms.pages.home, 'hero')?.data;
  const title = data?.title?.trim();
  if (!data || !title) return null;
  return {
    ...staticHero,
    ...splitBrand(title),
    subtitle: data.subtitle?.trim() || '',
    cta: data.link?.url ? { href: data.link.url, label: data.link.text || staticHero.cta.label } : null,
    images: (data.images ?? []).map(toImage),
  };
}

/**
 * Home "Trabajamos con": `cards` paragraph, variation `work_with`. Card
 * `title` is the brand name (required), `image {url, alt}` an optional logo,
 * `link` an optional destination. No valid card: null (section hidden).
 */
export async function getHomeBrands(): Promise<BrandsSection | null> {
  const cms = await getCmsSite();
  if (!cms) return staticBrands;
  const data = findComponent(cms.pages.home, 'cards', 'work_with')?.data;
  const seen = new Set<string>();
  const brands = (data?.cards ?? []).flatMap((card): Brand[] => {
    const name = card.title?.trim();
    if (!name || seen.has(name.toLowerCase())) return [];
    seen.add(name.toLowerCase());
    const logo = card.image ? (typeof card.image === 'string' ? { url: card.image, alt: undefined } : card.image) : undefined;
    return [{ name, logo: logo?.url || undefined, logoAlt: logo?.alt || undefined, href: card.link?.url || undefined }];
  });
  if (!brands.length) return null;
  return { title: data?.title?.trim() || staticBrands.title, brands };
}

/**
 * Home "Servicios más buscados": `cards` paragraph, variation
 * `featured_services`. Cards without title, link or image are skipped; with no
 * valid card left, null (section hidden).
 */
export async function getHomeFeaturedServices(): Promise<ServicesSection | null> {
  const cms = await getCmsSite();
  if (!cms) return staticFeaturedServices;
  const data = findComponent(cms.pages.home, 'cards', 'featured_services')?.data;
  const cards: ServiceCard[] = (data?.cards ?? []).flatMap((card) =>
    card.title && card.link?.url && card.image
      ? [{ title: card.title, href: card.link.url, image: imageUrl(card.image) }]
      : [],
  );
  if (!cards.length) return null;
  return {
    title: data?.title?.trim() || staticFeaturedServices.title,
    text: htmlToText(data?.text),
    cards,
  };
}

/**
 * Home "Trabajos recientes": `cards` paragraph, variation `bento`. Card
 * `title` is the big name, `subtitle` the small label above it. Shapes come
 * from the position (BENTO_SHAPES): reorder in TuPanel to change them. No
 * valid card: null (section hidden).
 */
export async function getHomeRecentWorks(): Promise<WorksSection | null> {
  const cms = await getCmsSite();
  if (!cms) return staticRecentWorks;
  const data = findComponent(cms.pages.home, 'cards', 'bento')?.data;
  const works: Work[] = (data?.cards ?? [])
    .filter((card) => card.title && card.image)
    .map((card, i) => {
      const image = typeof card.image === 'string' ? { url: card.image } : card.image!;
      return {
        image: image.url,
        alt: image.alt || undefined,
        title: card.title!,
        tag: card.subtitle || '',
        shape: BENTO_SHAPES[i % BENTO_SHAPES.length],
      };
    });
  if (!works.length) return null;
  return {
    title: data?.title?.trim() || staticRecentWorks.title,
    text: htmlToText(data?.text),
    works,
  };
}

/**
 * "Visitanos en el taller": `text` paragraph with variation `visit_taller`, in
 * every page that shows the section (Home, Servicios). Without it: null
 * (section hidden). Without a title, the default heading.
 */
export async function getVisitUs(key: PageKey): Promise<VisitSection | null> {
  const cms = await getCmsSite();
  if (!cms) return staticVisitUs;
  const data = findComponent(cms.pages[staticPages[key].slug], 'text', 'visit_taller')?.data;
  if (!data) return null;
  return {
    title: data.title?.trim() || staticVisitUs.title,
    text: htmlToText(data.text) || '',
  };
}

/**
 * /servicios lists: `services_list` paragraphs, in page order (usually one).
 * Each item is a row; `subtitle` is the short chip label and the anchor
 * (`/servicios#<slug>`, Home cards link there), without it the title. Anchors
 * are unique across every list. Items without title are skipped; a list with
 * no valid item is dropped. None = no chips, no rows.
 */
export async function getServiceLists(): Promise<ServiceList[]> {
  const cms = await getCmsSite();
  if (!cms) return [{ services: staticServices }];
  const used = new Map<string, number>();
  return findComponents(cms.pages[staticPages.servicios.slug], 'services_list').flatMap(({ data }): ServiceList[] => {
    const services = (data.services ?? []).flatMap((item): Service[] => {
      const title = item.title?.trim();
      if (!title) return [];
      const shortTitle = item.subtitle?.trim() || title;
      const base = slugify(shortTitle) || 'servicio';
      const n = (used.get(base) ?? 0) + 1;
      used.set(base, n);
      const image = item.image ? (typeof item.image === 'string' ? { url: item.image, alt: undefined } : item.image) : undefined;
      return [
        {
          slug: n > 1 ? `${base}-${n}` : base,
          title,
          shortTitle,
          description: htmlToText(item.text) ?? '',
          price: amount(item.price),
          currency: item.is_dolar ? 'USD' : 'PYG',
          image: image?.url || undefined,
          imageAlt: image?.alt || undefined,
          link: item.link?.url ? { url: item.link.url, text: item.link.text?.trim() || 'Ver más' } : undefined,
        },
      ];
    });
    if (!services.length) return [];
    return [{ title: data.title?.trim() || undefined, text: htmlToText(data.text) || undefined, services }];
  });
}

/** Positive amount from a number or decimal string ("750000.00"), else undefined. */
function amount(raw: unknown) {
  const n = typeof raw === 'number' ? raw : typeof raw === 'string' ? Number(raw) : NaN;
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

/**
 * Offer banners: `product_banner` paragraphs of a page, in page order (Home,
 * Servicios). `subtitle` is the small label, `price` the regular price and
 * `new_price` the offer price (badge = discount). Without a title the banner
 * is skipped; none = no section.
 */
export async function getProductBanners(key: PageKey): Promise<Promo[]> {
  const cms = await getCmsSite();
  if (!cms) return key === 'home' || key === 'servicios' ? [staticPromo] : [];
  return findComponents(cms.pages[staticPages[key].slug], 'product_banner').flatMap(({ data }): Promo[] => {
    const title = data.title?.trim();
    if (!title) return [];
    const regular = amount(data.price);
    const offer = amount(data.new_price);
    // Only one price given: it is the price shown, with no discount.
    const price = offer ?? regular;
    const oldPrice = offer && regular && regular > offer ? regular : undefined;
    const image = data.image ? (typeof data.image === 'string' ? { url: data.image, alt: undefined } : data.image) : undefined;
    return [
      {
        eyebrow: data.subtitle?.trim() || '',
        title,
        text: htmlToText(data.text) || '',
        price,
        oldPrice,
        currency: data.is_dolar ? 'USD' : 'PYG',
        validUntil: data.valid_until?.trim() || undefined,
        image: image?.url || undefined,
        imageAlt: image?.alt || undefined,
        more: data.link?.url ? { href: data.link.url, label: data.link.text?.trim() || 'Ver más' } : undefined,
        buyMessage: promoMessage(title, price, oldPrice),
      },
    ];
  });
}

export type FeaturedProductsSection = { title: string; products: ProductCardData[] };

/** TuPanel product reference → product card. Without title, slug or image it is skipped. */
function toProductCard(p: CmsProductSummary): ProductCardData | null {
  if (!p.title || !p.slug) {
    console.warn(`[cms] Producto ${p.id} sin título o slug: se omite`);
    return null;
  }
  // No image is fine: the card shows a placeholder.
  const image = typeof p.image === 'string' ? { url: p.image, alt: undefined } : p.image;
  const price = p.price ? Number(p.price) : NaN;
  return {
    slug: p.slug,
    name: p.title,
    brand: p.brand?.name ?? '',
    price: price > 0 ? price : undefined,
    currency: p.is_dolar ? 'USD' : 'PYG',
    images: image?.url ? [image.url] : [],
    imageAlt: image?.alt || undefined,
  };
}

/**
 * Home "Productos destacados": `featured_products` paragraph, a hand-picked
 * list of references to TuPanel products. Without the paragraph or a valid
 * product: null (section hidden). Without TuPanel: the demo catalog's newest.
 */
export async function getHomeFeaturedProducts(): Promise<FeaturedProductsSection | null> {
  const title = 'Productos destacados';
  const cms = await getCmsSite();
  if (!cms) return { title, products: await getFeaturedProducts(4) };
  const data = findComponent(cms.pages.home, 'featured_products')?.data;
  const products = (data?.products ?? []).map(toProductCard).filter((p): p is ProductCardData => p !== null);
  if (!products.length) return null;
  return { title: data?.title?.trim() || title, products };
}

// ---------------------------------------------------------------------------
// Global contact data (`client`)
// ---------------------------------------------------------------------------

const COUNTRY_CODE = '595';

/** "(975) 622211" / "0975 622211" / "595975622211" → "595975622211". */
function fullNumber(raw: string) {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return undefined;
  return digits.startsWith(COUNTRY_CODE) ? digits : COUNTRY_CODE + digits.replace(/^0+/, '');
}

/** Local "(975) 622211" → "+595 (975) 622211"; already international → as is. */
function phoneDisplay(raw: string) {
  const trimmed = raw.trim();
  if (trimmed.startsWith('+')) return trimmed;
  if (trimmed.replace(/\D/g, '').startsWith(COUNTRY_CODE)) return `+${trimmed}`;
  return `+${COUNTRY_CODE} ${trimmed.replace(/^0+/, '')}`;
}

/**
 * Drops tracking/locale query params from a profile URL. Facebook pages
 * without a username live at profile.php?id=…, so `id` is kept.
 */
function cleanProfileUrl(raw: string | undefined) {
  if (!raw) return undefined;
  try {
    const url = new URL(raw.trim());
    const id = url.pathname.endsWith('/profile.php') ? url.searchParams.get('id') : null;
    url.search = id ? `?id=${id}` : '';
    url.hash = '';
    return url.toString();
  } catch {
    return undefined;
  }
}

/** Trimmed text, or undefined when empty. Trailing dots go: the site adds its own punctuation. */
function text(raw: string | null | undefined) {
  const t = raw?.trim().replace(/\.+$/, '').trim();
  return t || undefined;
}

/** Both coordinates, as numbers within range, or undefined. */
function geo(lat: unknown, lng: unknown) {
  const la = Number(lat);
  const lo = Number(lng);
  if (lat == null || lng == null || !Number.isFinite(la) || !Number.isFinite(lo)) return undefined;
  if (Math.abs(la) > 90 || Math.abs(lo) > 180 || (la === 0 && lo === 0)) return undefined;
  return { lat: la, lng: lo };
}

function email(raw: string | undefined) {
  const t = raw?.trim().toLowerCase();
  return t && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t) ? t : undefined;
}

/** Phone, WhatsApp, social links, e-mail and address from TuPanel `client`; each field falls back to the static one. */
export async function getSiteContact(): Promise<SiteContact> {
  const client = (await getCmsSite())?.client;
  if (!client) return staticContact;
  const phone = client.phone ? fullNumber(client.phone) : undefined;
  const whatsapp = client.whatsapp ? fullNumber(client.whatsapp) : undefined;
  const a = staticContact.address;
  return {
    email: email(client.email) ?? staticContact.email,
    address: {
      street: text(client.address) ?? a.street,
      city: text(client.city) ?? a.city,
      region: text(client.region) ?? a.region,
      country: text(client.country)?.toUpperCase() ?? a.country,
      countryName: a.countryName,
    },
    geo: geo(client.latitude, client.longitude) ?? staticContact.geo,
    phoneDisplay: phone && client.phone ? phoneDisplay(client.phone) : staticContact.phoneDisplay,
    phoneE164: phone ? `+${phone}` : staticContact.phoneE164,
    whatsapp: whatsapp ? `https://wa.me/${whatsapp}` : staticContact.whatsapp,
    // Free text, one line per day group; empty = no hours shown.
    hours: parseBusinessHours(client.business_hours),
    social: {
      facebook: cleanProfileUrl(client.facebook) ?? staticContact.social.facebook,
      instagram: cleanProfileUrl(client.instagram) ?? staticContact.social.instagram,
    },
  };
}

// ---------------------------------------------------------------------------
// Pages (title + short description per node)
// ---------------------------------------------------------------------------

/**
 * Page header and SEO data: TuPanel node (`title` → H1, `short_description` →
 * text under it) over data/pages.ts, field by field. <title> and meta
 * description stay in data/pages.ts until the node has SEO fields.
 */
export async function getPage(key: PageKey): Promise<PageMeta> {
  const fallback = staticPages[key];
  const node = (await getCmsSite())?.pages[fallback.slug];
  if (!node) return fallback;
  return {
    ...fallback,
    title: node.title?.trim() || fallback.title,
    description: htmlToText(node.short_description) || fallback.description,
  };
}
