/**
 * Single source of truth for the site locales. Framework-free so it can be imported from
 * Payload config, the Next.js proxy, server and client components, and tests.
 */
export const locales = ['th', 'en'] as const

export type Locale = (typeof locales)[number]

/** Thai is the default (professor answer 1, ADR-012). */
export const defaultLocale: Locale = 'th'

export const isLocale = (value: unknown): value is Locale =>
  typeof value === 'string' && (locales as readonly string[]).includes(value)

/** The other site language — used as `fallbackLocale` in every frontend query. */
export const otherLocale = (locale: Locale): Locale => (locale === 'th' ? 'en' : 'th')
