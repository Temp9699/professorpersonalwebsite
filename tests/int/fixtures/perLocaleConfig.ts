import { postgresAdapter } from '@payloadcms/db-postgres'
import { buildConfig, type CollectionConfig } from 'payload'

import { authenticatedOrPublished } from '@/access/authenticatedOrPublished'
import { i18n, localization } from '@/i18n/payload'

export const FIXTURE_COLLECTION = 'i18n-articles'

/**
 * Minimal Payload config for i18n integration tests: the REAL `localization` settings and the
 * project's drafts/access conventions, in its own Postgres schema so it never touches the
 * dev database tables.
 */
export const buildFixtureConfig = (schemaName: string) => {
  const Articles: CollectionConfig = {
    slug: FIXTURE_COLLECTION,
    access: { read: authenticatedOrPublished },
    fields: [
      { name: 'title', type: 'text', localized: true, required: true },
      { name: 'body', type: 'textarea', localized: true },
      { name: 'year', type: 'number' },
    ],
    versions: { drafts: { autosave: { interval: 100 } }, maxPerDoc: 50 },
  }

  return buildConfig({
    collections: [Articles],
    db: postgresAdapter({
      pool: { connectionString: process.env.DATABASE_URL },
      schemaName,
    }),
    i18n,
    localization,
    secret: process.env.PAYLOAD_SECRET || 'i18n-test-secret',
    telemetry: false,
  })
}
