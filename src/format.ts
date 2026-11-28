import { parseISO } from './rental';
import { SITE } from './config';
import { LOCALES, type Lang, type MessageKey } from './i18n';

export function formatEur(amount: number, lang: Lang): string {
  return new Intl.NumberFormat(LOCALES[lang], {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}

/*
 * Chrome (desktop and Android) ships without Albanian date data, so
 * Intl silently falls back to English ("Wed 2 Dec"). These names are used
 * whenever the browser can't format Albanian itself.
 */
const SQ_NATIVE = Intl.DateTimeFormat.supportedLocalesOf(['sq']).length > 0;
const SQ = {
  months: ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'],
  monthsShort: ['jan', 'shk', 'mar', 'pri', 'maj', 'qer', 'korr', 'gush', 'sht', 'tet', 'nën', 'dhj'],
  weekdays: ['e diel', 'e hënë', 'e martë', 'e mërkurë', 'e enjte', 'e premte', 'e shtunë'],
  weekdaysShort: ['Die', 'Hën', 'Mar', 'Mër', 'Enj', 'Pre', 'Sht'],
  weekdaysNarrow: ['D', 'H', 'M', 'M', 'E', 'P', 'S'],
};
const useSqFallback = (lang: Lang) => lang === 'sq' && !SQ_NATIVE;

function formatSq(d: Date, o: Intl.DateTimeFormatOptions): string {
  const wd = d.getUTCDay();
  const m = d.getUTCMonth();
  const weekday = o.weekday === 'long' ? `${SQ.weekdays.at(wd)}, ` : o.weekday === 'short' ? `${SQ.weekdaysShort.at(wd)} ` : '';
  const day = o.day ? `${d.getUTCDate()} ` : '';
  const month = o.month === 'long' ? SQ.months.at(m) : o.month === 'short' ? SQ.monthsShort.at(m) : '';
  const year = o.year ? ` ${d.getUTCFullYear()}` : '';
  return `${weekday}${day}${month}${year}`.trim();
}

/** "12 Dec" — always read in UTC so the date never shifts. */
export function formatDate(iso: string, lang: Lang, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }): string {
  if (useSqFallback(lang)) return formatSq(parseISO(iso), options);
  return new Intl.DateTimeFormat(LOCALES[lang], { ...options, timeZone: 'UTC' }).format(parseISO(iso));
}

/** "December 2026" for a calendar header. */
export function formatMonth(firstOfMonth: string, lang: Lang): string {
  const d = parseISO(firstOfMonth);
  if (useSqFallback(lang)) return `${SQ.months.at(d.getUTCMonth())} ${d.getUTCFullYear()}`;
  return new Intl.DateTimeFormat(LOCALES[lang], { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
}

/** One-letter weekday headers, Monday first. */
export function weekdayInitials(lang: Lang): string[] {
  if (useSqFallback(lang)) return [...SQ.weekdaysNarrow.slice(1), SQ.weekdaysNarrow[0]];
  // 2024-01-01 was a Monday.
  return Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(LOCALES[lang], { weekday: 'narrow', timeZone: 'UTC' }).format(parseISO(`2024-01-0${i + 1}`)),
  );
}

export function formatRange(checkIn: string, checkOut: string, lang: Lang): string {
  return `${formatDate(checkIn, lang)} – ${formatDate(checkOut, lang)}`;
}

type T = (key: MessageKey, vars?: Record<string, string | number>) => string;
export const daysLabel = (t: T, n: number) => (n === 1 ? t('days.one') : t('days.many', { n }));

export function whatsappUrl(text?: string): string {
  const base = `https://wa.me/${SITE.whatsapp}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/** Path to a file in public/images, working under any base path. */
export function img(file: string): string {
  return `${import.meta.env.BASE_URL}images/${file}`;
}

/** Link to another page that keeps the current language. */
export function pageHref(page: string, lang: Lang): string {
  return lang === SITE.defaultLang ? page : `${page}?lang=${lang}`;
}
