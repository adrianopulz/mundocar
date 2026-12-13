// One record per page: drives both the <head> metadata and the visible
// PageHeader. getPage() in lib/cms.ts lays the TuPanel node (title,
// short_description) over these values, field by field. See docs/tupanel.md.
import type { Metadata } from 'next';
import { buildMetadata, DEFAULT_DESCRIPTION, DEFAULT_TITLE } from '@/lib/seo';

export type PageMeta = {
  path: string;
  /** TuPanel page key (node slug). */
  slug: string;
  /** Breadcrumb / <title> label */
  label: string;
  title: string;
  /** Short (≤ ~160 chars): shown under the H1. TuPanel `short_description`. */
  description: string;
  image?: string;
  /** <title>, brand included, 50–60 chars. */
  seoTitle: string;
  /** Meta description, 140–160 chars. Falls back to `description`. */
  seoDescription?: string;
};

export const pages = {
  home: {
    path: '/',
    slug: 'home',
    label: 'Inicio',
    title: 'Inicio',
    description: DEFAULT_DESCRIPTION,
    seoTitle: DEFAULT_TITLE,
    // Set explicitly: the home has no header text, so the node's short
    // description must not become its meta description.
    seoDescription: DEFAULT_DESCRIPTION,
  },
  servicios: {
    path: '/servicios',
    slug: 'servicios',
    label: 'Servicios',
    title: 'Nuestros servicios',
    description:
      'Multimedia, iluminación LED, accesorios y estética automotriz, instalados por nuestro equipo en el taller de Encarnación.',
    image: '/images/trabajos/estribera.jpg',
    seoTitle: 'Servicios de multimedia, LED y estética | Mundo Car',
    seoDescription:
      'Instalación profesional de multimedia, faros y barras LED, restauración de faros, estriberas y accesorios en nuestro taller de Encarnación, Paraguay.',
  },
  productos: {
    path: '/productos',
    slug: 'productos',
    label: 'Productos',
    title: 'Productos',
    description: 'Agregá productos al carrito y envianos tu pedido por WhatsApp. Te respondemos con disponibilidad y precio final.',
    image: '/images/productos/carrinho.jpg',
    seoTitle: 'Productos y accesorios para tu auto | Mundo Car',
    seoDescription:
      'Productos de estética automotriz, pulido y accesorios de Vonixx, Kojima y más. Armá tu pedido y envialo por WhatsApp a Mundo Car, Encarnación.',
  },
  contacto: {
    path: '/contacto',
    slug: 'contacto',
    label: 'Contacto',
    title: 'Hablemos de tu auto',
    description: 'Visitanos en Encarnación o escribinos por WhatsApp y coordinamos la instalación o el producto que necesitás.',
    image: '/images/trabajos/barraled.jpg',
    seoTitle: 'Contacto y ubicación en Encarnación | Mundo Car',
    seoDescription:
      'Visitá Mundo Car en Cerro Corá c/ Honorio González, Encarnación, o escribinos por WhatsApp para coordinar la instalación o el producto que necesitás.',
  },
} satisfies Record<string, PageMeta>;

export type PageKey = keyof typeof pages;

export function pageMetadata(page: PageMeta): Metadata {
  return buildMetadata({
    path: page.path,
    title: page.seoTitle,
    description: page.seoDescription ?? page.description,
    image: page.image,
  });
}

/**
 * Catalog listing variants (/productos?cat=…&page=…). Category pages are
 * indexable landing pages, so they get their own title and description.
 * Keep the title 30–65 chars and the description 110–160 (seo:check).
 */
export const catalogSeo = {
  categoryTitle: (name: string) => `${name} – Productos para tu auto | Mundo Car`,
  categoryDescription: (name: string) =>
    `Catálogo de ${name} en Mundo Car, Encarnación: productos de las mejores marcas, con precio. Armá tu pedido y envialo por WhatsApp.`,
  /** "Productos … | Mundo Car" → "Productos … – Página 2 | Mundo Car" */
  pageTitle: (title: string, page: number) => {
    if (page <= 1) return title;
    const cut = title.lastIndexOf(' | ');
    return cut > 0 ? `${title.slice(0, cut)} – Página ${page}${title.slice(cut)}` : `${title} – Página ${page}`;
  },
};
