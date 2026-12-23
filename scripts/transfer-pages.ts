import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import { transferPages } from '../src/utilities/transferPages'

const payload = await getPayload({ config })
try {
  console.log('Created pages', await transferPages(payload))
} finally {
  await payload.destroy()
}
process.exit(0)
