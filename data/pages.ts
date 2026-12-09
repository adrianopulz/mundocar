// One record per inner page: drives both the <head> metadata and the visible
// PageHeader. Mirrors what a TuPanel "page" will provide (title, description, image).

export type PageMeta = {
  path: string;
  /** Breadcrumb / <title> label */
  label: string;
  title: string;
  /** Short (≤ ~160 chars): shown under the H1 and used as meta description */
  description: string;
  image?: string;
};

export const pages = {
  servicios: {
    path: '/servicios',
    label: 'Servicios',
    title: 'Nuestros servicios',
    description:
      'Multimedia, iluminación LED, accesorios y estética automotriz, instalados por nuestro equipo en el taller de Encarnación.',
    image: '/images/trabajos/estribera.jpg',
  },
  productos: {
    path: '/productos',
    label: 'Productos',
    title: 'Productos',
    description: 'Agregá productos al carrito y envianos tu pedido por WhatsApp. Te respondemos con disponibilidad y precio final.',
    image: '/images/productos/carrinho.jpg',
  },
  contacto: {
    path: '/contacto',
    label: 'Contacto',
    title: 'Hablemos de tu auto',
    description: 'Visitanos en Encarnación o escribinos por WhatsApp y coordinamos la instalación o el producto que necesitás.',
    image: '/images/trabajos/barraled.jpg',
  },
} satisfies Record<string, PageMeta>;

export function pageMetadata(page: PageMeta) {
  return {
    title: page.label,
    description: page.description,
    alternates: { canonical: page.path },
    openGraph: page.image ? { images: [page.image] } : undefined,
  };
}
