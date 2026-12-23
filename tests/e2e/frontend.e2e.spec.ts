import { test, expect } from '@playwright/test'

const BASE = process.env.NEXT_PUBLIC_SERVER_URL!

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
    const consoleErrors: string[] = []
    page.on('console', (message) => {
      if (
        message.type() === 'error' &&
        message.text().includes('Encountered a script tag while rendering React component')
      ) {
        consoleErrors.push(message.text())
      }
    })

    await page.goto(`${BASE}/th/some/path`)
    await page.locator('a[hreflang="en"]').click()
    await expect(page).toHaveURL(`${BASE}/en/some/path`)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    expect(consoleErrors).toEqual([])

    // The NEXT_LOCALE cookie now wins over the Thai browser language.
    await page.goto(BASE)
    await expect(page).toHaveURL(`${BASE}/en`)
    await context.close()
  })
})

test.describe('Requested frontend follow-ups', () => {
  test('activity bookmarks resolve to Consultancy', async ({ page }) => {
    await page.goto(BASE + '/th/activities/safe-city-innovator')
    await expect(page).toHaveURL(/consultancy#item-activity-/)
  })
  for (const route of [
    'research',
    'publications',
    'creative-projects/literature',
    'creative-projects/curating',
    'education',
  ]) {
    test(route + ' uses only attached links and downloads', async ({ page }) => {
      await page.goto(BASE + '/th/' + route)
      const rows = page.locator('main li[id^=item-]')
      await expect(rows.first()).toBeVisible()
      await expect(rows.locator('a:not([download]):not([target="_blank"])')).toHaveCount(0)
      await expect(rows.locator('a[href*=\"/publications/\"]')).toHaveCount(0)
    })
  }
  test('English pages do not display Thai content', async ({ page }) => {
    for (const route of [
      '',
      'about',
      'publications',
      'creative-projects/literature',
      'consultancy',
      'research',
    ]) {
      await page.goto(BASE + '/en/' + route)
      await expect(page.locator('main')).not.toContainText(/[\u0e00-\u0e7f]/)
    }
  })
  test('Literature page Back returns to Creative Projects', async ({ page }) => {
    await page.goto(`${BASE}/th/creative-projects/literature`)
    await page.getByRole('link', { name: 'Back', exact: true }).click()
    await expect(page).toHaveURL(`${BASE}/th/creative-projects`)
  })

  test('Curating page Back returns to Creative Projects', async ({ page }) => {
    await page.goto(`${BASE}/th/creative-projects/curating`)
    await page.getByRole('link', { name: 'Back', exact: true }).click()
    await expect(page).toHaveURL(`${BASE}/th/creative-projects`)
  })

  test('About contact rows are plain text', async ({ page }) => {
    await page.goto(`${BASE}/th/about`)
    const contact = page.locator('section[aria-labelledby="contact"]')
    await expect(contact.getByRole('link')).toHaveCount(0)
  })

  test('Creative Projects sub-pages are absent from the desktop nav', async ({ page }) => {
    await page.goto(`${BASE}/th`)
    const nav = page.locator('aside nav')
    await expect(nav.getByRole('link', { name: 'Literature', exact: true })).toHaveCount(0)
    await expect(nav.getByRole('link', { name: 'Curating', exact: true })).toHaveCount(0)
  })

  test('Selected Work opens the corresponding entry on its page in both languages', async ({
    page,
  }) => {
    for (const locale of ['th', 'en']) {
      await page.goto(BASE + '/' + locale)
      const selected = page.locator('section[aria-labelledby="selected-work"]')
      const links = selected.locator('a:not([download])')
      await expect(links).toHaveCount(await selected.locator('li').count())
      expect(await links.count()).toBeGreaterThan(0)
      const destinations = await links.evaluateAll((nodes) =>
        nodes.map((node) => (node as HTMLAnchorElement).getAttribute('href')!),
      )
      for (const href of destinations) {
        expect(href).toMatch(new RegExp('^/' + locale + '/.+#item-'))
        await page.goto(BASE + href)
        await expect(page.locator('li:target')).toBeVisible()
      }
    }
  })
  test('Awards & Honors uses the Awarded Literature heading', async ({ page }) => {
    await page.goto(`${BASE}/th/awards`)
    await expect(page.getByRole('heading', { name: 'Awarded Literature' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Literature', exact: true })).toHaveCount(0)
  })

  test('mobile Contents drawer slides in and out', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 375, height: 812 } })
    const page = await context.newPage()
    await page.goto(`${BASE}/th`)
    await page.getByRole('button', { name: 'Contents' }).click()
    const panel = page.locator('#mobile-nav-panel')
    await expect(panel).toHaveAttribute('aria-modal', 'true')
    await expect(panel).not.toHaveAttribute('inert')
    await expect(panel).toHaveClass(/translate-x-0/)
    await expect(panel).toHaveClass(/transition-transform/)
    await panel.getByRole('button', { name: 'ปิดเมนู' }).click()
    await expect(panel).toHaveAttribute('inert', '')
    await expect(panel).toHaveClass(/-translate-x-full/)
    await context.close()
  })
})
