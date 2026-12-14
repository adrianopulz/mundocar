// Opening hours as free text (TuPanel `client.business_hours`) → OpeningHours[].
//
//   "Lunes a viernes: 08:00 a 12:00 y 14:00 a 18:00\r\nSábados: 08:00 a 16:00"
//
// One line per day group, "label: times". The page shows label and times as
// typed; days and ranges are parsed for Schema.org openingHoursSpecification.
// A line whose days or times can't be read is still shown, just left out of
// the JSON-LD (days: [] or ranges: []). Pure, no server-only: easy to test.
import type { OpeningHours, Weekday } from '@/data/site';

const WEEK: Weekday[] = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

/** Spanish day name (singular/plural, any case/accents, or 3-letter short) → code. */
function day(word: string): Weekday | undefined {
  const w = word
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[.\s]/g, '');
  const prefixes: [string, Weekday][] = [
    ['lun', 'Mo'],
    ['mar', 'Tu'],
    ['mie', 'We'],
    ['jue', 'Th'],
    ['vie', 'Fr'],
    ['sab', 'Sa'],
    ['dom', 'Su'],
  ];
  return prefixes.find(([p]) => w.startsWith(p))?.[1];
}

/** "Lunes a viernes" → Mo–Fr; "Lunes, miércoles y viernes" → Mo, We, Fr; unknown → []. */
export function parseDays(label: string): Weekday[] {
  const range = label.match(/^\s*(\S+)\s+(?:a|al|-|–)\s+(\S+)\s*$/i);
  if (range) {
    const from = day(range[1]);
    const to = day(range[2]);
    if (!from || !to) return [];
    const i = WEEK.indexOf(from);
    const j = WEEK.indexOf(to);
    return i <= j ? WEEK.slice(i, j + 1) : [...WEEK.slice(i), ...WEEK.slice(0, j + 1)];
  }
  const parts = label.split(/\s*(?:,|\by\b|\/)\s*/i).filter(Boolean);
  const days = parts.map(day);
  return days.every(Boolean) ? (days as Weekday[]) : [];
}

const TIME = String.raw`(\d{1,2})(?::(\d{2}))?\s*(?:h|hs)?`;
const hhmm = (h: string, m?: string) => `${h.padStart(2, '0')}:${m ?? '00'}`;

/** "08:00 a 12:00 y 14:00 a 18:00" / "8 a 16" / "08:00–16:00" → ranges. */
export function parseRanges(text: string) {
  const re = new RegExp(`${TIME}\\s*(?:a|-|–|al|hasta)\\s*${TIME}`, 'gi');
  const ranges: OpeningHours['ranges'] = [];
  for (const m of text.matchAll(re)) {
    const opens = hhmm(m[1], m[2]);
    const closes = hhmm(m[3], m[4]);
    if (Number(m[1]) <= 24 && Number(m[3]) <= 24) ranges.push({ opens, closes });
  }
  return ranges;
}

export function parseBusinessHours(raw: string | null | undefined): OpeningHours[] {
  if (!raw) return [];
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      // "Lunes a viernes: 08:00 …": the label ends at the first colon. A line
      // starting with a digit has no label (its first colon is in a time).
      const cut = /^\d/.test(line) ? -1 : line.indexOf(':');
      if (cut <= 0) return { label: '', days: [], ranges: parseRanges(line), text: line };
      const label = line.slice(0, cut).trim();
      const text = line.slice(cut + 1).trim();
      return { label, days: parseDays(label), ranges: parseRanges(text), text };
    });
}
