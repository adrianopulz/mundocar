// Static site data. Contact data (phone, WhatsApp, social) comes from TuPanel
// (`client`) via getSiteContact() in lib/cms.ts; `contact` below is its
// fallback. Name, address, hours and brands are not in TuPanel yet.

export const site = {
  name: 'Mundo Car',
  tagline: 'Equipamientos',
  url: 'https://mundocar.com.py',
  address: 'Cerro Corá c/ Honorio González. Encarnación - Py',
  /** Street only, for Schema.org PostalAddress (city/region/country live in lib/seo.ts). */
  streetAddress: 'Cerro Corá c/ Honorio González',
  mapsQuery: 'Cerro Corá y Honorio González, Encarnación, Paraguay',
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

/** Contact channels: from TuPanel `client`, with `contact` as fallback. */
export type SiteContact = {
  phoneDisplay: string;
  phoneE164: string;
  /** wa.me URL */
  whatsapp: string;
  social: { facebook: string | null; instagram: string | null };
};

export const contact: SiteContact = {
  phoneDisplay: '+595 (975) 622211',
  phoneE164: '+595975622211',
  whatsapp: 'https://wa.me/595975622211',
  social: {
    facebook: 'https://www.facebook.com/profile.php?id=61584039980807',
    instagram: 'https://www.instagram.com/mundocar_enc',
  },
};

export function whatsappLink(c: Pick<SiteContact, 'whatsapp'>, message?: string) {
  return message ? `${c.whatsapp}?text=${encodeURIComponent(message)}` : c.whatsapp;
}
