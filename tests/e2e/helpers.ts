import { gunzipSync } from 'node:zlib'
import { test as base, expect, type Page } from '@playwright/test'
import { site } from '../../src/content/site'

export interface SentEvent {
  event: string
  properties: Record<string, unknown>
}

/** Every test fails on a page error, and no test reaches the internet. */
export const test = base.extend<{ sent: SentEvent[] }>({
  sent: [
    async ({ page }, use) => {
      const sent: SentEvent[] = []
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.context().route(/^https?:\/\/(?!localhost)/, (route) => route.fulfill({ body: 'outside' }))
      await page.route(/events\.invalid/, async (route) => {
        const body = route.request().postDataBuffer()
        if (body) sent.push(...readEvents(body))
        await route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":1}' })
      })
      await use(sent)
      expect(errors).toEqual([])
    },
    { auto: true },
  ],
})
export { expect }

function readEvents(body: Buffer): SentEvent[] {
  const text = body[0] === 0x1f ? gunzipSync(body).toString() : body.toString()
  const data = JSON.parse(text)
  return Array.isArray(data) ? data : data.batch ?? [data]
}

/** Starts as a visitor who has already unlocked the phone in this tab. */
export async function unlocked(page: Page) {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('seeded')) return
    sessionStorage.setItem('seeded', 'yes')
    sessionStorage.setItem('phone.unlocked', 'yes')
  })
}

export const lock = (page: Page) => page.getByRole('button', { name: `Unlock ${site.firstName}'s phone` })
export const title = (page: Page, name: string) => page.getByRole('heading', { level: 1, name, exact: true })
export const home = (page: Page) => title(page, `${site.firstName}'s phone, home screen`)
/** An app on home, which on a phone hides while a page is open. */
export const app = (page: Page, name: string) =>
  page.getByRole('list', { name: 'Apps' }).getByRole('link', { name, exact: true })
export const dock = (page: Page) => page.getByRole('navigation', { name: 'Dock' })
export const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: true })

export async function unlock(page: Page) {
  await lock(page).click()
  await expect(page.getByTestId('lock')).toHaveCount(0)
}
