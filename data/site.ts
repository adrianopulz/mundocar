// Static site data. Contact data (phone, WhatsApp, social, e-mail, address)
// comes from TuPanel (`client`) via getSiteContact() in lib/cms.ts; `contact`
// below is its fallback, field by field. Hours and brands are not in TuPanel yet.

export const site = {
  name: 'Mundo Car',
  tagline: 'Equipamientos',
  url: 'https://mundocar.com.py',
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
  email: string | null;
  address: {
    street: string;
    city: string;
    region: string;
    /** ISO 3166-1 alpha-2, for Schema.org. */
    country: string;
    countryName: string;
  };
  /** Exact pin for the map and Schema.org `geo`; null = the map searches the address text. */
  geo: { lat: number; lng: number } | null;
};

export const contact: SiteContact = {
  phoneDisplay: '+595 (975) 622211',
  phoneE164: '+595975622211',
  whatsapp: 'https://wa.me/595975622211',
  social: {
    facebook: 'https://www.facebook.com/profile.php?id=61584039980807',
    instagram: 'https://www.instagram.com/mundocar_enc',
  },
  email: null,
  address: {
    street: 'Cerro Corá c/ Honorio González',
    city: 'Encarnación',
    region: 'Itapúa',
    country: 'PY',
    countryName: 'Paraguay',
  },
  geo: { lat: -27.3337687, lng: -55.8604458 },
};

/** "Cerro Corá c/ Honorio González, Encarnación – Itapúa" */
export function addressLine({ address: a }: Pick<SiteContact, 'address'>) {
  return [a.street, [a.city, a.region].filter(Boolean).join(' – ')].filter(Boolean).join(', ');
}

/** Google Maps route to the shop (opens the maps app on phones). Coordinates when known, else the address. */
export function directionsUrl(c: Pick<SiteContact, 'address' | 'geo'>) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapsQuery(c))}`;
}

/**
 * Google Maps query: the coordinates when known (exact pin), otherwise the
 * address text ("c/", con / casi, reads better to the geocoder as "y").
 */
export function mapsQuery({ address: a, geo }: Pick<SiteContact, 'address' | 'geo'>) {
  if (geo) return `${geo.lat},${geo.lng}`;
  return [a.street.replace(/\s+c\/\s*/i, ' y '), a.city, a.region, a.countryName].filter(Boolean).join(', ');
}

export function whatsappLink(c: Pick<SiteContact, 'whatsapp'>, message?: string) {
  return message ? `${c.whatsapp}?text=${encodeURIComponent(message)}` : c.whatsapp;
}
