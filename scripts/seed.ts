/**
 * `npm run seed` — loads the real CV content (T-006). `npm run seed -- --reset` deletes the seeded
 * collections' documents first (users are never deleted). Run with `tsx` (`payload run` swallows
 * `--reset`) so `@/` imports resolve through tsconfig; `dotenv` loads `.env`.
 */
import 'dotenv/config'
import { getPayload } from 'payload'

import config from '../src/payload.config'
import { seed } from '../src/seed'

const main = async () => {
  const payload = await getPayload({ config })
  try {
    await seed(payload, { reset: process.argv.includes('--reset') })
  } finally {
    await payload.destroy()
  }
}

try {
  await main()
  process.exit(0)
} catch (error) {
  console.error(error)
  process.exit(1)
}
