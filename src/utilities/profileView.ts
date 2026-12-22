import { cache } from 'react'
import { getGlobalLocalized } from './getGlobalLocalized'
import type { Locale } from '@/i18n/locales'

export const profileView = cache(async (locale: Locale, draft: boolean) => {
  const [profile, home, settings] = await Promise.all([
    getGlobalLocalized('profile', locale, draft),
    getGlobalLocalized('home-page', locale, draft),
    getGlobalLocalized('site-settings', locale, draft),
  ])
  if (!profile && !home?.name) return null
  return {
    ...profile,
    name: home?.name || profile?.name || '',
    portrait: home?.portrait || profile?.portrait,
    tagline: home?.tagline || profile?.tagline,
    honorific: home?.honorific || profile?.honorific,
    affiliation: home?.affiliation || profile?.affiliation,
    footerEmail: settings?.footerEmail ?? profile?.footerEmail,
  }
})
