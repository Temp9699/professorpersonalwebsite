import { describe, expect, it } from 'vitest'

import { buildAlternates, buildMetadata, localeUrl, ogLocale, pickImage } from '@/utilities/seo'

const base = 'https://example.org/'

describe('seo helpers', () => {
  it('maps locales to Open Graph locales', () => {
    expect(ogLocale('th')).toBe('th_TH')
    expect(ogLocale('en')).toBe('en_US')
  })

  it('builds absolute localized URLs', () => {
    expect(localeUrl(base, 'th', '/about')).toBe('https://example.org/th/about')
    expect(localeUrl(base, 'en', '/')).toBe('https://example.org/en')
  })

  it('builds canonical + hreflang alternates with x-default at the root', () => {
    expect(buildAlternates(base, 'en', '/activities/safe-city')).toEqual({
      canonical: 'https://example.org/en/activities/safe-city',
      languages: {
        th: 'https://example.org/th/activities/safe-city',
        en: 'https://example.org/en/activities/safe-city',
        'x-default': 'https://example.org/',
      },
    })
  })

  it('picks the first populated image and makes it absolute', () => {
    const image = pickImage(base, [null, 5, { id: 1, url: '/api/media/file/a.webp', alt: 'A' } as never])
    expect(image).toMatchObject({ url: 'https://example.org/api/media/file/a.webp', alt: 'A' })
    expect(pickImage(base, [undefined])).toBeNull()
  })

  it('builds Open Graph / Twitter per locale', () => {
    const meta = buildMetadata({ locale: 'th', path: '/about', title: 'About', siteName: 'Site', base })
    expect(meta.title).toEqual({ absolute: 'About | Site' })
    expect(meta.openGraph).toMatchObject({ locale: 'th_TH', alternateLocale: ['en_US'], siteName: 'Site' })
    expect(meta.twitter).toMatchObject({ card: 'summary' })
    const home = buildMetadata({ locale: 'en', path: '/', title: 'Site', absoluteTitle: true, siteName: 'Site', base })
    expect(home.title).toEqual({ absolute: 'Site' })
  })
})
