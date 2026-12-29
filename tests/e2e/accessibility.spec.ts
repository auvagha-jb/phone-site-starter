import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { pageIds } from '../../src/content/pages'
import { expect, lock, test, unlocked } from './helpers'

async function check(page: Page, where: string) {
  const { violations } = await new AxeBuilder({ page }).analyze()
  const found = violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)
  expect(found, where).toEqual([])
}

const paths = ['/', ...pageIds.map((id) => `/${id}`)]

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme, contextOptions: { reducedMotion: 'reduce' } })

    for (const path of paths) {
      test(`${path} passes`, async ({ page }) => {
        await unlocked(page)
        await page.goto(path)
        await expect(page.getByRole('heading', { level: 1 }).last()).toBeVisible()
        await check(page, path)
      })
    }

    test('the lock screen passes', async ({ page }) => {
      await page.goto('/')
      await expect(lock(page)).toBeVisible()
      await check(page, 'lock')
    })
  })
}
