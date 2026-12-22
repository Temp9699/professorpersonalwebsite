import type { HomePage } from '@/payload-types'
export function slot(
  home: HomePage | null,
  key: 'honorific' | 'name' | 'tagline' | 'affiliation' | 'workTitle' | 'recentTitle',
  base: string,
) {
  const style = home?.[`${key}Style`]
  const size = home?.[`${key}Size`] || 100
  return {
    className: style && style !== 'original' ? base.replace(/type-[\w-]+/, 'type-' + style) : base,
    style:
      size !== 100
        ? {
            fontSize: `calc(var(--fs-${style && style !== 'original' ? style : base.match(/type-([\w-]+)/)?.[1]}) * ${size / 100})`,
          }
        : undefined,
  }
}
