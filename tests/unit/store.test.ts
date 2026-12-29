import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const load = async () => {
  vi.resetModules()
  return import('../../src/lib/store')
}

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})
afterEach(() => {
  vi.restoreAllMocks()
})

describe('what the phone remembers', () => {
  it('keeps a chosen theme, and ignores one it does not know', async () => {
    const first = await load()
    expect(first.getTheme()).toBeNull()
    first.setTheme('dark')
    expect((await load()).getTheme()).toBe('dark')
    localStorage.setItem('phone.theme', 'pink')
    expect((await load()).getTheme()).toBeNull()
  })
  it('is locked at the start of a visit, and a reload keeps it as it was', async () => {
    const first = await load()
    expect(first.isLocked()).toBe(true)
    first.setLocked(false)
    const second = await load()
    expect(second.isLocked()).toBe(false)
    second.setLocked(true)
    expect((await load()).isLocked()).toBe(true)
  })
  it('keeps working when storage is blocked', async () => {
    const blocked = () => {
      throw new DOMException('blocked', 'SecurityError')
    }
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked)
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(blocked)
    const store = await load()
    expect(store.isLocked()).toBe(true)
    store.setLocked(false)
    expect(store.isLocked()).toBe(false)
    store.setTheme('dark')
    expect(store.getTheme()).toBe('dark')
  })
})
