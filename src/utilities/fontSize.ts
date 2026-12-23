import type { Locale } from '@/i18n/locales'

// Desktop design tokens in globals.css, expressed in pixels for the editing interface.
// The stored scale retains the responsive typography and all existing saved values.
export function desktopPixels(style: string | undefined, locale: Locale): number {
  switch (style) {
    case 'display':
      return locale === 'th' ? 52 : 62
    case 'heading':
    case 'h1':
      return 52
    case 'section':
    case 'h2':
      return locale === 'th' ? 29 : 31
    case 'lede':
      return 19
    case 'meta':
    case 'caption':
      return 13
    case 'navigation':
      return 15
    default:
      return 16
  }
}

export const toPixels = (scale: unknown, base: number) =>
  Math.round((typeof scale === 'number' ? scale : 100) * base) / 100

export const toScale = (pixels: number, base: number) =>
  Math.round((pixels * 100000000) / base) / 1000000
