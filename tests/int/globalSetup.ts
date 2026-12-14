/**
 * Runs once before the integration tests: drops the test schema so Payload's dev push rebuilds
 * it from the current config. A stale schema would make Drizzle ask interactive "rename column?"
 * questions and hang the run (ADR-021).
 */
import 'dotenv/config'
import { postgresAdapter, sql } from '@payloadcms/db-postgres'
import { buildConfig, getPayload } from 'payload'

export const TEST_SCHEMA = 'cms_test'

export default async function setup() {
  const payload = await getPayload({
    key: 'int-test-reset',
    config: buildConfig({
      db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URL }, push: false }),
      secret: 'int-test-reset',
      telemetry: false,
    }),
  })
  await payload.db.drizzle.execute(sql.raw(`DROP SCHEMA IF EXISTS "${TEST_SCHEMA}" CASCADE`))
  await payload.destroy()
}
