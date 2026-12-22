'use client'
import {
  useDocumentInfo,
  useFormFields,
  useField,
  useLocale,
  useTranslation,
  useLivePreviewContext,
} from '@payloadcms/ui'
import { useEffect, useState } from 'react'
import type { Section } from '@/payload-types'
import {
  pagePath,
  pageLabels,
  activityPath,
  publicationPath,
  entryDetailPath,
} from '@/utilities/pages'
import { localizePath } from '@/i18n/paths'
import type { Locale } from '@/i18n/locales'

export default function EntryPreview() {
  const { id, collectionSlug } = useDocumentInfo()
  const { url, setURL } = useLivePreviewContext()
  const { code } = useLocale()
  const lang = useTranslation().i18n.language === 'th' ? 'th' : 'en'
  const th = lang === 'th'
  const { value: section, setValue } = useField<number>({ path: 'section' })
  const { setValue: setType } = useField({ path: 'entryType' })
  const slug = useFormFields(([fields]) => fields.slug?.value as string)
  const [owner, setOwner] = useState<Section>()
  const [list, setList] = useState(false)
  useEffect(() => {
    if (!section && collectionSlug === 'entries') {
      const initial = Number(new URLSearchParams(location.search).get('section'))
      if (initial) setValue(initial)
    }
  }, [collectionSlug, section, setValue])
  useEffect(() => {
    if (!section) return
    const controller = new AbortController()
    fetch('/api/sections/' + section + '?depth=0', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((doc) => {
        if (!doc) return
        setOwner(doc)
        if (collectionSlug === 'entries')
          setType(entryDetailPath(doc, 1) && doc.page === 'research' ? 'project' : doc.page, true)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [section, setType, collectionSlug])
  const publication = collectionSlug === 'publications'
  const activity = collectionSlug === 'activities'
  const page = publication
    ? 'publications'
    : activity
      ? 'consultancy'
      : owner?.id === section
        ? owner?.page
        : undefined
  const kind = publication ? 'publication' : activity ? 'activity' : 'entry'
  const detail = !id
    ? null
    : publication
      ? publicationPath(id)
      : activity
        ? slug && activityPath(slug)
        : owner && entryDetailPath(owner, id)
  const path = detail && !list ? detail : page && pagePath(page)
  useEffect(() => {
    if (!url || typeof url !== 'string' || !path || !id) return
    const next = new URL(url, location.origin)
    if (next.pathname !== '/next/preview') return
    next.searchParams.set('path', localizePath(code as Locale, path))
    next.searchParams.set('record', collectionSlug + '-' + id)
    if (page && path === pagePath(page)) next.searchParams.set('row', 'item-' + kind + '-' + id)
    else next.searchParams.delete('row')
    if (next.href !== url) setURL(next.href)
  }, [url, path, id, code, kind, page, setURL, collectionSlug])
  return (
    <div style={{ marginBlock: '1rem' }}>
      {page && <strong>{pageLabels[page][lang]} </strong>}
      {detail && (
        <button type="button" onClick={() => setList(!list)}>
          {list ? (th ? 'ดูหน้าเต็ม' : 'Preview full page') : th ? 'ดูในรายการ' : 'Preview listing'}
        </button>
      )}
      <p>
        {th
          ? 'อาจแสดงในผลงานเด่นด้วย การยกเลิกเผยแพร่หรือย้ายไปถังขยะจะซ่อนทั้งสองภาษา'
          : 'May also appear in Selected Work. Unpublishing or moving to Trash hides both languages everywhere.'}
      </p>
    </div>
  )
}
