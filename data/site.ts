// Static site data for stage 1. Later this comes from TuPanel (client / settings).

export const site = {
  name: 'Mundo Car',
  tagline: 'Equipamientos',
  url: 'https://mundocar.com.py',
  phoneDisplay: '+595 (975) 622211',
  phoneE164: '+595975622211',
  whatsapp: 'https://wa.me/595975622211',
  address: 'Cerro Corá c/ Honorio González. Encarnación - Py',
  /** Street only, for Schema.org PostalAddress (city/region/country live in lib/seo.ts). */
  streetAddress: 'Cerro Corá c/ Honorio González',
  mapsQuery: 'Cerro Corá y Honorio González, Encarnación, Paraguay',
  social: {
    facebook: 'https://www.facebook.com/profile.php?id=61584039980807',
    // TODO: Instagram profile URL (hidden while null)
    instagram: null as string | null,
  },
  // TODO: real opening hours (section is hidden while null)
  hours: null as string | null,
  brands: ['Vonixx', 'Vintex', 'Voxer', 'Kojima'],
};

export const menuItems = [
  { label: 'Inicio', href: '/' },
  { label: 'Servicios', href: '/servicios' },
  { label: 'Productos', href: '/productos' },
  { label: 'Contacto', href: '/contacto' },
] as const;

export function whatsappLink(message?: string) {
  return message ? `${site.whatsapp}?text=${encodeURIComponent(message)}` : site.whatsapp;
}
