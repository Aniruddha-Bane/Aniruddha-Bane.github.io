import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const QUESTION = '983 people have a shopping bag. Find the one who doesn’t.'

async function open(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
  await page.goto('/?seed=11')
  await page.waitForSelector('[data-ready]')
  return errors
}
/** Scrolls the odd one into view and returns its position on screen. */
async function oddOne(page: Page) {
  return page.locator('[data-field]').evaluate((canvas: HTMLCanvasElement) => {
    const [x = 0, y = 0] = (canvas.dataset['odd'] ?? '').split(',').map(Number)
    scrollTo({ top: Math.max(0, y - innerHeight / 2), behavior: 'instant' })
    const box = canvas.getBoundingClientRect()
    return { x: box.left + x, y: box.top + y }
  })
}

test('finding the odd one by hand', async ({ page, isMobile }) => {
  const errors = await open(page)
  const odd = await oddOne(page)
  if (isMobile) {
    await page.touchscreen.tap(odd.x, odd.y)
    await expect(page.locator('[data-status]')).toContainText('Now tap')
    await page.touchscreen.tap(odd.x, odd.y)
  } else {
    await page.mouse.move(odd.x, odd.y)
    await expect(page.locator('[data-glass]')).toBeVisible()
    await page.mouse.click(odd.x, odd.y)
  }
  await expect(page.locator('[data-bubble]')).toBeVisible()
  await expect(page.locator('[data-status]')).toHaveText('Found.')
  expect(errors).toEqual([])
})

test('a wrong guess says so and the hunt goes on', async ({ page, isMobile }) => {
  test.skip(isMobile, 'pointer version')
  await open(page)
  await page.mouse.click(1420, 850)
  await expect(page.locator('[data-status]')).toHaveText('That one has a bag. Keep looking.')
  await expect(page.locator('[data-bubble]')).toBeHidden()
})

test('keyboard: show me, follow the story, play again', async ({ page }) => {
  await open(page)
  const show = page.locator('[data-show]')
  await show.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('[data-bubble] a')).toBeFocused()
  await show.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('[data-bubble]')).toBeHidden()
  await expect(page.locator('[data-status]')).toHaveText(QUESTION)
})

for (const seeds of [[1, 2, 3], [4, 5, 6], [7, 8, 9], [10, 12, 13]]) {
  test(`the bubble never covers the headline or leaves the hero, crowds ${seeds.join(', ')}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const seed of seeds) {
      await page.goto(`/?seed=${seed}`)
      await page.waitForSelector('[data-ready]')
      await page.locator('[data-show]').click()
      await page.waitForTimeout(60)
      const result = await page.evaluate(() => {
        const box = (name: string) => document.querySelector(name)!.getBoundingClientRect()
        const [bubble, hero] = [box('[data-bubble]'), box('[data-hero]')]
        const range = document.createRange()
        range.selectNodeContents(document.querySelector('h1')!)
        const covers = [...range.getClientRects()].some((r) => {
          const inset = r.height * 0.25
          return bubble.left < r.right && bubble.right > r.left && bubble.top < r.bottom - inset && bubble.bottom > r.top + inset
        })
        return { covers, inside: bubble.left >= 0 && bubble.right <= innerWidth && bubble.top >= hero.top && bubble.bottom <= hero.bottom }
      })
      expect(result, `seed ${seed}`).toEqual({ covers: false, inside: true })
    }
  })
}

test('no accessibility violations, before and after finding', async ({ page }) => {
  await open(page)
  const tags = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']
  expect((await new AxeBuilder({ page }).withTags(tags).analyze()).violations).toEqual([])
  await page.locator('[data-show]').click()
  await page.waitForTimeout(800)
  expect((await new AxeBuilder({ page }).withTags(tags).analyze()).violations).toEqual([])
})

test('phone menu opens and closes', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone only')
  await open(page)
  await page.getByRole('button', { name: 'Menu' }).click()
  await expect(page.locator('[data-menu]')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('[data-menu]')).toBeHidden()
})

test('works without JavaScript and with reduced motion', async ({ browser }) => {
  const plain = await (await browser.newContext({ javaScriptEnabled: false })).newPage()
  await plain.goto('http://localhost:4329/')
  await expect(plain.locator('h1')).toBeVisible()
  await expect(plain.getByRole('link', { name: 'Read my résumé' }).first()).toBeVisible()
  const calm = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage()
  await calm.goto('http://localhost:4329/?seed=11')
  await calm.waitForSelector('[data-ready]')
  await calm.locator('[data-show]').click()
  await expect(calm.locator('[data-bubble]')).toBeVisible()
})
