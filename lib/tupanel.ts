// TuPanel API location. Everything that talks to TuPanel builds its URL here.
//
//   TUPANEL_API_URL=https://<site>.tupanel.com.py/api   (API base, no trailing slash needed)
//
// Resource paths (/site, /products/list, /product, ...) are the TuPanel
// contract and live in code; only the base changes per site and environment.
// Legacy fallback: API_SITE_ENDPOINT (= <base>/site) still works, so sites
// configured before TUPANEL_API_URL keep running without env changes.
//
// No 'server-only' here: next.config.ts imports this to allow the image host.

const LEGACY_SUFFIX = /\/site\/?$/;

/** API base without trailing slash, or null when TuPanel is not configured. */
export function tupanelApiBase(): string | null {
  const raw = process.env.TUPANEL_API_URL?.trim() || legacyBase();
  return raw ? raw.replace(/\/+$/, '') : null;
}

function legacyBase(): string | undefined {
  return process.env.API_SITE_ENDPOINT?.trim().replace(/\/+$/, '').replace(LEGACY_SUFFIX, '');
}

/** True when a TuPanel base is set; otherwise sites use static/mock content. */
export const hasTupanel = () => tupanelApiBase() !== null;

/**
 * Full URL of an API resource: tupanelApi('/products/list?page=1').
 * Joined as strings on purpose: new URL('/x', 'https://h/api') would drop /api.
 */
export function tupanelApi(path: string): string {
  const base = tupanelApiBase();
  if (!base) throw new Error('TUPANEL_API_URL is not set');
  return `${base}/${path.replace(/^\/+/, '')}`;
}

/** Origin of the TuPanel host (images are served from /sites/default/files). */
export function tupanelOrigin(): URL | null {
  const base = tupanelApiBase();
  return base ? new URL(base) : null;
}
