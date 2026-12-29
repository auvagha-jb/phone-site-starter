import { afterEach, describe, expect, it, vi } from 'vitest'
import { setSender, track } from '../../src/lib/analytics'
import { getTheme } from '../../src/lib/store'
import { setDark } from '../../src/lib/theme'

afterEach(() => {
  setSender(null)
  vi.unstubAllGlobals()
})

describe('events', () => {
  it('are sent once each, with what they are about', () => {
    const sent: [string, Record<string, unknown>][] = []
    setSender((event, properties) => sent.push([event, properties]))
    track('app_opened', { app: 'work', from: 'home' })
    track('phone_locked', { screen: 'work' })
    expect(sent).toEqual([
      ['app_opened', { app: 'work', from: 'home' }],
      ['phone_locked', { screen: 'work' }],
    ])
  })
  it('say which theme was chosen, and going back to the device\'s own forgets the choice', () => {
    const sent: unknown[] = []
    setSender((event, properties) => sent.push([event, properties]))
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    setDark(true)
    expect(getTheme()).toBe('dark')
    setDark(false)
    expect(getTheme()).toBeNull()
    expect(sent).toEqual([['theme_changed', { theme: 'dark' }], ['theme_changed', { theme: 'light' }]])
  })
  it('go nowhere without a key', () => {
    expect(() => track('phone_locked', { screen: 'home' })).not.toThrow()
  })
})
