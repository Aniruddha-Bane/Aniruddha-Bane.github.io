import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const PAGES = ['/', '/projects/customer-retention/', '/projects/delivery-experience/', '/404.html']
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

for (const path of PAGES) {
  test(`${path} is clean: no errors, sideways scroll, broken images or accessibility violations`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
    page.on('response', (response) => response.status() >= 400 && errors.push(response.url()))
    // Reduced motion shows every line of the scene at once, so axe can read all of it.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(path)
    // Load the lazy images now instead of scrolling to each one.
    const broken = await page.evaluate(async () => {
      const images = [...document.images]
      for (const image of images) image.loading = 'eager'
      const results = await Promise.all(images.map((image) => image.decode().then(() => '', () => image.src)))
      return results.filter(Boolean)
    })
    expect(broken).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
    expect(await page.locator('h1').count()).toBe(1)
    expect((await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations).toEqual([])
    expect(errors).toEqual([])
  })

  test(`${path} has working internal links`, async ({ page, request, isMobile }) => {
    test.skip(isMobile, 'same links on both screens')
    await page.goto(path)
    const links = await page.locator('a[href]').evaluateAll((all) =>
      [...new Set(all.map((a) => (a as HTMLAnchorElement).href))].filter((href) => new URL(href).origin === location.origin),
    )
    await Promise.all(
      links.map(async (link) => {
        const response = await request.get(link)
        expect(response.status(), link).toBe(200)
        const id = new URL(link).hash.slice(1)
        if (id) expect(await response.text(), link).toContain(`id="${id}"`)
      }),
    )
  })
}

test('the scene tells the story in order', async ({ page }) => {
  await page.goto('/')
  const at = (progress: number) =>
    page.locator('[data-check]').evaluate((section, p) => {
      const top = section.getBoundingClientRect().top + scrollY
      scrollTo({ top: top + (section.clientHeight - innerHeight) * p, behavior: 'instant' })
    }, progress)
  const shown = (name: string) =>
    page.locator(`[data-beat="${name}"]`).evaluate((beat) => {
      const style = getComputedStyle(beat)
      return style.visibility === 'visible' && Number(style.opacity) > 0.9
    })
  for (const [progress, name] of [[0.02, 'count'], [0.42, 'cancelled'], [0.7, 'mine'], [0.99, 'twice']] as const) {
    await at(progress)
    await expect.poll(() => shown(name), { message: name }).toBe(true)
  }
  expect(await shown('count')).toBe(false)
  await at(0.02)
  await expect.poll(() => shown('count'), { message: 'plays backwards' }).toBe(true)
})

test('the delay control changes the score, by keyboard too', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('radio', { name: 'On time' }).focus()
  const score = page.locator('.score [data-score]')
  for (const [value, unhappy] of [['3.29', '32'], ['2.10', '68'], ['1.70', '79']] as const) {
    await page.keyboard.press('ArrowRight')
    await expect(score).toHaveText(value)
    await expect(page.locator('.unhappy')).toContainText(`${unhappy}%`)
  }
})

test('toolkit opens one tool at a time', async ({ page }) => {
  await page.goto('/')
  const rows = page.locator('#toolkit details')
  await expect(rows.nth(0)).toHaveAttribute('open')
  await rows.nth(2).locator('summary').press('Enter')
  await expect(rows.nth(2)).toHaveAttribute('open')
  await expect(rows.nth(0)).not.toHaveAttribute('open')
})

test('the résumé is a PDF and is one click from the top and bottom of the page', async ({ page, request }) => {
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Read my résumé' })).toHaveCount(2)
  const response = await request.get('/resume.pdf')
  expect(response.headers()['content-type']).toContain('application/pdf')
  expect((await response.body()).subarray(0, 4).toString()).toBe('%PDF')
})

test('unknown addresses get the 404 page', async ({ page }) => {
  const response = await page.goto('/nothing-here/')
  expect(response?.status()).toBe(404)
  await expect(page.locator('h1')).toHaveText('This page doesn’t belong.')
})

test('without JavaScript the whole story is readable', async ({ browser, baseURL }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false, baseURL: baseURL ?? '' })).newPage()
  await page.goto('/')
  for (const beat of ['count', 'cancelled', 'mine', 'twice']) {
    const box = page.locator(`[data-beat="${beat}"]`)
    await expect(box).toBeVisible()
    expect(await box.evaluate((e) => getComputedStyle(e).opacity)).toBe('1')
  }
})

test('links to a section land on it, from the menu and from another page', async ({ page, isMobile }) => {
  const top = () => page.locator('#about').evaluate((section) => Math.abs(section.getBoundingClientRect().top))
  await page.goto('/')
  if (isMobile) await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('link', { name: 'About' }).click()
  await expect.poll(top, { timeout: 8000 }).toBeLessThan(90)
  await page.goto('/projects/customer-retention/')
  await page.goto('/#about')
  await expect.poll(top, { timeout: 8000 }).toBeLessThan(90)
})

test('the recording plays when seen, pauses on request and stays paused', async ({ page }) => {
  await page.goto('/')
  const video = page.locator('[data-website] video')
  const paused = () => video.evaluate((v: HTMLVideoElement) => v.paused)
  expect(await video.evaluate((v: HTMLVideoElement) => v.networkState === v.NETWORK_LOADING), 'waits to load').toBe(false)
  await video.scrollIntoViewIfNeeded()
  await expect.poll(paused, { timeout: 8000 }).toBe(false)
  await page.locator('[data-website] button', { hasText: 'Pause' }).click()
  await expect.poll(paused).toBe(true)
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  await video.scrollIntoViewIfNeeded()
  await page.waitForTimeout(500)
  expect(await paused()).toBe(true)
})

test('the recording waits for a click with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const video = page.locator('[data-website] video')
  await video.scrollIntoViewIfNeeded()
  await page.waitForTimeout(700)
  expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true)
  await page.locator('[data-website] button', { hasText: 'Play' }).click()
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(false)
})
