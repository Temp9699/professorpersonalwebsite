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
    await expect(page.locator('#entries .card').first().getByRole('link').first()).toHaveText(
      'All Entries',
    )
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

  test('website editors show inherited values without saving overrides', async () => {
    const api = page.request
    const global = async (slug: string, draft = false) =>
      (
        await api.get(`/api/globals/${slug}?locale=en&fallback-locale=none&depth=0&draft=${draft}`)
      ).json()
    const profile = await global('profile')
    const home = await global('home-page', true)
    const settings = await global('site-settings')

    await page.goto('/admin/globals/home-page?locale=en')
    await expect(page.locator('#field-honorific')).toHaveValue(home.honorific || profile.honorific)
    await expect(page.locator('#field-affiliation')).toHaveCount(0)
    await expect(page.locator('#field-nameSize')).toHaveValue(
      String(Math.round((home.nameSize ?? 100) * 62) / 100),
    )
    await expect(page.locator('#field-name')).toHaveValue(home.name || profile.name)
    await expect(page.locator('#field-tagline')).toHaveValue(home.tagline || profile.tagline)
    await expect(page.locator('#field-workTitle')).toHaveValue(home.workTitle || 'Selected Work')
    await expect(page.locator('#field-recentTitle')).toHaveValue(
      home.recentTitle || 'Recent Activity',
    )
    const portrait = await (await api.get(`/api/media/${home.portrait || profile.portrait}`)).json()
    await expect(page.getByRole('link', { name: portrait.filename, exact: true })).toBeVisible()
    if (!home.portrait) {
      await page.getByRole('button', { name: 'Choose a different image' }).click()
      await expect(page.getByRole('button', { name: 'Keep the inherited image' })).toBeVisible()
      await page.getByRole('button', { name: 'Keep the inherited image' }).click()
      await expect(page.getByRole('link', { name: portrait.filename, exact: true })).toBeVisible()
    }

    const heading = page.locator('#field-workTitle')
    const newTitle = 'Work selected for the site'
    try {
      await heading.fill(newTitle)
      await expect.poll(async () => (await global('home-page', true)).workTitle).toBe(newTitle)
      expect((await global('home-page', true)).honorific ?? null).toBe(home.honorific ?? null)
      expect((await global('home-page')).workTitle ?? null).not.toBe(newTitle)
    } finally {
      await heading.fill(home.workTitle || '')
      await expect
        .poll(async () => (await global('home-page', true)).workTitle || '')
        .toBe(home.workTitle || '')
    }

    const { docs: pages } = await (
      await api.get('/api/website-pages?where[page][equals]=about&locale=en&draft=true&depth=0')
    ).json()
    const about = pages[0]
    await page.goto(`/admin/collections/website-pages/${about.id}?locale=en`)
    await expect(page.locator('#field-title')).toHaveValue(about.title || 'About Me')
    await expect(page.locator('#field-menuLabel')).toHaveValue(
      about.menuLabel || about.title || 'About Me',
    )

    await page.goto('/admin/globals/site-settings?locale=en')
    await expect(page.locator('#field-footerEmail')).toHaveValue(
      settings.footerEmail ?? profile.footerEmail ?? '',
    )
    await expect(page.locator('#field-siteTitle')).toHaveValue(
      settings.siteTitle || home.name || profile.name,
    )
  })

  test('a Thai page body starts with the English content it inherits', async () => {
    const api = page.request
    const { docs: pages } = await (
      await api.get('/api/website-pages?where[page][equals]=gallery&locale=en&draft=true&depth=0')
    ).json()
    const gallery = pages[0]
    const document = `/api/website-pages/${gallery.id}`
    const thaiBefore = await (
      await api.get(document + '?locale=th&fallback-locale=none&draft=true&depth=0')
    ).json()
    const text = 'Gallery text inherited from English'
    const body = {
      root: {
        type: 'root',
        direction: null,
        format: '',
        indent: 0,
        version: 1,
        children: [
          {
            type: 'paragraph',
            direction: null,
            format: '',
            indent: 0,
            version: 1,
            children: [
              { type: 'text', text, mode: 'normal', format: 0, style: '', detail: 0, version: 1 },
            ],
          },
        ],
      },
    }
    try {
      expect(
        (await api.patch(document + '?locale=en&draft=true', { data: { body } })).ok(),
      ).toBeTruthy()
      expect(
        (await api.patch(document + '?locale=th&draft=true', { data: { body: null } })).ok(),
      ).toBeTruthy()
      const inherited = await (
        await api.get(document + '?locale=th&fallback-locale=en&draft=true&depth=0')
      ).json()
      expect(JSON.stringify(inherited.body)).toContain(text)
      await page.goto(`/admin/collections/website-pages/${gallery.id}?locale=th`)
      const editor = page.locator('[data-field-path="body"] [contenteditable="true"]')
      await expect(page.locator('#field-photos')).not.toBeVisible()
      await expect(editor).toHaveText(text)
      await editor.click()
      // Opening the editor and focusing the inherited body does not write a translation.
      const current = await (
        await api.get(document + '?locale=th&fallback-locale=none&draft=true&depth=0')
      ).json()
      expect(current.body ?? null).toBeNull()
      await editor.press('End')
      await editor.pressSequentially(' updated')
      await expect
        .poll(async () => {
          const draft = await api.get(
            document + '?locale=th&fallback-locale=none&draft=true&depth=0',
          )
          return JSON.stringify((await draft.json()).body)
        })
        .toContain(text + ' updated')
    } finally {
      await api.patch(document + '?locale=th&draft=true', {
        data: { body: thaiBefore.body ?? null },
      })
      await api.patch(document + '?locale=en&draft=true', { data: { body: gallery.body ?? null } })
    }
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
      await page.goto(`/admin/collections/entries/${doc.id}?locale=th`)
      await expect(page.locator('#field-title')).toHaveValue('Test bilingual degree')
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
  test('appearance has samples and a phone preview toggle', async ({ browser }) => {
    await page.goto('/admin/globals/appearance?locale=en')
    await expect(page.getByRole('button', { name: 'Reset to defaults in draft' })).toBeVisible()
    await expect
      .poll(() =>
        page
          .frames()
          .map((f) => f.url())
          .join(' '),
      )
      .toContain('/en/appearance-preview?edit=appearance')
    const preview = page.frameLocator('iframe').first()
    await expect(preview.locator('[data-appearance-sample]')).toBeVisible()
    await expect(preview.getByRole('heading', { name: 'Page heading' })).toBeVisible()
    await expect(preview.getByText('Background', { exact: true })).toBeVisible()
    const visitor = await browser.newPage({ baseURL: process.env.NEXT_PUBLIC_SERVER_URL })
    try {
      expect((await visitor.request.get('/en/appearance-preview')).status()).toBe(404)
    } finally {
      await visitor.close()
    }
    await page.getByLabel('Page heading font', { exact: true }).selectOption('noto-sans')
    await expect(preview.locator('html')).toHaveAttribute('style', /--font-role-heading:/)
    await page.locator('#appearance-size-heading').fill('57')
    await expect(preview.locator('html')).toHaveAttribute('style', /--scale-heading:\s*1\.096/)
    const hex = page.getByLabel('Page heading HEX', { exact: true })
    await hex.fill('#ffffff')
    await expect(page.getByText(/Low contrast/).first()).toBeVisible()
    await page.getByRole('button', { name: 'Reset to defaults in draft' }).click()
    await expect(hex).toHaveValue('#25394c')
    await expect(page.getByLabel('Page heading font', { exact: true })).toHaveValue('original')
    await expect(page.locator('#appearance-size-heading')).toHaveValue('52')
    await page.setViewportSize({ width: 390, height: 810 })
    await page.locator('#live-preview-toggler').click()
    await expect(page.locator('#appearance-size-heading')).toBeVisible()
    await page.setViewportSize({ width: 1400, height: 900 })
  })
})
