/** 95000 → "Gs. 95.000" (deterministic, no locale data needed). */
export function formatGs(value: number): string {
  return `Gs. ${Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

/** Lowercase + strip accents, for search matching ("Estética" ~ "estetica"). */
export function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** "Iluminación LED" → "iluminacion-led" */
export function slugify(text: string): string {
  return normalize(text).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** 1750 → "US$ 1.750"; 199.9 → "US$ 199,90" (Paraguay separators). */
export function formatUsd(value: number): string {
  const [int, dec] = value.toFixed(2).split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `US$ ${grouped}${dec === '00' ? '' : `,${dec}`}`;
}

export type Currency = 'PYG' | 'USD';

export function formatPrice(value: number, currency: Currency = 'PYG'): string {
  return currency === 'USD' ? formatUsd(value) : formatGs(value);
}

/** TuPanel rich text ("<p>…</p>\n") → plain text, for short intro lines. */
export function htmlToText(html: string | null | undefined) {
  if (!html) return undefined;
  const text = html
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
  return text || undefined;
}
