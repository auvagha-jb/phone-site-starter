import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { channels } from '../../src/content/channels'
import { apps, dock } from '../../src/content/home'
import { isPageId, movedPages, pageIds, pages } from '../../src/content/pages'

describe('the content', () => {
  it('can all be reached from home or the dock, from one place each', () => {
    const reachable = [...apps, ...dock].flatMap((app) => ('page' in app ? [app.page] : []))
    expect(reachable.sort()).toEqual([...pageIds].sort())
  })
  it('puts no more than four apps in the dock', () => {
    expect(dock.length).toBeLessThanOrEqual(4)
  })
  it('describes each way to get in touch once, with an address that works', () => {
    expect(new Set(channels.map(({ id }) => id)).size).toBe(channels.length)
    for (const { id, label, href } of channels) {
      expect(label, id).toBeTruthy()
      expect(href, id).toMatch(/^(https:\/\/\S+|mailto:\S+@\S+|tel:\+\d+)$/)
    }
  })
  it('uses logos that exist', () => {
    for (const id of pageIds) {
      const { icon } = pages[id]
      if ('logo' in icon) expect(existsSync(`src/assets/logos/${icon.logo}`), id).toBe(true)
    }
  })
  it('sends old addresses to pages that exist, and only when the old page is gone', () => {
    for (const [old, page] of movedPages) {
      expect(isPageId(old)).toBe(false)
      expect(isPageId(page)).toBe(true)
    }
  })
})
