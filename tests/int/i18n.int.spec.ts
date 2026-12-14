// @vitest-environment node
/**
 * Unit tests for the i18n helpers (T-001). They lock in the behaviour later tasks rely on:
 * locale redirects, proxy matcher, fallback query options, preview paths, revalidation,
 * date/year formatting and message-key parity.
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server'
import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { formatDate, formatYear } from '@/i18n/format'
import { defaultLocale, isLocale, otherLocale } from '@/i18n/locales'
import { i18n, localization } from '@/i18n/payload'
import { generatePreviewPath, localizePath } from '@/i18n/paths'
import { localizedQuery } from '@/i18n/query'
import { revalidateLocalized } from '@/i18n/revalidate'
import { textLang } from '@/i18n/textLang'
import { toAsciiSlug } from '@/fields/slug'
import {
  creativeProjectEntryPath,
  pagePath,
  pageTextsField,
  publicationPath,
  researchProjectPath,
} from '@/utilities/pages'
import proxy, { config as proxyConfig } from '@/proxy'

const revalidatePath = vi.hoisted(() => vi.fn())
vi.mock('next/cache', () => ({ revalidatePath }))

describe('locales', () => {
  it('defaults to Thai and pairs th/en', () => {
    expect(defaultLocale).toBe('th')
    expect(otherLocale('th')).toBe('en')
    expect(otherLocale('en')).toBe('th')
    expect(isLocale('en')).toBe(true)
    expect(isLocale('fr')).toBe(false)
  })

  it('uses Thai as the Payload admin and content default', () => {
    expect(localization && localization.defaultLocale).toBe('th')
    expect(localization && localization.defaultLocalePublishOption).toBe('active')
    expect(Object.keys(i18n?.supportedLanguages ?? {})).toEqual(['th', 'en'])
    expect(i18n?.fallbackLanguage).toBe('th')
  })
})

describe('localizedQuery', () => {
  it('public request: opposite fallback, published only (access enforced)', () => {
    expect(localizedQuery('en', false)).toEqual({
      locale: 'en',
      fallbackLocale: 'th',
      draft: false,
      overrideAccess: false,
    })
  })

  it('draft mode (logged-in preview): drafts and no access filter', () => {
    expect(localizedQuery('th', true)).toEqual({
      locale: 'th',
      fallbackLocale: 'en',
      draft: true,
      overrideAccess: true,
    })
  })
})

describe('paths', () => {
  it('prefixes the locale and normalises slashes', () => {
    expect(localizePath('th', '/')).toBe('/th')
    expect(localizePath('en', '')).toBe('/en')
    expect(localizePath('en', '/activities/my-talk')).toBe('/en/activities/my-talk')
    expect(localizePath('th', 'about/')).toBe('/th/about')
  })

  it('preview URL carries the locale in the redirect path', () => {
    const url = generatePreviewPath({ locale: 'en', path: '/activities/my-talk' })
    const params = new URL(url, 'http://localhost').searchParams
    expect(url.startsWith('/next/preview?')).toBe(true)
    expect(params.get('path')).toBe('/en/activities/my-talk')
    expect(params.has('previewSecret')).toBe(true)
  })

  it('preview URL falls back to the default locale for unknown codes', () => {
    const url = generatePreviewPath({ locale: 'all', path: '/' })
    expect(new URL(url, 'http://localhost').searchParams.get('path')).toBe('/th')
  })
})

describe('revalidateLocalized', () => {
  beforeEach(() => revalidatePath.mockClear())

  it('revalidates the page in both languages', () => {
    revalidateLocalized('/publications')
    expect(revalidatePath.mock.calls).toEqual([
      ['/th/publications', 'page'],
      ['/en/publications', 'page'],
    ])
  })

  it('supports layout revalidation for site-wide globals', () => {
    revalidateLocalized('/', 'layout')
    expect(revalidatePath.mock.calls).toEqual([
      ['/th', 'layout'],
      ['/en', 'layout'],
    ])
  })
})

describe('formatDate / formatYear', () => {
  const date = '2026-08-04T05:00:00.000Z'

  it('English: "4 Aug 2026" (calendar setting ignored)', () => {
    expect(formatDate(date, 'en')).toBe('4 Aug 2026')
    expect(formatDate(date, 'en', 'buddhist')).toBe('4 Aug 2026')
  })

  it('Thai: Gregorian by default, Buddhist Era when the switch is on', () => {
    expect(formatDate(date, 'th')).toBe('4 ส.ค. 2026')
    expect(formatDate(date, 'th', 'buddhist')).toBe('4 ส.ค. 2569')
  })

  it('formats in Bangkok time (server runs in UTC)', () => {
    // 2026-08-03 17:30 UTC is already 4 Aug in Thailand.
    expect(formatDate('2026-08-03T17:30:00.000Z', 'en')).toBe('4 Aug 2026')
  })

  it('returns empty string for missing or invalid dates', () => {
    expect(formatDate(null, 'th')).toBe('')
    expect(formatDate('not a date', 'en')).toBe('')
  })

  it('years: bare numbers, +543 only for Thai + Buddhist', () => {
    expect(formatYear(2026, 'en')).toBe('2026')
    expect(formatYear(2026, 'th')).toBe('2026')
    expect(formatYear(2026, 'th', 'buddhist')).toBe('2569')
    expect(formatYear(2026, 'en', 'buddhist')).toBe('2026')
    expect(formatYear(undefined, 'th')).toBe('')
  })
})

describe('proxy (locale redirect)', () => {
  const run = async (url: string, headers: Record<string, string> = {}) => {
    const res = await proxy(new NextRequest(new URL(url, 'http://localhost:3000'), { headers }))
    return { status: res.status, location: res.headers.get('location') }
  }

  it('/ → th when nothing is known', async () => {
    expect(await run('/')).toEqual({ status: 307, location: 'http://localhost:3000/th' })
  })

  it('/ → Accept-Language', async () => {
    expect((await run('/', { 'accept-language': 'en-US,en;q=0.9' })).location).toBe(
      'http://localhost:3000/en',
    )
  })

  it('/ → NEXT_LOCALE cookie beats Accept-Language', async () => {
    const res = await run('/', { 'accept-language': 'th-TH', cookie: 'NEXT_LOCALE=en' })
    expect(res.location).toBe('http://localhost:3000/en')
  })

  it('unprefixed paths get the locale prefix (localePrefix: always)', async () => {
    expect((await run('/about')).location).toBe('http://localhost:3000/th/about')
  })

  it('prefixed paths are served as-is', async () => {
    expect((await run('/en/about')).location).toBeNull()
  })
})

describe('proxy matcher', () => {
  const matches = (url: string) => unstable_doesMiddlewareMatch({ config: proxyConfig, url })

  it.each(['/', '/th', '/en/about', '/activities/my-talk', '/administrator', '/media-kit'])(
    'runs on %s',
    (url) => expect(matches(url)).toBe(true),
  )

  it.each([
    '/admin',
    '/admin/collections/users',
    '/api/users/me',
    '/next/preview',
    '/_next/static/chunk.js',
    '/media/photo',
    '/favicon.ico',
    '/robots.txt',
    '/pages-sitemap.xml',
  ])('skips %s', (url) => expect(matches(url)).toBe(false))
})

describe('i18n:check script', () => {
  const script = path.resolve(__dirname, '../../scripts/i18n-check.mjs')
  const runCheck = (dir?: string) =>
    execFileSync(process.execPath, dir ? [script, dir] : [script], { stdio: 'pipe' }).toString()

  const fixture = (en: object, th: object) => {
    const dir = mkdtempSync(path.join(tmpdir(), 'i18n-check-'))
    writeFileSync(path.join(dir, 'en.json'), JSON.stringify(en))
    writeFileSync(path.join(dir, 'th.json'), JSON.stringify(th))
    return dir
  }

  it('passes for the real message files', () => {
    expect(runCheck()).toContain('i18n:check ok')
  })

  it('keeps English UI text English and Thai UI text Thai', () => {
    const messagesDir = path.resolve(__dirname, '../../src/i18n/messages')
    const en = readFileSync(path.join(messagesDir, 'en.json'), 'utf8')
    const th = readFileSync(path.join(messagesDir, 'th.json'), 'utf8')
    expect(en).not.toMatch(/[\u0E00-\u0E7F]/)
    expect(th).toMatch(/[\u0E00-\u0E7F]/)
  })

  it('fails on a missing key', () => {
    const dir = fixture({ A: { b: 'x', c: 'y' } }, { A: { b: 'x' } })
    expect(() => runCheck(dir)).toThrow()
  })

  it('fails on mismatched placeholders', () => {
    const dir = fixture({ since: 'Since {year}' }, { since: 'ตั้งแต่' })
    expect(() => runCheck(dir)).toThrow()
  })
})

describe('textLang (T-003)', () => {
  it('detects Thai script, otherwise English; empty → fallback', () => {
    expect(textLang('ปริญญาเอก')).toBe('th')
    expect(textLang('Let Hope Guide Us (ให้ความหวังนำทางเรา)')).toBe('th')
    expect(textLang('Degrees', 'th')).toBe('en')
    expect(textLang('', 'th')).toBe('th')
    expect(textLang(null)).toBe('en')
  })
})

describe('page and slug helpers (T-003)', () => {
  it('maps page keys to paths and Page Texts fields', () => {
    expect(pagePath('home')).toBe('/')
    expect(pagePath('literature')).toBe('/creative-projects/literature')
    expect(pagePath('awards')).toBe('/awards')
    expect(researchProjectPath(42)).toBe('/research/projects/42')
    expect(publicationPath(42)).toBe('/publications/42')
    expect(creativeProjectEntryPath('literature', 42)).toBe(
      '/creative-projects/literature/42',
    )
    expect(pageTextsField('creative-projects')).toBe('creativeProjects')
  })

  it('makes ASCII slugs', () => {
    expect(toAsciiSlug('Safe City Innovators Workshop')).toBe('safe-city-innovators-workshop')
    expect(toAsciiSlug('  Café — Résumé! ')).toBe('cafe-resume')
    expect(toAsciiSlug('งานเสวนา')).toBe('')
  })
})
