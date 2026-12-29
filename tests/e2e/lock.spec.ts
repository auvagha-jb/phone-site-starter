import type { Page } from '@playwright/test'
import { app, button, expect, home, lock, test, title, unlock, unlocked } from './helpers'

/** Presses on the lock screen and moves up by this much, without letting go. */
async function pull(page: Page, up: number) {
  const box = (await lock(page).boundingBox())!
  const from = { x: box.x + box.width / 2, y: box.y + box.height - 60 }
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(from.x, from.y - up, { steps: 6 })
}

test('a tap, a swipe up and Enter each unlock it', async ({ page }) => {
  for (const how of [
    () => lock(page).click(),
    () => page.keyboard.press('Enter'),
    async () => {
      await pull(page, 200)
      await page.mouse.up()
    },
  ]) {
    await page.goto('/')
    await expect(lock(page)).toBeVisible()
    await how()
    await expect(home(page)).toBeFocused()
    await expect(page.getByTestId('lock')).toHaveCount(0)
    await page.evaluate(() => sessionStorage.clear())
  }
})

test('it follows a pull, and drops back when let go early', async ({ page }) => {
  await page.goto('/')
  const top = async () => (await page.getByTestId('lock').boundingBox())!.y
  const rest = await top()
  await pull(page, 30)
  expect(await top()).toBeCloseTo(rest - 30, 0)
  await page.mouse.up()
  await expect.poll(top).toBeCloseTo(rest, 0)
  await expect(lock(page)).toBeVisible()
})

test('a finger can swipe it away', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'touch only')
  await page.goto('/')
  await expect(lock(page)).toBeVisible()
  const touch = await page.context().newCDPSession(page)
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', y?: number) =>
    touch.send('Input.dispatchTouchEvent', { type, touchPoints: y === undefined ? [] : [{ x: 195, y }] })
  await send('touchStart', 650)
  for (let y = 630; y >= 400; y -= 20) await send('touchMove', y)
  await send('touchEnd')
  await expect(home(page)).toBeFocused()
})

test('shows the time, and keeps up with it', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 28, 9, 41, 30) })
  await page.goto('/')
  const clock = page.getByTestId('lock')
  await expect(clock).toContainText('Monday 28 December')
  await expect(clock).toContainText('9:41')
  await page.clock.runFor(31_000)
  await expect(clock).toContainText('9:42')
})

test('a shared link shows the lock screen, then its page, with home behind it', async ({ page }) => {
  await page.goto('/projects?s=0123456789ab')
  await expect(page).toHaveURL('/projects')
  await unlock(page)
  await expect(title(page, 'Projects')).toBeFocused()
  await page.goBack()
  await expect(page).toHaveURL('/')
  await expect(home(page)).toBeAttached()
})

test('a refresh stays unlocked, and a refresh while locked stays locked', async ({ page }) => {
  await page.goto('/')
  await unlock(page)
  await app(page, 'Skills').click()
  await page.reload()
  await expect(title(page, 'Skills')).toBeVisible()
  await button(page, 'Lock').click()
  await expect(lock(page)).toBeVisible()
  await page.reload()
  await unlock(page)
  await expect(title(page, 'Skills')).toBeFocused()
})

test('unlocks to the page that was open, at the same place', async ({ page }) => {
  await unlocked(page)
  await page.setViewportSize({ width: page.viewportSize()!.width, height: 340 })
  await page.goto('/')
  await app(page, 'Work').click()
  await page.waitForTimeout(500)
  const scroller = page.locator('[data-scroll="Work"]')
  await scroller.evaluate((element) => element.scrollTo({ top: 40, behavior: 'instant' }))
  expect(await scroller.evaluate((element) => element.scrollTop)).toBe(40)
  await button(page, 'Lock').click()
  await expect(page.getByTestId('app')).toHaveCount(0)
  await unlock(page)
  await expect(title(page, 'Work')).toBeFocused()
  expect(await scroller.evaluate((element) => element.scrollTop)).toBe(40)
})

test('Lock is beside the light and dark toggle, on home and on a page', async ({ page }) => {
  await unlocked(page)
  for (const path of ['/', '/skills']) {
    await page.goto(path)
    const toggle = (await button(page, /^Switch to/).boundingBox())!
    const box = (await button(page, 'Lock').boundingBox())!
    expect(box.y).toBe(toggle.y)
    expect(box.x).toBe(toggle.x + toggle.width)
    await button(page, 'Lock').click()
    await unlock(page)
    await expect(page).toHaveURL(path)
  }
})

test('with less motion it locks and unlocks at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await lock(page).click()
  await expect(page.getByTestId('lock')).toHaveCount(0, { timeout: 200 })
  await expect(home(page)).toBeFocused()
})

test.describe('the page behind it, in light mode', () => {
  test.use({ colorScheme: 'light' })
  const NIGHT = 'rgb(17, 20, 24)'
  const WHITE = 'rgb(255, 255, 255)'
  const TABLET = { width: 820, height: 1180 }
  const LAPTOP = { width: 1366, height: 768 }
  const ground = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor)

  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    test(`is dark beside the lock screen on a tablet, and light once unlocked, with motion: ${reducedMotion}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion })
      await page.setViewportSize(TABLET)
      await page.goto('/')
      // The lock screen is narrower than the window, so the page shows on both sides.
      expect((await lock(page).boundingBox())!.x).toBeGreaterThan(0)
      expect(await ground(page)).toBe(NIGHT)
      await unlock(page)
      expect(await ground(page)).toBe(WHITE)
      await button(page, 'Lock').click()
      await expect(lock(page)).toBeVisible()
      expect(await ground(page)).toBe(NIGHT)
    })
  }

  test('starts as it will stay, before the site has loaded', async ({ page }) => {
    await page.route(/\.js$/, (route) => route.abort())
    await page.setViewportSize(TABLET)
    await page.goto('/')
    expect(await ground(page)).toBe(NIGHT)
    await page.setViewportSize(LAPTOP)
    await page.reload()
    expect(await ground(page)).toBe(WHITE)
    await page.setViewportSize(TABLET)
    await page.evaluate(() => sessionStorage.setItem('phone.unlocked', 'yes'))
    await page.reload()
    expect(await ground(page)).toBe(WHITE)
  })

  test('stays light round the phone on a laptop, and follows the window when it is made narrow', async ({ page }) => {
    await page.setViewportSize(LAPTOP)
    await page.goto('/')
    await expect(lock(page)).toBeVisible()
    expect(await ground(page)).toBe(WHITE)
    await page.setViewportSize(TABLET)
    await expect.poll(() => ground(page)).toBe(NIGHT)
  })
})
