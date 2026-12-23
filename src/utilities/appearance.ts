import type { CSSProperties } from 'react'
import type { Appearance } from '@/payload-types'

export const roles = {
  heading: { en: 'Page heading', th: 'หัวเรื่องหลัก' },
  section: { en: 'Section heading', th: 'หัวข้อย่อย' },
  body: { en: 'Body text', th: 'เนื้อหา' },
  caption: { en: 'Captions', th: 'คำบรรยายภาพ' },
  navigation: { en: 'Navigation', th: 'เมนู' },
}
export const colors = {
  headingColor: { ...roles.heading, value: '#25394c', token: 'heading' },
  sectionColor: { ...roles.section, value: '#25394c', token: 'section' },
  navigationColor: { ...roles.navigation, value: '#33475b', token: 'navigation' },
  captionColor: { ...roles.caption, value: '#6b7885', token: 'caption' },
  background: { en: 'Background', th: 'พื้นหลัง', value: '#ffffff', token: 'bg' },
  text: { en: 'Text', th: 'ข้อความ', value: '#33475b', token: 'fg' },
  link: { en: 'Links', th: 'ลิงก์', value: '#25394c', token: 'link' },
  accent: { en: 'Accent', th: 'สีเน้น', value: '#b7cedd', token: 'accent' },
}
export const sizeKeys = Object.keys(roles) as Array<keyof typeof roles>
export const colorKeys = Object.keys(colors) as Array<keyof typeof colors>
export const roleColors = {
  heading: 'headingColor',
  section: 'sectionColor',
  body: 'text',
  caption: 'captionColor',
  navigation: 'navigationColor',
} as const
export const fonts = {
  original: { label: 'Original', css: '' },
  tinos: { label: 'Tinos', css: 'var(--font-tinos), var(--font-noto-sans-thai), serif' },
  'noto-sans': {
    label: 'Noto Sans',
    css: 'var(--font-noto-sans), var(--font-noto-sans-thai), sans-serif',
  },
  'noto-sans-thai': {
    label: 'Noto Sans Thai',
    css: 'var(--font-noto-sans-thai), var(--font-noto-sans), sans-serif',
  },
} as const
export const fontKey = (role: keyof typeof roles) => `${role}Font` as const
export const fontKeys = sizeKeys.map(fontKey)
export const isFont = (value: unknown): value is keyof typeof fonts =>
  typeof value === 'string' && Object.hasOwn(fonts, value)
export const isColor = (v: unknown): v is string =>
  typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)
export function appearanceStyle(theme: Partial<Appearance> | null) {
  if (!theme) return undefined
  const style: Record<string, string> = {}
  for (const key of sizeKeys) {
    const size = theme[key]
    if (typeof size === 'number' && size >= 85 && size <= 125)
      style['--scale-' + key] = String(size / 100)
    const font = theme[fontKey(key)]
    if (isFont(font) && font !== 'original') style['--font-role-' + key] = fonts[font].css
  }
  for (const key of colorKeys) {
    const value = theme[key]
    if (isColor(value) && value !== colors[key].value) style['--color-' + colors[key].token] = value
  }
  return style as CSSProperties
}

export function contrast(a: string, b: string) {
  const luminance = (hex: string) =>
    [1, 3, 5].reduce((sum, pos, i) => {
      const channel = parseInt(hex.slice(pos, pos + 2), 16) / 255
      return (
        sum +
        [0.2126, 0.7152, 0.0722][i] *
          (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
      )
    }, 0)
  const x = luminance(a),
    y = luminance(b)
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}
