// Static page content for the preview. Photos under /images/trabajos are the
// shop's own (Facebook). Files named audi-q5-* / g700-* are
// low-res crops from screenshots — replace when originals are available.

import type { Currency } from '@/lib/format';

export type Service = {
  /** Anchor on /servicios (#multimedia); Home cards link to it. */
  slug: string;
  title: string;
  /** Short label for chips / quick nav */
  shortTitle: string;
  description: string;
  /** Without image the row is text only. */
  image?: string;
  imageAlt?: string;
  /** Starting price ("Desde …"); none = no price line. */
  price?: number;
  currency?: Currency;
  /** Optional extra button (TuPanel `link`). */
  link?: { url: string; text: string };
};

/** "Trabajamos con" strip (TuPanel `cards`, variation `work_with`). */
export type Brand = {
  name: string;
  /** Logo (transparent PNG or SVG). Without it, the name as a text wordmark. */
  logo?: string;
  logoAlt?: string;
  /** Optional: brand site or a catalog filter (/productos?q=kojima). */
  href?: string;
};
export type BrandsSection = { title: string; brands: Brand[] };

export const brandsSection: BrandsSection = {
  title: 'Trabajamos con',
  brands: ['Vonixx', 'Vintex', 'Voxer', 'Kojima'].map((name) => ({ name })),
};

/** One list of service rows (TuPanel `services_list`), with optional heading. */
export type ServiceList = { title?: string; text?: string; services: Service[] };

/** Promo / product banner (TuPanel `product_banner`). */
export type Promo = {
  /** Small label next to the discount badge ("Oferta"). */
  eyebrow: string;
  title: string;
  text: string;
  /** Price now. Without it, no price block. */
  price?: number;
  /** Price before the offer; with `price`, the discount badge is derived. */
  oldPrice?: number;
  currency?: Currency;
  validUntil?: string;
  /** Without it, the banner is text only. */
  image?: string;
  imageAlt?: string;
  more?: { href: string; label: string };
  buyMessage: string;
};

export type Work = {
  image: string;
  /** Falls back to "title — tag". */
  alt?: string;
  title: string;
  tag: string;
  /** Grid shape on desktop */
  shape?: 'tall' | 'wide';
};

export type WorksSection = { title: string; text?: string; works: Work[] };

/** "Visitanos en el taller" (Home and Servicios). TuPanel `text`, variation `visit_taller`. */
export type VisitSection = { title: string; text: string };

export const visitUs: VisitSection = {
  title: 'Visitanos en el taller',
  text: 'Traé tu auto, te asesoramos y coordinamos la instalación el mismo día cuando hay disponibilidad.',
};

const LOREM_SERVICE =
  'Nos especializamos en brindar soluciones completas para tu vehículo, combinando calidad, tecnología y atención personalizada. Ofrecemos servicios de estética automotriz, pulido y detallado, instalación de accesorios, cámaras, multimedia, iluminación y mucho más.';

export const hero = {
  eyebrow: 'Encarnación · Paraguay',
  titleLead: 'Multimedia, LED y estética para tu auto, con',
  titleBrand: 'Mundo Car',
  subtitle: 'Productos de las mejores marcas e instalación profesional en nuestro taller.',
  cta: { label: 'Ver productos', href: '/productos' },
  whatsappMessage: '¡Hola Mundo Car! Quiero consultar por un servicio para mi auto.',
  images: [
    { src: '/images/trabajos/barraled.jpg', alt: 'Camioneta con barra LED instalada en el taller de Mundo Car' },
  ],
  highlights: ['Instalación en nuestro taller', 'Productos originales', 'Atención por WhatsApp'],
};

