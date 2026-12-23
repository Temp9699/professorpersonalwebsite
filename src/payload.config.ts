import { postgresAdapter } from '@payloadcms/db-postgres'
import sharp from 'sharp'
import path from 'path'
import { buildConfig, PayloadRequest, type Field } from 'payload'
import { fileURLToPath } from 'url'

import { Activities } from './collections/Activities'
import { WebsitePages, aboutFields } from './collections/WebsitePages'
import { Entries } from './collections/Entries'
import { Media } from './collections/Media'
import { Publications } from './collections/Publications'
import { Sections } from './collections/Sections'
import { Users } from './collections/Users'
import { Appearance } from './globals/Appearance'
import { Gallery } from './globals/Gallery'
import { HomePage } from './globals/HomePage'
import { HopefullyHope } from './globals/HopefullyHope'
import { PageTexts } from './globals/PageTexts'
import { Profile } from './globals/Profile'
import { SiteSettings } from './globals/SiteSettings'
import { plugins } from './plugins'
import { defaultLexical } from '@/fields/defaultLexical'
import { withLocalizedText } from '@/fields/currentValue'
import { getServerSideURL } from './utilities/getURL'
import { i18n, localization } from './i18n/payload'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    components: {
      views: { dashboard: { Component: '@/components/AdminWelcome' } },
      beforeNavLinks: ['@/components/AdminNav/Links'],
      Nav: '@/components/AdminNav',
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
    livePreview: {
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  // This config helps us configure global or default features that the other editors can inherit
  editor: defaultLexical,
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL,
    },
    // Integration tests run in their own Postgres schema (ADR-021); the site always uses `public`.
    ...(process.env.PAYLOAD_DB_SCHEMA ? { schemaName: process.env.PAYLOAD_DB_SCHEMA } : {}),
  }),
  endpoints: [
    {
      path: '/prepare-pages',
      method: 'post',
      handler: async (req) => {
        if (!req.user || req.headers.get('x-prepare-pages') !== 'yes')
          return new Response(null, { status: 403 })
        const { transferPages } = await import('./utilities/transferPages')
        const count = await transferPages(req.payload)
        return Response.json({ count })
      },
    },
  ],
  collections: [
    WebsitePages,
    withLocalizedText(Entries, 'entries'),
    withLocalizedText(Publications, 'publications'),
    withLocalizedText(Activities, 'activities'),
    withLocalizedText(Sections, 'sections'),
    withLocalizedText(Media, 'media'),
    Users,
  ],
  cors: [getServerSideURL()].filter(Boolean),
  globals: [
    {
      ...Profile,
      fields: Profile.fields.map((field) =>
        'name' in field && aboutFields.includes(field.name)
          ? ({ ...field, admin: { ...field.admin, hidden: true } } as Field)
          : field,
      ),
    } as typeof Profile,
    HomePage,
    PageTexts,
    Gallery,
    HopefullyHope,
    SiteSettings,
    Appearance,
  ],
  i18n,
  localization,
  plugins,
  secret: process.env.PAYLOAD_SECRET,
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        // Allow logged in users to execute this endpoint (default)
        if (req.user) return true

        const secret = process.env.CRON_SECRET
        if (!secret) return false

        // If there is no logged in user, then check
        // for the Vercel Cron secret to be present as an
        // Authorization header:
        const authHeader = req.headers.get('authorization')
        return authHeader === `Bearer ${secret}`
      },
    },
    tasks: [],
  },
})
