/** 95000 → "Gs. 95.000" (deterministic, no locale data needed). */
export function formatGs(value: number): string {
  return `Gs. ${Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

/** Lowercase + strip accents, for search matching ("Estética" ~ "estetica"). */
export function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}
