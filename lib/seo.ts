// SEO helpers: one place for <head> metadata and Schema.org (JSON-LD).
//
// Rules (see docs/seo.md):
// - The root layout never sets `alternates.canonical`: every page passes its own
//   path through `buildMetadata`, otherwise inner pages inherit "/".
// - Next merges metadata shallowly: a page that sets `openGraph` replaces the
//   layout's whole `openGraph` object. `buildMetadata` always returns the full
//   object (siteName, locale, type, url, images) so nothing gets lost.
// - JSON-LD only states what is visible on the page (e.g. no price in `offers`
//   if the page shows "Consultar precio").
import type { Metadata } from 'next';
import { site, type SiteContact, type Weekday } from '@/data/site';

const DAY_NAMES: Record<Weekday, string> = {
  Mo: 'Monday',
  Tu: 'Tuesday',
  We: 'Wednesday',
  Th: 'Thursday',
  Fr: 'Friday',
  Sa: 'Saturday',
  Su: 'Sunday',
};
import type { CatalogProduct } from '@/lib/catalog';

export const SITE_URL = site.url;
export const LOCALE = 'es_PY';

export const DEFAULT_TITLE = 'Mundo Car | Accesorios para tu auto en Encarnación';
export const DEFAULT_DESCRIPTION =
  'Multimedia, iluminación LED, accesorios y estética automotriz en Encarnación, Paraguay. Productos de las mejores marcas e instalación en nuestro taller.';

/** 1200×630, generated from the hero photo + logo (public/og-image.jpg). */
export const DEFAULT_OG_IMAGE = {
  url: '/og-image.jpg',
  width: 1200,
  height: 630,
  alt: 'Mundo Car Equipamientos — accesorios para tu auto en Encarnación',
};

/** Ids that tie the JSON-LD nodes together (and to the PulzLab ecosystem). */
export const BUSINESS_ID = `${SITE_URL}/#business`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const PULZLAB_ORG = {
  '@type': 'Organization',
  '@id': 'https://pulzlab.com.py/#organization',
  name: 'PulzLab',
  url: 'https://pulzlab.com.py',
} as const;

export function absoluteUrl(path: string) {
  if (/^https?:\/\//.test(path)) return path;
  return path === '/' ? SITE_URL : `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

/**
 * Joins text parts and cuts at a word boundary so the meta description stays
 * within ~160 chars (for CMS content that has no dedicated SEO field).
 */
export function metaDescription(parts: (string | undefined)[], max = 160) {
  const text = parts.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,.;:]+$/, '')}…`;
}

type BuildMetadataOptions = {
  /** Route path, e.g. "/servicios". Becomes the canonical. */
  path: string;
  /** Full <title>, brand included (50–60 chars). Not passed through the layout template. */
  title: string;
  /** 140–160 chars, unique per page. */
  description: string;
  /** Social image (site-relative or absolute). Defaults to the site OG image. */
  image?: string;
  imageAlt?: string;
  type?: 'website' | 'article';
  /** Keep out of the index but let crawlers follow the links (search results, sorted lists). */
  noindex?: boolean;
};

export function buildMetadata({
  path,
  title,
  description,
  image,
  imageAlt,
  type = 'website',
  noindex = false,
}: BuildMetadataOptions): Metadata {
  const images = image
    ? [{ url: image, alt: imageAlt ?? title }]
    : [{ ...DEFAULT_OG_IMAGE, alt: imageAlt ?? DEFAULT_OG_IMAGE.alt }];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: site.name,
      locale: LOCALE,
      type,
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: images.map((i) => i.url),
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

// ---------------------------------------------------------------------------
// JSON-LD builders (render with <JsonLd data={...} />)
// ---------------------------------------------------------------------------

/** Site-wide graph: the business (LocalBusiness subtype) + the website. Rendered in the root layout. */
export function siteJsonLd(contact: SiteContact) {
  const sameAs = Object.values(contact.social).filter((u): u is string => Boolean(u));
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AutoPartsStore',
        '@id': BUSINESS_ID,
        name: site.name,
        alternateName: `${site.name} ${site.tagline}`,
        url: SITE_URL,
        logo: absoluteUrl('/logo.png'),
        image: absoluteUrl(DEFAULT_OG_IMAGE.url),
        description: DEFAULT_DESCRIPTION,
        telephone: contact.phoneE164,
        ...(contact.email ? { email: contact.email } : {}),
        address: {
          '@type': 'PostalAddress',
          streetAddress: contact.address.street,
          addressLocality: contact.address.city,
          addressRegion: contact.address.region,
          addressCountry: contact.address.country,
        },
        ...(contact.geo
          ? { geo: { '@type': 'GeoCoordinates', latitude: contact.geo.lat, longitude: contact.geo.lng } }
          : {}),
        areaServed: [
          { '@type': 'City', name: contact.address.city },
          { '@type': 'AdministrativeArea', name: contact.address.region },
        ],
        ...(contact.hours.some((h) => h.days.length && h.ranges.length)
          ? {
              // Only lines whose days and times could be read.
              openingHoursSpecification: contact.hours.flatMap((h) =>
                (h.days.length ? h.ranges : []).map((r) => ({
                  '@type': 'OpeningHoursSpecification',
                  dayOfWeek: h.days.map((d) => `https://schema.org/${DAY_NAMES[d]}`),
                  opens: r.opens,
                  closes: r.closes,
                })),
              ),
            }
          : {}),
        ...(sameAs.length ? { sameAs } : {}),
      },
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        url: SITE_URL,
        name: site.name,
        inLanguage: 'es-PY',
        publisher: { '@id': BUSINESS_ID },
        creator: PULZLAB_ORG,
      },
    ],
  };
}

