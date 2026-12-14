import { describe, expect, it } from 'vitest'

import { fallbackBodySource, hasRichText } from '@/utilities/fallbackNote'

const doc = (text: string) => ({
  root: { type: 'root', children: [{ type: 'paragraph', children: [{ type: 'text', text }] }] },
})
const emptyDoc = doc('  ')

describe('hasRichText', () => {
  it('detects text', () => expect(hasRichText(doc('Hello'))).toBe(true))
  it('ignores empty paragraphs and null', () => {
    expect(hasRichText(emptyDoc)).toBe(false)
    expect(hasRichText(null)).toBe(false)
    expect(hasRichText(undefined)).toBe(false)
  })
  it('counts uploads', () => {
    expect(hasRichText({ root: { type: 'root', children: [{ type: 'upload' }] } })).toBe(true)
  })
})

describe('fallbackBodySource', () => {
  it('names the other language when the body is fallback', () => {
    expect(fallbackBodySource('en', emptyDoc, doc('สวัสดี'))).toBe('th')
    expect(fallbackBodySource('th', null, doc('Hello'))).toBe('en')
  })
  it('is null when the page language has its own body', () => {
    expect(fallbackBodySource('en', doc('Hello'), doc('Hello'))).toBeNull()
  })
  it('is null when there is no body at all', () => {
    expect(fallbackBodySource('th', null, null)).toBeNull()
  })
})
