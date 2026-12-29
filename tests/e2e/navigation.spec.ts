import { app, button, expect, home, lock, test, title, unlocked } from './helpers'

test.beforeEach(async ({ page }) => unlocked(page))

test('Back returns focus to the app that was open', async ({ page }) => {
  await page.goto('/')
  for (const back of [() => button(page, 'Back to home').click(), () => page.goBack()]) {
    await app(page, 'Education').click()
    await expect(title(page, 'Education')).toBeFocused()
    await back()
    await expect(page).toHaveURL('/')
    await expect(app(page, 'Education')).toBeFocused()
  }
})

test('an unknown address goes home', async ({ page }) => {
  await page.goto('/nothing-here')
  await expect(page).toHaveURL('/')
  await expect(home(page)).toBeAttached()
})

test('a page opened from its address has home behind Back', async ({ page }) => {
  await page.goto('/skills')
  await button(page, 'Back to home').click()
  await expect(page).toHaveURL('/')
  await expect(home(page)).toBeAttached()
})

test('two quick taps on Back go home once', async ({ page }) => {
  await page.goto('/projects')
  await page.goto('/')
  await app(page, 'Skills').click()
  await expect(title(page, 'Skills')).toBeFocused()
  await button(page, 'Back to home').evaluate((back: HTMLElement) => {
    back.click()
    back.click()
  })
  await expect(page).toHaveURL('/')
  await expect(app(page, 'Skills')).toBeFocused()
})

test('the toggle at the top right changes the theme at once and is remembered, and the second tap follows the device again', async ({ page }) => {
  const body = page.locator('body')
  const [light, dark] = ['rgb(255, 255, 255)', 'rgb(17, 20, 24)']
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  await expect(body).toHaveCSS('background-color', light)
  await button(page, 'Switch to dark').click()
  await expect(body).toHaveCSS('background-color', dark)
  await page.goto('/skills')
  await expect(body).toHaveCSS('background-color', dark)
  await button(page, 'Switch to light').click()
  await expect(body).toHaveCSS('background-color', light)
  expect(await page.evaluate(() => localStorage.length)).toBe(0)
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(button(page, 'Switch to light')).toBeVisible()
  await expect(body).toHaveCSS('background-color', dark)
})

test("screens change with the browser's own cross-fade", async ({ page }) => {
  await page.addInitScript(() => {
    const names: string[] = []
    Object.assign(window, { names })
    const start = document.startViewTransition.bind(document)
    document.startViewTransition = (change) => {
      const transition = start(change)
      void transition.ready.then(() => names.push(document.getAnimations().map((a) => (a as CSSAnimation).animationName).join(' ')))
      return transition
    }
  })
  const fades = () => page.evaluate(() => (window as unknown as { names: string[] }).names)
  await page.goto('/')
  await app(page, 'Skills').click()
  await expect(title(page, 'Skills')).toBeFocused()
  await page.goBack()
  await expect(app(page, 'Skills')).toBeFocused()
  await app(page, 'Work').click()
  await button(page, 'Lock').click()
  await lock(page).click()
  await expect(title(page, 'Work')).toBeFocused()
  await expect.poll(async () => (await fades()).length).toBe(5)
  for (const names of await fades()) expect(names).toMatch(/-ua-view-transition-fade-in/)
})

test('Back right after a tap, before the page has shown, stays home', async ({ page }) => {
  await page.goto('/')
  await app(page, 'Skills').evaluate((link: HTMLElement) => {
    link.click()
    history.back()
  })
  await page.waitForTimeout(600)
  await expect(page).toHaveURL('/')
  await expect(page.getByTestId('app')).toHaveCount(0)
  await expect(app(page, 'Skills')).toBeVisible()
})
