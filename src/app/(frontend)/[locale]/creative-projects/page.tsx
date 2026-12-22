import { previewSession } from '@/utilities/previewSession'
import { getTranslations } from 'next-intl/server'

import { EmptyState, ItemList, ListItem, PageHeader, SectionHeading } from '@/components/site'
import { Link } from '@/i18n/navigation'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { textLang } from '@/i18n/textLang'
import { getGlobalLocalized } from '@/utilities/getGlobalLocalized'
import { getSectionsWithItems } from '@/utilities/getSectionsWithItems'
import { sectionItemView } from '@/utilities/itemFormat'
import { getPageTexts, pageMetadata } from '@/utilities/pageMetadata'
import { creativeProjectEntryPath, pagePath } from '@/utilities/pages'

/** How many items each sub-section previews. */
const PREVIEW_COUNT = 3

export const generateMetadata = ({ params }: { params: LocaleParams }) =>
  pageMetadata('creative-projects', params)

export default async function CreativeProjectsPage({ params }: { params: LocaleParams }) {
  const locale = await resolveLocale(params)
  const { isEnabled: draft } = await previewSession()
  const [texts, literatureTexts, curatingTexts, literature, curating, settings, t, tc] =
    await Promise.all([
      getPageTexts('creative-projects', locale, draft),
      getPageTexts('literature', locale, draft),
      getPageTexts('curating', locale, draft),
      getSectionsWithItems('literature', locale, draft),
      getSectionsWithItems('curating', locale, draft),
      getGlobalLocalized('site-settings', locale, draft),
      getTranslations('CreativeProjects'),
      getTranslations('Common'),
    ])
  const ctx = {
    locale,
    calendar: settings?.thaiCalendar ?? 'gregorian',
    since: (year: string) => tc('since', { year }),
  }

  const blocks = [
    { key: 'literature' as const, title: literatureTexts.title, groups: literature },
    { key: 'curating' as const, title: curatingTexts.title, groups: curating },
  ]

  return (
    <>
      <PageHeader {...texts} />
      <div className="max-w-content">
        {blocks.map(({ key, title, groups }) => {
          const items = groups.flatMap((group) => group.items).slice(0, PREVIEW_COUNT)
          return (
            <section aria-labelledby={`block-${key}`} key={key}>
              <SectionHeading id={`block-${key}`}>{title}</SectionHeading>
              {items.length === 0 ? (
                <EmptyState message={tc('comingSoon')} />
              ) : (
                <>
                  <ItemList>
                    {items.map((item) => {
                      const view = sectionItemView(item, ctx)
                      const href =
                        item.kind === 'entry'
                          ? creativeProjectEntryPath(key, item.doc.id)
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
                  <p className="type-nav mt-6">
                    <Link
                      className="inline-flex gap-2 text-ink hover:underline"
                      href={pagePath(key)}
                    >
                      <span lang={textLang(t('viewAll'), locale)}>{t('viewAll')}</span>
                      <span aria-hidden="true">→</span>
                      <span className="sr-only">{title}</span>
                    </Link>
                  </p>
                </>
              )}
            </section>
          )
        })}
      </div>
    </>
  )
}