export const services: Service[] = [
  {
    slug: 'multimedia',
    shortTitle: 'Multimedia',
    title: 'Instalación de multimedia',
    description: LOREM_SERVICE,
    image: '/images/trabajos/multimidea.jpg',
  },
  {
    slug: 'faros-led',
    shortTitle: 'Faros LED',
    title: 'Instalación de faros LED de alta potencia',
    description: LOREM_SERVICE,
    image: '/images/trabajos/g700-faros.jpg',
  },
  {
    slug: 'barra-led',
    shortTitle: 'Barra LED',
    title: 'Instalación de Barra LED',
    description: LOREM_SERVICE,
    image: '/images/trabajos/barraled.jpg',
  },
  {
    slug: 'restauracion-faros',
    shortTitle: 'Restauración de faros',
    title: 'Restauración de faros',
    description:
      'Faros amarillentos u opacos vuelven a quedar transparentes: lijado, pulido y sellado con protección UV. Mejor iluminación y un auto que se ve más nuevo.',
    image: '/images/trabajos/faros.jpg',
  },
  {
    slug: 'estriberas',
    shortTitle: 'Estriberas',
    title: 'Instalación de estriberas',
    description: LOREM_SERVICE,
    image: '/images/trabajos/estribera.jpg',
  },
];

/** Card in a services grid: links anywhere, not only to /servicios. */
export type ServiceCard = { title: string; href: string; image: string };

export type ServicesSection = { title: string; text?: string; cards: ServiceCard[] };

/** Home "featured services" section; the three cards follow the design. */
export const featuredServices: ServicesSection = {
  title: 'Servicios más buscados',
  cards: services
    .flatMap((s) => (s.image ? [{ title: s.title, href: `/servicios#${s.slug}`, image: s.image }] : []))
    .slice(0, 3),
};

/**
 * Bento shapes by position: tall | wide + 2 small | tall (4×2 grid). TuPanel
 * has no shape field, so CMS cards take the shape of their position.
 */
export const BENTO_SHAPES: Work['shape'][] = ['tall', 'wide', 'tall', undefined, undefined];

export const works: Work[] = [
  // Order fills a 4×2 bento: tall | wide + 2 small | tall
  { image: '/images/trabajos/estribera.jpg', title: 'Estriberas', tag: 'Accesorios', shape: 'tall' },
  { image: '/images/trabajos/barraled.jpg', title: 'Chevrolet Silverado', tag: 'Barra LED', shape: 'wide' },
  { image: '/images/trabajos/multimidea.jpg', title: 'Audi Q5 · Pantalla 12"', tag: 'Multimedia CarPlay', shape: 'tall' },
  { image: '/images/trabajos/faros.jpg', title: 'Antes y después', tag: 'Restauración de faros' },
  { image: '/images/trabajos/audi-q5-taller.jpg', title: 'Audi Q5', tag: 'Ingreso al taller' },
];

export const recentWorks: WorksSection = {
  title: 'Trabajos recientes',
  text: 'Autos que pasaron por nuestro taller esta semana.',
  works,
};

export const promo: Promo = {
  eyebrow: 'Oferta',
  title: 'Kit lavadero Vonixx',
  text: 'Kit de lavado de autos con protección: todo lo que necesitás para un acabado profesional en casa.',
  price: 750000,
  oldPrice: 937500,
  validUntil: 'Válido hasta agotar stock',
  image: '/images/productos/carrinho.jpg',
  imageAlt: 'Carrito de detailing con productos Vonixx',
  more: { href: '/productos', label: 'Ver productos' },
  buyMessage: promoMessage('Kit lavadero Vonixx', 750000, 937500),
};

/** Discount in whole percent, or undefined when there is none. */
export function promoDiscount(price?: number, oldPrice?: number) {
  if (!price || !oldPrice || oldPrice <= price) return undefined;
  const pct = Math.round((1 - price / oldPrice) * 100);
  return pct > 0 ? pct : undefined;
}

/** WhatsApp message for the "Comprar ahora" button. */
export function promoMessage(title: string, price?: number, oldPrice?: number) {
  const pct = promoDiscount(price, oldPrice);
  return `¡Hola! Quiero comprar el ${title}${pct ? ` con ${pct}% de descuento` : ''}.`;
}
