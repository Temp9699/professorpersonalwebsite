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
  test('activity Back returns to Consultancy & Public Lectures', async ({ page }) => {
    await page.goto(`${BASE}/th/activities/safe-city-innovator`)
    await page.getByRole('link', { name: 'Back', exact: true }).click()
    await expect(page).toHaveURL(`${BASE}/th/consultancy`)
  })

  test('Selected Projects rows open content-coming-soon pages', async ({ page }) => {
    await page.goto(`${BASE}/th/research`)
    const section = page
      .locator('section')
      .filter({ has: page.getByRole('heading', { name: 'Selected Projects' }) })
    const project = section.getByRole('link').first()
    await expect(project).toHaveAttribute('href', /^\/th\/research\/projects\/\d+/)
    await project.click()
    await expect(page).toHaveURL(/\/th\/research\/projects\/\d+/)
    await expect(page.getByText('Content coming soon')).toBeVisible()
  })

  test('publication rows open individual content-coming-soon pages', async ({ page }) => {
    await page.goto(`${BASE}/th/publications`)
    const publication = page.locator('section').first().getByRole('link').first()
    await expect(publication).toHaveAttribute('href', /^\/th\/publications\/\d+/)
    await publication.click()
    await expect(page).toHaveURL(/\/th\/publications\/\d+/)
    await expect(page.getByText('Content coming soon')).toBeVisible()
  })

  test('Literature and Curating entries open detail pages and return to Creative Projects', async ({
    page,
  }) => {
    for (const pageKey of ['literature', 'curating']) {
      await page.goto(`${BASE}/th/creative-projects/${pageKey}`)
      const entry = page.locator('section').first().getByRole('link').first()
      await expect(entry).toHaveAttribute(
        'href',
        new RegExp(`^/th/creative-projects/${pageKey}/\\d+`),
      )
      await entry.click()
      await expect(page).toHaveURL(
        new RegExp(`/th/creative-projects/${pageKey}/\\d+`),
      )
      await expect(page.getByText('Content coming soon')).toBeVisible()
      await page.getByRole('link', { name: 'Back', exact: true }).click()
      await expect(page).toHaveURL(`${BASE}/th/creative-projects/${pageKey}`)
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

  test('Home Selected Work links to individual detail pages', async ({ page }) => {
    await page.goto(`${BASE}/th`)
    const selected = page.locator('section').filter({
      has: page.getByRole('heading', { name: 'Selected Work' }),
    })
    const hrefs = await selected.getByRole('link').evaluateAll((links) =>
      links.map((link) => link.getAttribute('href')),
    )
    expect(hrefs).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/^\/th\/publications\/\d+$/),
        expect.stringMatching(/^\/th\/research\/projects\/\d+$/),
        expect.stringMatching(/^\/th\/creative-projects\/literature\/\d+$/),
      ]),
    )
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
