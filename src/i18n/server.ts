import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { isLocale, type Locale } from './locales'

/** `params` of every route under `src/app/(frontend)/[locale]/`. */
export type LocaleParams = Promise<{ locale: string }>

/**
 * First line of every `[locale]` layout and page:
 *
 *   const locale = await resolveLocale(params)
 *
 * Validates the segment (unknown locale → 404), enables static rendering for next-intl
 * (`setRequestLocale`) and returns a typed `Locale` for queries and formatting.
 */
export const resolveLocale = async (params: LocaleParams): Promise<Locale> => {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  setRequestLocale(locale)
  return locale
}
