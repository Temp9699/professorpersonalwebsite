import { describe, expect, it } from 'vitest'

import { usesMedia } from '@/hooks/mediaInUse'

describe('usesMedia', () => {
  it('finds a plain upload id or populated doc', () => {
    expect(usesMedia({ portrait: 7 }, ['portrait', 'cv'], 7)).toBe(true)
    expect(usesMedia({ cv: { id: 7 } }, ['portrait', 'cv'], 7)).toBe(true)
    expect(usesMedia({ portrait: 8 }, ['portrait'], 7)).toBe(false)
    expect(usesMedia({ portrait: null }, ['portrait'], 7)).toBe(false)
  })
  it('walks arrays', () => {
    const gallery = { photos: [{ image: 1 }, { image: 2 }, { image: { id: 3 } }] }
    expect(usesMedia(gallery, ['photos.image'], 3)).toBe(true)
    expect(usesMedia(gallery, ['photos.image'], 4)).toBe(false)
    expect(usesMedia({ photos: [] }, ['photos.image'], 1)).toBe(false)
  })
  it('works with locale maps ({ th, en }) and ignores other numbers', () => {
    expect(usesMedia({ meta: { th: { image: 5 }, en: { image: null } } }, ['meta.image'], 5)).toBe(true)
    expect(usesMedia({ meta: { image: { th: 5, en: 6 } } }, ['meta.image'], 6)).toBe(true)
    expect(usesMedia({ year: 7, meta: {} }, ['meta.image'], 7)).toBe(false)
  })
  it('compares ids as text so 7 and "7" match', () => {
    expect(usesMedia({ pdf: '7' }, ['pdf'], 7)).toBe(true)
  })
})
