import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

test.describe('Admin Panel', () => {
  test.setTimeout(90000)
  let page: Page

  test.beforeAll(async ({ browser }) => {
    await seedTestUser()

    const context = await browser.newContext({ baseURL: process.env.NEXT_PUBLIC_SERVER_URL })
    page = await context.newPage()

    await login({ page, user: testUser })
  })

  test.afterAll(async () => {
    await page?.context().close()
    await cleanupTestUser()
  })

  test('can navigate to dashboard', async () => {
    await page.goto('/admin')
    await expect(page).toHaveURL('/admin')
    const dashboardArtifact = page.locator('span[title="Dashboard"]').first()
    await expect(dashboardArtifact).toBeVisible()
  })

  test('can navigate to list view', async () => {
    await page.goto('/admin/collections/users')
    await expect(page).toHaveURL((url) => url.pathname === '/admin/collections/users')
    const listViewArtifact = page.locator('h1', { hasText: 'Users' }).first()
    await expect(listViewArtifact).toBeVisible()
  })

  test('can navigate to edit view', async () => {
    await page.goto('/admin/collections/users/create')
    await expect(page).toHaveURL(/\/admin\/collections\/users\/[a-zA-Z0-9-_]+/)
    const editViewArtifact = page.locator('#field-email')
    await expect(editViewArtifact).toBeVisible()
  })

  test('three work areas open fixed pages and live preview in the editing language', async () => {
    await page.goto('/admin')
    await expect(page.locator('.workspace h2')).toHaveText([
      'Entries',
      'Website Pages',
      'Site Settings',
    ])
    await expect(page.locator('#pages .card a')).toHaveCount(13)
    await page.locator('#pages').getByRole('link', { name: 'About Me' }).click()
    await expect(page.locator('iframe').first()).toBeVisible()
    await expect
      .poll(() =>
        page
          .frames()
          .map((f) => new URL(f.url() || 'about:blank').pathname)
          .join(' '),
      )
      .toContain('/th/about')
    await page.goto(page.url().split('?')[0] + '?locale=en')
    await expect
      .poll(() =>
        page
          .frames()
          .map((f) => f.url())
          .join(' '),
      )
      .toContain('/en/about?edit=website-pages-')
    const original = await page.locator('#field-intro').inputValue()
    await page.locator('#field-intro').fill('Draft check for the About editor')
    await expect(
      page.frameLocator('iframe').first().getByText('Draft check for the About editor'),
    ).toBeVisible()
    const visitor = await page
      .context()
      .browser()!
      .newPage({ baseURL: process.env.NEXT_PUBLIC_SERVER_URL })
    await visitor.goto('/en/about')
    await expect(visitor.locator('main')).not.toContainText('Draft check for the About editor')
    await visitor.close()
    await page.locator('#field-intro').fill(original)
    await expect(
      page.frameLocator('iframe').first().getByText('Draft check for the About editor'),
    ).toHaveCount(0)
  })
  test('publication opens the outlined row with independent file and link fields', async () => {
    const { docs } = await (await page.request.get('/api/publications?limit=1&depth=0')).json()
    const id = docs[0].id
    await page.goto('/admin/collections/publications/' + id + '?locale=en')
    await expect(
      page
        .frameLocator('iframe')
        .first()
        .locator('#item-publication-' + id + ':target'),
    ).toBeVisible()
    await expect(page.locator('#field-url')).toBeVisible()
    await expect(page.getByText('File upload (optional)', { exact: true }).first()).toBeVisible()
  })
  test('a published degree has independent link and file actions and private draft media', async ({
    browser,
  }) => {
    const visitor = await browser.newPage({ baseURL: process.env.NEXT_PUBLIC_SERVER_URL })
    const api = page.request
    const { docs } = await (
      await api.get('/api/sections?where[page][equals]=education&limit=1')
    ).json()
    await visitor.setContent('<h1>Sample research paper</h1>')
    const uploaded = await api.post('/api/media?locale=en', {
      multipart: {
        _payload: JSON.stringify({ alt: 'Example research paper' }),
        file: {
          name: 'test-paper-' + Date.now() + '.pdf',
          mimeType: 'application/pdf',
          buffer: await visitor.pdf(),
        },
      },
    })
    expect(uploaded.ok()).toBeTruthy()
    const { doc: file } = await uploaded.json()
    const created = await api.post('/api/entries?locale=en&draft=true', {
      data: {
        title: 'Test bilingual degree',
        section: docs[0].id,
        startYear: 2021,
        link: 'https://example.org/paper',
        attachment: file.id,
        _status: 'draft',
      },
    })
    const { doc } = await created.json()
    try {
      expect((await visitor.request.get(file.url)).ok()).toBeFalsy()
      expect((await api.delete('/api/media/' + file.id)).ok()).toBeFalsy()
      expect(
        (
          await api.patch('/api/entries/' + doc.id + '?locale=en', {
            data: {
              title: 'Test bilingual degree',
              section: docs[0].id,
              startYear: 2021,
              link: 'https://example.org/paper',
              attachment: file.id,
              _status: 'published',
            },
          })
        ).ok(),
      ).toBeTruthy()
      const live = await visitor.request.get('/api/entries/' + doc.id + '?locale=en&depth=0')
      expect((await live.json()).link).toBe('https://example.org/paper')
      await visitor.goto('/en/education')
      const row = visitor.locator('#item-entry-' + doc.id)
      await expect(row.locator('a[target="_blank"]')).toHaveAttribute(
        'href',
        'https://example.org/paper',
      )
      await expect(row.locator('a[download]')).toHaveAttribute('href', file.url)
      expect((await visitor.request.get(file.url)).ok()).toBeTruthy()
      expect((await api.delete('/api/media/' + file.id)).ok()).toBeFalsy()
    } finally {
      await visitor.close()
      await api.delete('/api/entries/' + doc.id)
      await api.delete('/api/media/' + file.id)
    }
  })
  test('publishing appearance refreshes both languages on a fresh visit', async ({ browser }) => {
    const visitor = await browser.newPage({ baseURL: process.env.NEXT_PUBLIC_SERVER_URL })
    const publish = async (heading: number) => {
      const result = await page.request.post('/api/globals/appearance?locale=en', {
        data: { heading, _status: 'published' },
      })
      expect(result.ok()).toBeTruthy()
    }
    const original = await (await page.request.get('/api/globals/appearance?locale=en')).json()
    try {
      await publish(113)
      for (const path of ['/en/about', '/th/research']) {
        await visitor.goto(path)
        await expect(visitor.locator('html')).toHaveAttribute('style', /--scale-heading:\s*1\.13/)
      }
    } finally {
      await publish(original.heading ?? 100)
      await visitor.close()
    }
    const restored = await browser.newPage({ baseURL: process.env.NEXT_PUBLIC_SERVER_URL })
    try {
      for (const path of ['/en/about', '/th/about', '/th/research']) {
        await restored.goto(path)
        await expect(restored.locator('html')).not.toHaveAttribute(
          'style',
          /--scale-heading:\s*1\.13/,
        )
      }
    } finally {
      await restored.close()
    }
  })
  test('appearance has samples and a phone preview toggle', async () => {
    await page.goto('/admin/globals/appearance?locale=en')
    await expect(page.getByRole('button', { name: 'Reset to defaults in draft' })).toBeVisible()
    await expect
      .poll(() =>
        page
          .frames()
          .map((f) => f.url())
          .join(' '),
      )
      .toContain('/en/about?edit=appearance')
    const hex = page.getByLabel('Page heading HEX', { exact: true })
    await hex.fill('#ffffff')
    await expect(page.getByText(/Low contrast/).first()).toBeVisible()
    await page.getByRole('button', { name: 'Reset to defaults in draft' }).click()
    await expect(hex).toHaveValue('#25394c')
    await page.setViewportSize({ width: 390, height: 810 })
    await page.locator('#live-preview-toggler').click()
    await expect(page.locator('#field-heading')).toBeVisible()
    await page.setViewportSize({ width: 1400, height: 900 })
  })
})
