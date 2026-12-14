import { test, expect } from '@playwright/test'

const BASE = 'http://localhost:3000'

test.describe('Locale routing (T-001)', () => {
  test('/ redirects to Thai by default and sets <html lang>', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'th-TH' })
    const page = await context.newPage()
    await page.goto(BASE)
    await expect(page).toHaveURL(`${BASE}/th`)
    await expect(page.locator('html')).toHaveAttribute('lang', 'th')
    await context.close()
  })

  test('/ follows Accept-Language (en)', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'en-US' })
    const page = await context.newPage()
    await page.goto(BASE)
    await expect(page).toHaveURL(`${BASE}/en`)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await context.close()
  })

  test('language switcher keeps the current path and is remembered', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'th-TH' })
    const page = await context.newPage()
    await page.goto(`${BASE}/th/some/path`)
    await page.locator('a[hreflang="en"]').click()
    await expect(page).toHaveURL(`${BASE}/en/some/path`)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')

    // The NEXT_LOCALE cookie now wins over the Thai browser language.
    await page.goto(BASE)
    await expect(page).toHaveURL(`${BASE}/en`)
    await context.close()
  })
})
