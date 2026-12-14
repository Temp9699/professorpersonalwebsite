import type { CollectionSlug, DefaultServerCellComponentProps } from 'payload'
import Link from 'next/link'
import React from 'react'

/**
 * Title column of the admin lists. Payload's list view never falls back to the other language
 * (`fallbackLocale: false`), so an English-only item would show "<No Title>" while the Thai list is
 * open. When the title is empty here we show the title of the other language, greyed, with a
 * small language tag. Used only on the localized `title` fields (T-031, ADR-025).
 */
type Titles = Record<string, string | null | undefined>

const TAGS: Record<string, string> = { en: 'EN', th: 'TH' }

export default async function AdminTitleCell({
  cellData,
  collectionSlug,
  i18n,
  link,
  linkURL,
  payload,
  rowData,
}: DefaultServerCellComponentProps) {
  const lang = i18n.language === 'th' ? 'th' : 'en'
  const own = typeof cellData === 'string' ? cellData.trim() : ''
  let text = own
  let tag: string | null = null

  if (!own && rowData?.id !== undefined) {
    try {
      const doc = (await payload.findByID({
        collection: collectionSlug as CollectionSlug,
        id: rowData.id as number | string,
        locale: 'all',
        depth: 0,
        draft: true,
        select: { title: true } as never,
        overrideAccess: true,
      })) as unknown as { title?: Titles | string | null }
      const titles = doc?.title && typeof doc.title === 'object' ? doc.title : {}
      const code = Object.keys(titles).find((key) => String(titles[key] ?? '').trim())
      if (code) {
        text = String(titles[code]).trim()
        tag = TAGS[code] ?? code.toUpperCase()
      }
    } catch {
      // keep the placeholder below
    }
  }

  const content = text ? (
    <span style={tag ? { opacity: 0.7, fontStyle: 'italic' } : undefined}>
      {text}
      {tag ? (
        <small style={{ marginInlineStart: '0.5em', fontStyle: 'normal' }}>[{tag}]</small>
      ) : null}
    </span>
  ) : (
    <span style={{ opacity: 0.7 }}>{lang === 'th' ? '<ไม่มีชื่อ>' : '<No Title>'}</span>
  )

  const href =
    linkURL ??
    (link && rowData?.id !== undefined
      ? `${payload.config.routes.admin}/collections/${collectionSlug}/${encodeURIComponent(String(rowData.id))}`
      : null)

  return href ? (
    <Link href={href} prefetch={false}>
      {content}
    </Link>
  ) : (
    content
  )
}
