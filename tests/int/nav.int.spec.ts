import { describe, expect, it } from 'vitest'

import { buildNavItems, getActiveKeys } from '@/components/site/nav'
import type { PageText } from '@/payload-types'

describe('site navigation', () => {
  it('lists pages in sidebar order with Creative Projects sub-items', () => {
    const items = buildNavItems(null, 'Home')
    expect(items.map((i) => i.key)).toEqual([
      'home',
      'about',
      'education',
      'experience',
      'research',
      'consultancy',
      'publications',
      'creative-projects',
      'literature',
      'curating',
      'awards',
      'gallery',
      'hopefullyhope',
    ])
    expect(items.find((i) => i.key === 'literature')).toMatchObject({
      level: 1,
      href: '/creative-projects/literature',
    })
    expect(items.find((i) => i.key === 'education')?.label).toBe('Education')
  })

  it('uses Page Texts titles and hides showInMenu=false', () => {
    const texts = {
      education: { title: 'การศึกษา', showInMenu: true },
      gallery: { showInMenu: false },
    } as PageText
    const items = buildNavItems(texts, 'Home')
    expect(items.find((i) => i.key === 'education')?.label).toBe('การศึกษา')
    expect(items.some((i) => i.key === 'gallery')).toBe(false)
  })

  it('resolves the active item', () => {
    expect(getActiveKeys('/')).toEqual({ current: 'home', parent: null })
    expect(getActiveKeys('/activities/tohoku')).toEqual({ current: 'consultancy', parent: null })
    expect(getActiveKeys('/creative-projects/literature')).toEqual({
      current: 'literature',
      parent: 'creative-projects',
    })
    expect(getActiveKeys('/creative-projects')).toEqual({
      current: 'creative-projects',
      parent: null,
    })
    expect(getActiveKeys('/education/')).toEqual({ current: 'education', parent: null })
  })
})
