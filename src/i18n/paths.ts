import { defaultLocale, isLocale, type Locale } from './locales'

/**
 * Prefix a site path (without locale) with the locale: `localizePath('th', '/about')` → `/th/about`,
 * `localizePath('en', '/')` → `/en`. Use for revalidation, preview URLs and anything outside React.
 * In components use the locale-aware `Link` from `@/i18n/navigation` instead.
 */
export const localizePath = (locale: Locale, path = '/'): string => {
  const clean = `/${path.replace(/^\/+/, '')}`.replace(/\/+$/, '')
  return `/${locale}${clean}`
}

/**
 * Admin preview / live preview URL for a site path. Goes through `/next/preview`, which checks
 * the secret and the logged-in user, enables draft mode, then redirects to the localized path.
 *
 * Payload passes the locale differently: `admin.livePreview.url` gets `locale: { code, label }`,
 * `admin.preview` gets `locale: string` — pass `locale.code` or `locale` respectively.
 */
export const generatePreviewPath = ({ locale, path }: { locale: string; path: string }): string => {
  const params = new URLSearchParams({
    path: localizePath(isLocale(locale) ? locale : defaultLocale, path),
    previewSecret: process.env.PREVIEW_SECRET || '',
  })
  return `/next/preview?${params.toString()}`
}
