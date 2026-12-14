import type { Metadata } from 'next'

import { cn } from '@/utilities/ui'
import { Noto_Sans, Noto_Sans_Thai, Tinos } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl'
import { draftMode } from 'next/headers'
import React from 'react'

import { AdminBar } from '@/components/AdminBar'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { SiteShell } from '@/components/site/SiteShell'
import { locales } from '@/i18n/locales'
import { resolveLocale, type LocaleParams } from '@/i18n/server'
import { Providers } from '@/providers'
import { InitTheme } from '@/providers/Theme/InitTheme'
import { getServerSideURL } from '@/utilities/getURL'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

import '../globals.css'

const tinos = Tinos({
  weight: '400',
  subsets: ['latin', 'latin-ext'],
  variable: '--font-tinos',
  display: 'swap',
})
const notoSans = Noto_Sans({
  weight: ['400', '500', '600'],
  subsets: ['latin', 'latin-ext'],
  variable: '--font-noto-sans',
  display: 'swap',
})
const notoSansThai = Noto_Sans_Thai({
  weight: ['300', '400', '500', '600'],
  subsets: ['thai', 'latin'],
  variable: '--font-noto-sans-thai',
  display: 'swap',
})

export const generateStaticParams = () => locales.map((locale) => ({ locale }))

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: LocaleParams
}) {
  const locale = await resolveLocale(params)
  const { isEnabled: draft } = await draftMode()

  return (
    <html
      className={cn(tinos.variable, notoSans.variable, notoSansThai.variable)}
      lang={locale}
      suppressHydrationWarning
    >
      <head>
        <InitTheme />
        <link href="/favicon.ico" rel="icon" sizes="32x32" />
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
      </head>
      <body>
        <NextIntlClientProvider>
          <Providers>
            <AdminBar adminBarProps={{ preview: draft }} />
            {draft && <LivePreviewListener />}
            <SiteShell draft={draft} locale={locale}>
              {children}
            </SiteShell>
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  openGraph: mergeOpenGraph(),
  twitter: {
    card: 'summary_large_image',
  },
}
