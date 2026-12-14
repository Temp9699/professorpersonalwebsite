import { getTranslations } from 'next-intl/server'

import { BackLink } from '@/components/site/BackLink'
import { ItemList, ListItem } from '@/components/site/ItemList'
import { EmptyState } from '@/components/site/EmptyState'
import { PageHeader } from '@/components/site/PageHeader'
import { SectionHeading } from '@/components/site/SectionHeading'
import type { Locale } from '@/i18n/locales'
import { getGlobalLocalized } from '@/utilities/getGlobalLocalized'
import { getSectionsWithItems } from '@/utilities/getSectionsWithItems'
import { sectionItemView } from '@/utilities/itemFormat'
import { getPageTexts } from '@/utilities/pageMetadata'
import {
  creativeProjectEntryPath,
  publicationPath,
  researchProjectPath,
  researchProjectSectionSortOrder,
  type SectionPageKey,
  type TextPageKey,
} from '@/utilities/pages'

/**
 * Generic CV page: title + intro (Page Texts), then each non-empty section with its items.
 * Used by /education, /experience, /research, /consultancy, /publications, /awards (and by the
 * Creative Projects pages in T-012).
 */
export async function SectionPage({
  pageKey,
  locale,
  draft,
  backHref,
}: {
  pageKey: SectionPageKey & TextPageKey
  locale: Locale
  draft: boolean
  backHref?: string
}) {
  const [texts, groups, settings, t] = await Promise.all([
    getPageTexts(pageKey, locale, draft),
    getSectionsWithItems(pageKey, locale, draft),
    getGlobalLocalized('site-settings', locale, draft),
    getTranslations('Common'),
  ])
  const ctx = {
    locale,
    calendar: settings?.thaiCalendar ?? 'gregorian',
    since: (year: string) => t('since', { year }),
  }

  return (
    <>
      <PageHeader intro={texts.intro} title={texts.title} />
      {groups.length === 0 ? (
        <EmptyState message={t('comingSoon')} />
      ) : (
        <div className="max-w-content">
          {groups.map(({ section, items }) => (
            <section aria-labelledby={`section-${section.id}`} key={section.id}>
              <SectionHeading id={`section-${section.id}`}>{section.title ?? ''}</SectionHeading>
              <ItemList>
                {items.map((item) => {
                  const view = sectionItemView(item, ctx)
                  const href =
                    pageKey === 'publications' && item.kind === 'publication'
                      ? publicationPath(item.doc.id)
                      : pageKey === 'research' &&
                          section.sortOrder === researchProjectSectionSortOrder &&
                          item.kind === 'entry'
                        ? researchProjectPath(item.doc.id)
                        : (pageKey === 'literature' || pageKey === 'curating') &&
                            item.kind === 'entry'
                          ? creativeProjectEntryPath(pageKey, item.doc.id)
                          : view.href
                  return (
                    <ListItem
                      dateLine={view.dateLine}
                      href={href}
                      id={view.id}
                      key={`${item.kind}-${view.id}`}
                      meta={view.meta}
                      title={view.title}
                    />
                  )
                })}
              </ItemList>
            </section>
          ))}
        </div>
      )}
      {backHref && <BackLink className="mt-10" href={backHref} label={t('back')} />}
    </>
  )
}
