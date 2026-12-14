import type { Locale } from './locales'

/** `site-settings.thaiCalendar` (ADR-016). Only affects the Thai view; English is always Gregorian. */
export type Calendar = 'buddhist' | 'gregorian'

/** The professor works in Thailand; format in Bangkok time so server (UTC) and browser agree. */
const TIME_ZONE = 'Asia/Bangkok'
export const BUDDHIST_ERA_OFFSET = 543

const intlLocale = (locale: Locale, calendar: Calendar): string => {
  if (locale === 'en') return 'en-GB'
  return calendar === 'buddhist' ? 'th-TH-u-ca-buddhist' : 'th-TH-u-ca-gregory'
}

/**
 * Format a date for display: EN "4 Aug 2026", TH "4 ส.ค. 2026" (Gregorian) or "4 ส.ค. 2569"
 * (Buddhist). Arabic numerals in both. Returns '' for empty/invalid input.
 */
export const formatDate = (
  date: Date | string | null | undefined,
  locale: Locale,
  calendar: Calendar = 'gregorian',
): string => {
  if (!date) return ''
  const value = typeof date === 'string' ? new Date(date) : date
  if (Number.isNaN(value.getTime())) return ''
  return new Intl.DateTimeFormat(intlLocale(locale, calendar), {
    day: 'numeric',
    month: 'short',
    numberingSystem: 'latn',
    timeZone: TIME_ZONE,
    year: 'numeric',
  }).format(value)
}

/**
 * Format a stored Gregorian year: 2026 → "2026", or "2569" in the Thai view with the Buddhist
 * calendar. No era prefix ("พ.ศ.") — the design shows bare years. Returns '' for empty input.
 */
export const formatYear = (
  year: number | null | undefined,
  locale: Locale,
  calendar: Calendar = 'gregorian',
): string => {
  if (year === null || year === undefined || Number.isNaN(year)) return ''
  return String(locale === 'th' && calendar === 'buddhist' ? year + BUDDHIST_ERA_OFFSET : year)
}