export type BreadcrumbItem = { label: string; href?: string };

/** BreadcrumbList for the visible breadcrumb. The last item (current page) has no `item` URL. */
export function breadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.label,
      ...(c.href && i < items.length - 1 ? { item: absoluteUrl(c.href) } : {}),
    })),
  };
}

/** Product page. `offers` only when the page shows a price. */
export function productJsonLd(product: CatalogProduct) {
  const url = absoluteUrl(`/productos/${product.slug}`);
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    name: product.name,
    ...(product.summary ? { description: product.summary } : {}),
    ...(product.images.length ? { image: product.images.map(absoluteUrl) } : {}),
    ...(product.brand ? { brand: { '@type': 'Brand', name: product.brand } } : {}),
    category: product.category,
    url,
    ...(product.price
      ? {
          offers: {
            '@type': 'Offer',
            url,
            price: product.price,
            priceCurrency: product.currency === 'USD' ? 'USD' : 'PYG',
            availability: product.outOfStock ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
            seller: { '@id': BUSINESS_ID },
          },
        }
      : {}),
  };
}

/**
 * Product <title> within ~30–65 chars: "Name | Mundo Car", adding the brand and
 * then the city when the name is short ("Tryon 240ml – Vonixx | Mundo Car").
 */
export function productTitle(name: string, brand?: string) {
  const suffix = ` | ${site.name}`;
  const candidates = [
    `${name}${suffix}`,
    brand && !name.toLowerCase().includes(brand.toLowerCase()) ? `${name} – ${brand}${suffix}` : undefined,
    `${name}${brand && !name.toLowerCase().includes(brand.toLowerCase()) ? ` – ${brand}` : ''} en Encarnación${suffix}`,
  ].filter((t): t is string => Boolean(t));
  const fit = candidates.find((t) => t.length >= 30 && t.length <= 65);
  if (fit) return fit;
  if (candidates[0].length > 65) return `${name.slice(0, 65 - suffix.length - 1).trimEnd()}…${suffix}`;
  return candidates[candidates.length - 1];
}

/**
 * Product meta description within 110–160 chars. TuPanel products may have no
 * text at all, so a short or missing description is completed with a line
 * built from name, brand and category.
 */
export function productDescription(product: Pick<CatalogProduct, 'name' | 'brand' | 'category' | 'summary' | 'description'>) {
  const text = metaDescription([product.summary, ...product.description]);
  if (text.length >= 110) return text;
  const brand = product.brand && !product.name.toLowerCase().includes(product.brand.toLowerCase()) ? ` de ${product.brand}` : '';
  const filler = `${product.name}${brand} en ${site.name}, Encarnación. Armá tu pedido con este y otros productos de ${product.category.toLowerCase()} y envialo por WhatsApp.`;
  return metaDescription([text, filler]);
}
