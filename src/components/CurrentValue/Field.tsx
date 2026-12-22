import { cache } from 'react'
import type {
  EmailFieldServerProps,
  DataFromGlobalSlug,
  PayloadRequest,
  TextareaFieldServerProps,
  TextFieldServerProps,
  UploadFieldServerProps,
} from 'payload'
import type { CurrentValueSource } from '@/fields/currentValue'
import { isLocale, type Locale } from '@/i18n/locales'
import { localizedQuery, visitorText } from '@/i18n/query'
import en from '@/i18n/messages/en.json'
import th from '@/i18n/messages/th.json'
import type { HomePage, Publication } from '@/payload-types'
import { publicationHref, selectedWorkMeta } from '@/utilities/itemFormat'
import { pageLabels, type TextPageKey } from '@/utilities/pages'
import CurrentInput from './Input'

const siteMessages = { en, th }
const readPublished = cache(
  async (req: PayloadRequest, slug: 'home-page' | 'profile', locale: Locale) => {
    const doc = await req.payload.findGlobal({
      slug,
      ...localizedQuery(locale, false),
      depth: 0,
    })
    return visitorText(doc, locale)
  },
)

async function publishedGlobal<S extends 'home-page' | 'profile'>(
  req: PayloadRequest,
  slug: S,
  locale: Locale,
) {
  return (await readPublished(req, slug, locale)) as DataFromGlobalSlug<S>
}

const readEditorValues = cache(
  async (req: PayloadRequest, source: CurrentValueSource, id: number | string | undefined) => {
    const options = {
      req,
      locale: 'th' as const,
      fallbackLocale: 'en' as const,
      depth: 0,
      overrideAccess: false,
    }
    if (source === 'home-page' || source === 'site-settings')
      return req.payload.findGlobal({ ...options, slug: source, draft: source === 'home-page' })
    if (id)
      return req.payload.findByID({
        ...options,
        collection: source,
        id,
        draft: source !== 'media' && source !== 'sections',
        disableErrors: true,
      })
  },
)

type Props = (
  TextFieldServerProps | TextareaFieldServerProps | EmailFieldServerProps | UploadFieldServerProps
) & { source: CurrentValueSource; path: string }

export default async function CurrentValueField(props: Props) {
  const { clientField, data, field, id, path, readOnly, req, siblingData, source } = props
  const locale = isLocale(req.locale) ? req.locale : 'th'
  const name = field.name
  let inherited: unknown
  if (locale === 'th' && field.localized && !siblingData[name]) {
    const doc = await readEditorValues(req, source, id)
    if (doc) {
      const record: Record<string, unknown> = { ...doc }
      const array = record[path.split('.')[0]]
      const row =
        Array.isArray(array) && siblingData.id
          ? array.find((item) => item.id === siblingData.id)
          : undefined
      inherited = row ? row[name] : record[name]
    }
  }

  if (source === 'home-page') {
    if (name === 'workTitle') inherited ||= siteMessages[locale].Home.selectedWork
    if (name === 'recentTitle') inherited ||= siteMessages[locale].Home.recentActivity
    if (['name', 'honorific', 'affiliation', 'tagline', 'portrait'].includes(name)) {
      const profile = await publishedGlobal(req, 'profile', locale)
      inherited ||= profile[name as 'name' | 'honorific' | 'affiliation' | 'tagline' | 'portrait']
    }
    if (name === 'label' && !inherited) {
      const work = siblingData.item as NonNullable<HomePage['selectedWork']>[number]['item']
      if (work && typeof work.value === 'number') {
        const doc = await req.payload.findByID({
          collection: work.relationTo,
          id: work.value,
          depth: 0,
          disableErrors: true,
          ...localizedQuery(locale, false),
        })
        if (doc?.title) {
          const kind =
            work.relationTo === 'publications'
              ? 'publication'
              : work.relationTo === 'entries'
                ? 'entry'
                : 'activity'
          inherited = selectedWorkMeta(
            { kind, doc: visitorText(doc, locale), label: null } as Parameters<
              typeof selectedWorkMeta
            >[0],
            siteMessages[locale].Home.kind,
          )
        }
      }
    }
  }

  if (source === 'website-pages') {
    const defaultTitle = pageLabels[data.page as TextPageKey]?.en
    if (path === 'title') inherited ||= defaultTitle
    if (path === 'menuLabel') {
      // An inherited English menu label takes precedence over the heading on a Thai page.
      const thaiPage = locale === 'th' ? await readEditorValues(req, source, id) : undefined
      const thaiTitle = thaiPage && 'title' in thaiPage ? thaiPage.title : undefined
      return (
        <CurrentInput
          field={clientField}
          path={path}
          readOnly={readOnly}
          inherited={typeof inherited === 'string' ? inherited : thaiTitle || defaultTitle}
          inheritFrom={inherited ? undefined : 'title'}
        />
      )
    }
  }

  if (source === 'site-settings' && !inherited) {
    const profile = await publishedGlobal(req, 'profile', locale)
    const home = await publishedGlobal(req, 'home-page', locale)
    if (name === 'footerEmail') inherited = profile.footerEmail
    if (name === 'ogImage') inherited = home.portrait || profile.portrait
    if (name === 'siteTitle') inherited = home.name || profile.name
    if (name === 'siteDescription') inherited = home.tagline || profile.tagline
  }

  if (source === 'publications' && name === 'url')
    inherited = publicationHref({ doi: data.doi, url: null } as Pick<Publication, 'doi' | 'url'>)

  return (
    <CurrentInput
      field={clientField}
      path={path}
      readOnly={readOnly}
      inherited={
        typeof inherited === 'string' || typeof inherited === 'number' ? inherited : undefined
      }
    />
  )
}
