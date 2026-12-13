// SIMULATED catalog — used only when API_SITE_ENDPOINT is not set (local work
// without TuPanel). Prices are placeholders. Packshots come from the supplier with white
// backgrounds on purpose: the product card is designed to handle them.

import type { Currency } from '@/lib/format';

export type CatalogProduct = {
  slug: string;
  name: string;
  brand: string;
  category: string;
  /** TuPanel category tid (list filter accepts it). */
  categoryId?: string;
  /** Category slug for links (`/productos?cat=<slug>`); set by getProduct. */
  categorySlug?: string;
  /** Omit to show "Consultar precio". */
  price?: number;
  /** Default 'PYG'. TuPanel `is_dolar` → 'USD'. */
  currency?: Currency;
  /** TuPanel `out_of_stock`: shown, but not addable to the cart. */
  outOfStock?: boolean;
  summary: string;
  /** Long description, one string per paragraph. Empty in list results (only the detail has it). */
  description: string[];
  features?: string[];
  specs?: { label: string; value: string }[];
  /** Can be empty: cards and gallery show a placeholder. */
  images: string[];
  /** Alt of the main image; falls back to the product name. */
  imageAlt?: string;
  /** ISO date of the last change (TuPanel `changed`), for the sitemap. */
  updatedAt?: string;
  featured?: boolean;
};

export type CatalogCategory = { id: string; name: string; slug: string; count: number };

/** TuPanel `sort` values; 'name' is the default. Products without price go last. */
export const CATALOG_SORTS = ['name', 'newest', 'price_asc', 'price_desc'] as const;
export type CatalogSort = (typeof CATALOG_SORTS)[number];

export const catalogMock: CatalogProduct[] = [
  {
    slug: 'blend-black-edition-240ml',
    name: 'Blend Cleaner Wax Black Edition 240ml',
    brand: 'Vonixx',
    category: 'Estética',
    price: 95000,
    featured: true,
    summary: 'Cera limpiadora 3 en 1: limpia, abrillanta y protege en un solo paso.',
    description: [
      'Blend Black Edition combina limpieza, brillo y protección en un solo producto. Remueve suciedad leve y marcas superficiales mientras deja una capa de cera de carnauba con efecto espejo.',
      'Ideal para mantenimiento entre pulidos o para quien busca un resultado profesional sin pasos complicados. Se aplica a mano o con pulidora.',
    ],
    features: ['Limpia, abrillanta y protege', 'Aplicación manual o con pulidora', 'Realza colores oscuros'],
    specs: [
      { label: 'Contenido', value: '240 ml' },
      { label: 'Tipo', value: 'Cera limpiadora' },
      { label: 'Uso', value: 'Pintura' },
    ],
    images: ['/images/productos/blend-black-240ml.jpg', '/images/productos/blend-black-uso.jpg'],
  },
  {
    slug: 'kit-pinceles-detallado',
    name: 'Kit Pinceles para Detallado (3 un.)',
    brand: 'Vonixx',
    category: 'Accesorios',
    price: 120000,
    featured: true,
    summary: 'Tres pinceles de cerdas medias para limpiar rejillas, emblemas, llantas y rincones.',
    description: [
      'Kit de tres pinceles con cerdas sintéticas de dureza media, pensado para llegar donde la microfibra no llega: rejillas de aire, emblemas, costuras de tapizado y llantas.',
      'Mango ergonómico resistente a químicos y anillo protector para no rayar superficies.',
    ],
    features: ['Cerdas sintéticas de dureza media', 'Mango resistente a químicos', 'Interior y exterior'],
    images: ['/images/productos/kit-pinceles.jpg'],
  },
  {
    slug: 'toalla-microfibra-premium',
    name: 'Toalla Microfibra Premium',
    brand: 'Vonixx',
    category: 'Accesorios',
    price: 45000,
    featured: true,
    summary: 'Microfibra de alta densidad para secado y acabado sin rayas.',
    description: [
      'Toalla de microfibra de alta absorción con textura tipo diamante, ideal para secado y retiro de productos sin dejar pelusas ni marcas.',
    ],
    features: ['Alta absorción', 'No raya ni deja pelusas', 'Lavable'],
    images: ['/images/productos/toalla-microfibra.jpg'],
  },
  {
    slug: 'pulidora-roto-orbital-pro',
    name: 'Pulidora Roto Orbital Pro',
    brand: 'Vonixx',
    category: 'Pulido',
    featured: true,
    summary: 'Pulidora roto orbital profesional para corrección y acabado de pintura.',
    description: [
      'Pulidora roto orbital de uso profesional, con control de velocidad y movimiento orbital que reduce el riesgo de hologramas. Apta para corrección, refinado y aplicación de ceras y selladores.',
      'Consultanos por kits con boinas y compuestos.',
    ],
    features: ['Control de velocidad variable', 'Movimiento roto orbital', 'Ideal para principiantes y profesionales'],
    images: ['/images/productos/pulidora-roto-orbital.jpg'],
  },
  {
    slug: 'soporte-ventilado-5',
    name: 'Soporte Ventilado 5" para Pulidora',
    brand: 'Voxer',
    category: 'Pulido',
    price: 150000,
    summary: 'Plato de respaldo ventilado de 5" con rosca 5/16" – 24 UNF.',
    description: ['Soporte ventilado que disipa el calor durante el pulido y prolonga la vida útil de las boinas.'],
    specs: [
      { label: 'Diámetro', value: '5" (125 mm)' },
      { label: 'Rosca', value: '5/16" – 24 UNF' },
      { label: 'Velocidad máx.', value: '12.000 RPM' },
    ],
    images: ['/images/productos/soporte-ventilado.jpg'],
  },
  {
    slug: 'boina-lana-corte-pesado-5',
    name: 'Boina de Lana Corte Pesado 5"',
    brand: 'Voxer',
    category: 'Pulido',
    price: 85000,
    summary: 'Boina de lana para corrección de defectos profundos.',
    description: ['Boina de lana de corte pesado para remover rayas, oxidación y defectos de pintura.'],
    images: ['/images/productos/boina-lana.jpg'],
  },
  {
    slug: 'boina-colmena-corte-medio-5',
    name: 'Boina Colmena Corte Medio 5"',
    brand: 'Voxer',
    category: 'Pulido',
    price: 70000,
    summary: 'Boina de espuma tipo colmena para corte medio y refinado.',
    description: ['Espuma con diseño de colmena que mejora la distribución del producto y reduce la temperatura.'],
    images: ['/images/productos/boina-colmena.jpg'],
  },
  {
    slug: 'multimedia-carplay-12',
    name: 'Multimedia 12" CarPlay / Android Auto',
    brand: 'Kojima',
    category: 'Multimedia',
    featured: false,
    summary: 'Pantalla de 12" con CarPlay y Android Auto inalámbrico, instalada a medida.',
    description: [
      'Reemplazá la pantalla original por una multimedia de 12" con CarPlay y Android Auto inalámbrico, GPS, Spotify y WhatsApp en la pantalla del auto.',
      'El precio depende del modelo de tu vehículo: consultanos con marca, modelo y año.',
    ],
    features: ['CarPlay y Android Auto inalámbrico', 'Instalación incluida', 'Integración con controles originales'],
    images: ['/images/trabajos/audi-q5-carplay.jpg', '/images/trabajos/audi-q5-mapa.jpg'],
  },
];
