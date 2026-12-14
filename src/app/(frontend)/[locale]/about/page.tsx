import { draftMode } from 'next/headers'
import { getTranslations } from 'next-intl/server'

import { EmptyState, ItemList, ListItem, PageHeader, Portrait, SectionHeading } from '@/components/site'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { textLang } from '@/i18n/textLang'
import { getGlobalLocalized } from '@/utilities/getGlobalLocalized'
import { getPageTexts, pageMetadata } from '@/utilities/pageMetadata'

export const generateMetadata = ({ params }: { params: LocaleParams }) =>
  pageMetadata('about', params)

export default async function AboutPage({ params }: { params: LocaleParams }) {
  const locale = await resolveLocale(params)
  const { isEnabled: draft } = await draftMode()
  const [profile, texts, t, tc] = await Promise.all([
    getGlobalLocalized('profile', locale, draft),
    getPageTexts('about', locale, draft),
    getTranslations('About'),
    getTranslations('Common'),
  ])
  if (!profile) {
    return (
      <>
        <PageHeader title={texts.title} />
        <EmptyState message={tc('comingSoon')} />
      </>
    )
  }
  const biography = (profile.biography ?? []).filter((part) => part.heading || part.text)
  const contacts = profile.contacts ?? []

  return (
    <div className="grid gap-x-10 lg:grid-cols-[minmax(0,var(--container-content))_auto] lg:justify-between">
      <div>
        <PageHeader intro={texts.intro} title={texts.title} />
        <p className="type-name mt-3" lang={textLang(profile.name, locale)}>
          {profile.name}
        </p>
        {profile.roleLine && (
          <p className="type-body mt-3 max-w-content" lang={textLang(profile.roleLine, locale)}>
            {profile.roleLine}
          </p>
        )}
      </div>
      <Portrait
        className="mt-8 w-[130px] sm:w-[168px] lg:col-start-2 lg:row-start-1 lg:mt-0 lg:w-[168px]"
        image={profile.portrait}
        priority
        sizes="168px"
      />
      <div className="max-w-content lg:col-start-1">
        {biography.length > 0 && (
          <section aria-labelledby="biography">
            <SectionHeading id="biography">{t('biography')}</SectionHeading>
            <div className="flex flex-col gap-6 pt-4">
              {biography.map((part) => (
                <div key={part.id}>
                  {part.heading && (
                    <h3 className="type-item-title" lang={textLang(part.heading, locale)}>
                      {part.heading}
                    </h3>
                  )}
                  {part.text && (
                    <p
                      className="type-meta mt-1 whitespace-pre-line break-words"
                      lang={textLang(part.text, locale)}
                    >
                      {part.text}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
        {contacts.length > 0 && (
          <section aria-labelledby="contact">
            <SectionHeading id="contact">{t('contact')}</SectionHeading>
            <ItemList>
              {contacts.map((contact) => (
                <ListItem
                  href={contact.url}
                  key={contact.id}
                  meta={contact.value}
                  title={contact.label || contact.value}
                />
              ))}
            </ItemList>
          </section>
        )}
      </div>
    </div>
  )
}
