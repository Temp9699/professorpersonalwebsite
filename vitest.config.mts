import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['tests/int/**/*.int.spec.ts'],
    // The real Payload config runs in its own Postgres schema, rebuilt before every run (ADR-021).
    env: { PAYLOAD_DB_SCHEMA: 'cms_test' },
    globalSetup: ['./tests/int/globalSetup.ts'],
    // Test files share that schema; one Payload push at a time.
    fileParallelism: false,
    // next-intl imports `next/server` without an extension; let Vite resolve it (Node ESM can't).
    server: { deps: { inline: ['next-intl'] } },
  },
})
