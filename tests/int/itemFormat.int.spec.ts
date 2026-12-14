import { describe, expect, it } from 'vitest'

import {
  activityDateLine,
  entryDateLine,
  publicationDateLine,
  publicationHref,
  publicationMeta,
  sectionItemView,
  type FormatContext,
} from '@/utilities/itemFormat'
import type { Activity, Entry } from '@/payload-types'

const ctx = (locale: 'en' | 'th', calendar: 'gregorian' | 'buddhist'): FormatContext => ({
  locale,
  calendar,
  since: (year) => (locale === 'th' ? `ตั้งแต่ ${year}` : `Since ${year}`),
})
const en = ctx('en', 'gregorian')
const thG = ctx('th', 'gregorian')
const thB = ctx('th', 'buddhist')

describe('entryDateLine', () => {
  it('prefers free text', () => {
    expect(entryDateLine({ dateText: '2025–2027', startYear: 2020 }, en)).toBe('2025–2027')
  })
  it('ongoing → Since', () => {
    expect(entryDateLine({ startYear: 2015, ongoing: true }, en)).toBe('Since 2015')
    expect(entryDateLine({ startYear: 2015, ongoing: true }, thB)).toBe('ตั้งแต่ 2558')
  })
  it('range, single year, calendars', () => {
    expect(entryDateLine({ startYear: 2015, endYear: 2018 }, thG)).toBe('2015–2018')
    expect(entryDateLine({ startYear: 2015, endYear: 2018 }, thB)).toBe('2558–2561')
    expect(entryDateLine({ startYear: 2015, endYear: 2015 }, en)).toBe('2015')
    expect(entryDateLine({ startYear: 2007 }, thB)).toBe('2550')
    expect(entryDateLine({}, en)).toBe('')
  })
  it('English view ignores the Buddhist switch', () => {
    expect(entryDateLine({ startYear: 2015 }, ctx('en', 'buddhist'))).toBe('2015')
  })
})

describe('publications and activities', () => {
  it('year', () => {
    expect(publicationDateLine({ year: 2026 }, en)).toBe('2026')
    expect(publicationDateLine({ year: 2026 }, thB)).toBe('2569')
  })
  it('activity date', () => {
    const a = { date: '2026-08-04T05:00:00.000Z' }
    expect(activityDateLine(a, en)).toBe('4 Aug 2026')
    expect(activityDateLine(a, thG)).toBe('4 ส.ค. 2026')
    expect(activityDateLine(a, thB)).toBe('4 ส.ค. 2569')
  })
  it('meta and links', () => {
    expect(publicationMeta({ authors: 'A, B', citation: 'J, 7' })).toBe('A, B · J, 7')
    expect(publicationMeta({ authors: 'A', citation: null })).toBe('A')
    expect(publicationHref({ doi: '10.1/x', url: 'https://u' })).toBe('https://doi.org/10.1/x')
    expect(publicationHref({ doi: null, url: 'https://u' })).toBe('https://u')
    expect(publicationHref({ doi: null, url: null })).toBeNull()
  })
  it('sectionItemView builds rows', () => {
    const entry = { id: 3, title: 'T', details: 'D', startYear: 2020, link: null } as Entry
    expect(sectionItemView({ kind: 'entry', doc: entry }, en)).toEqual({
      id: 'entry-3',
      title: 'T',
      dateLine: '2020',
      meta: 'D',
      href: null,
    })
    const activity = { id: 3, title: 'A', slug: 'a', date: '2026-01-01' } as Activity
    expect(sectionItemView({ kind: 'activity', doc: activity }, en).id).toBe('activity-3')
  })
})
