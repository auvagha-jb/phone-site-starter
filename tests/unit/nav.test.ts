import { describe, expect, it } from 'vitest'
import { pagePath, screenAt } from '../../src/lib/nav'
import { pageIds } from '../../src/content/pages'

describe('addresses', () => {
  it('name the screen they open', () => {
    for (const id of pageIds) expect(screenAt(pagePath(id))).toBe(id)
    expect(screenAt('/')).toBe('home')
    expect(screenAt('/nothing-here')).toBe('home')
  })
})
