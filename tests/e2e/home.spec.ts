import { site } from '../../src/content/site'
import { app, button, dock, expect, test, title, unlock, unlocked } from './helpers'

test('home fits every size, and the dock is centred under it', async ({ page, isMobile }) => {
  await unlocked(page)
  await page.goto('/')
  const sizes = isMobile ? [[320, 568], [360, 640], [390, 664], [390, 844], [430, 932]] : [[1366, 633], [1366, 768], [1920, 1080]]
  for (const [width, height] of sizes as [number, number][]) {
    const where = `${width} × ${height}`
    await page.setViewportSize({ width, height })
    const problems = await page.evaluate(() => {
      const found: string[] = []
      const middle = (item: Element) => {
        const { x, width } = item.firstElementChild!.getBoundingClientRect()
        return x + width / 2
      }
      const links = [...document.querySelectorAll<HTMLElement>('ul[aria-label="Apps"] a')]
      for (const link of links) if (link.scrollWidth > link.clientWidth + 1) found.push(`${link.textContent} does not fit`)
      const columns = links.slice(0, 4).map(middle)
      const docked = [...document.querySelectorAll('nav a, nav button')].map(middle)
      const centre = (all: number[]) => (all[0]! + all.at(-1)!) / 2
      if (Math.abs(centre(docked) - centre(columns)) > 1) found.push('the dock is off centre')
      if (Math.abs(docked[1]! - docked[0]! - (columns[1]! - columns[0]!)) > 1) found.push('the dock is spaced differently from home')
      const home = document.querySelector('[data-scroll="home"]')!
      if (home.scrollWidth > home.clientWidth) found.push('home scrolls sideways')
      if (home.scrollHeight > home.clientHeight) found.push('home is too tall')
      return found
    })
    expect(problems, where).toEqual([])
  }
})

test('the dock has About, Email and Share, in that order', async ({ page }) => {
  await unlocked(page)
  await page.goto('/')
  await expect(dock(page).locator('a, button')).toHaveText(['About', 'Email', 'Share'])
  await expect(dock(page).getByRole('link', { name: 'Email' })).toHaveAttribute('href', `mailto:${site.email}`)
})

test('About opens from the dock, over home and over another page, and Back goes home', async ({ page }) => {
  await unlocked(page)
  await page.goto('/')
  const about = dock(page).getByRole('link', { name: 'About' })
  await about.click()
  await expect(title(page, 'About')).toBeFocused()
  await expect(about).toHaveAttribute('aria-current', 'page')
  await page.goBack()
  await expect(about).toBeFocused()
  await app(page, 'Skills').click()
  await expect(title(page, 'Skills')).toBeFocused()
  await about.click()
  await expect(title(page, 'About')).toBeFocused()
  await expect(page.getByTestId('app')).toHaveCount(1)
  await page.goBack()
  await expect(page).toHaveURL('/')
})

test('on a laptop, only the name and the role are beside the phone', async ({ page, isMobile }) => {
  test.skip(isMobile, 'laptop only')
  await unlocked(page)
  await page.goto('/')
  await expect(page.getByRole('main')).toHaveText(`${site.name}${site.role}`)
  await expect(page.getByRole('main').locator('a, button')).toHaveCount(0)
})

test('Share copies a link to this page in a browser with no share menu', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.addInitScript(() => Object.defineProperty(navigator, 'share', { value: undefined }))
  await unlocked(page)
  await page.goto('/work')
  await dock(page).getByRole('button', { name: 'Share' }).click()
  await expect(page.getByText('Link copied')).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/\/work\?s=[0-9a-f]{12}$/)
})

test.describe('events', () => {
  // PostHog ignores automated browsers, so this one introduces itself as an ordinary Chrome.
  test.use({ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36' })

  test('are sent in order, with no personal details and no trace on the device', async ({ page, sent, isMobile }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'webdriver', { get: () => false })
      Object.defineProperty(navigator, 'userAgentData', { get: () => undefined })
    })
    await page.goto('/?s=0123456789ab')
    await unlock(page)
    await app(page, 'Work').click()
    await expect(title(page, 'Work')).toBeFocused()
    await button(page, 'Back to home').click()
    // The email app must not open during a test.
    await page.evaluate(() => addEventListener('click', (event) => event.preventDefault(), { once: true }))
    await dock(page).getByRole('link', { name: 'Email' }).click()
    await app(page, 'Skills').click()
    await expect(title(page, 'Skills')).toBeFocused()
    await button(page, 'Lock').click()
    const names = ['visit_started', 'phone_unlocked', 'app_opened', 'channel_opened', 'app_opened', 'phone_locked']
    await expect.poll(() => sent.map((e) => e.event), { timeout: 10_000 }).toEqual(names)
    expect(sent[0]!.properties).toMatchObject({ entry: 'shared_link', share_id: '0123456789ab', device: isMobile ? 'phone' : 'laptop' })
    expect(sent[2]!.properties).toMatchObject({ app: 'work', from: 'home' })
    expect(sent[3]!.properties).toMatchObject({ channel: 'email', screen: 'home' })
    for (const detail of [site.name, site.email]) expect(JSON.stringify(sent)).not.toContain(detail)
    expect(await page.context().cookies()).toEqual([])
    expect(await page.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)])).toEqual([])
  })
})
