import type { WebsitePage } from '@/payload-types'
import { downloadUrl } from '@/utilities/itemFormat'
import { profileView } from '@/utilities/profileView'
import { previewSession } from '@/utilities/previewSession'
import { getTranslations } from 'next-intl/server'

import {
  EmptyState,
  ItemList,
  ListItem,
  PageHeader,
  Portrait,
  SectionHeading,
} from '@/components/site'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { textLang } from '@/i18n/textLang'
import { websitePages } from '@/utilities/websitePages'
import { getPageTexts, pageMetadata } from '@/utilities/pageMetadata'

export const generateMetadata = ({ params }: { params: LocaleParams }) =>
  pageMetadata('about', params)

export default async function AboutPage({ params }: { params: LocaleParams }) {
  const locale = await resolveLocale(params)
  const { isEnabled: draft } = await previewSession()
  const [profile, texts, t, tc] = await Promise.all([
    profileView(locale, draft),
    getPageTexts('about', locale, draft),
    getTranslations('About'),
    getTranslations('Common'),
  ])
  const pages = await websitePages(locale, draft)
  const about = pages ? pages.get('about') : profile
  if (!profile) {
    return (
      <>
        <PageHeader {...texts} />
        <EmptyState message={tc('comingSoon')} />
      </>
    )
  }
  const biography = (about?.biography ?? []).filter((part) => part.heading || part.text)
  const contacts: NonNullable<WebsitePage['contacts']> = about?.contacts ?? []

  return (
    <div className="grid gap-x-10 lg:grid-cols-[minmax(0,var(--container-content))_auto] lg:justify-between">
      <div>
        <PageHeader {...texts} />
        <p className="type-name mt-3" lang={textLang(profile.name, locale)}>
          {profile.name}
        </p>
        {about?.roleLine && (
          <p className="type-body mt-3 max-w-content" lang={textLang(about?.roleLine, locale)}>
            {about?.roleLine}
          </p>
        )}
      </div>
      <Portrait
        className="mt-8 w-portrait-about lg:col-start-2 lg:row-start-1 lg:-mt-4"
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
                      className="type-body mt-1 whitespace-pre-line break-words"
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
                  key={contact.id}
                  id={'contact-' + contact.id}
                  href={contact.link}
                  file={downloadUrl(contact.attachment)}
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
