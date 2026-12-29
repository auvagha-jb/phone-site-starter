import { afterEach, describe, expect, it, vi } from 'vitest'
import { newShareId, share, shareContent, shareIdFrom, shareLink } from '../../src/lib/share'
import { site } from '../../src/content/site'
import { newTab } from '../../src/lib/website'

describe('share links', () => {
  it('carry a random id that can be read back', () => {
    const id = newShareId()
    expect(newShareId()).not.toBe(id)
    const link = shareLink('https://example.com', '/about', id)
    expect(link).toBe(`https://example.com/about?s=${id}`)
    expect(shareIdFrom(new URL(link).search)).toBe(id)
  })
  it('ignore ids that are not ours', () => {
    expect(shareIdFrom('?s=jane@example.com')).toBeNull()
    expect(shareIdFrom('')).toBeNull()
  })
  it('travel with a summary that includes the email address', () => {
    const { text, url } = shareContent('https://example.com/?s=1')
    expect(text).toContain(site.email)
    expect(text).not.toContain('https://')
    expect(url).toBe('https://example.com/?s=1')
  })
})

describe('links', () => {
  it('open other websites in a new tab, and the email and phone apps in place', () => {
    expect(newTab('https://example.com')).toMatchObject({ target: '_blank', rel: 'noopener noreferrer' })
    for (const href of ['mailto:jane@example.com', 'tel:+15550100']) expect(newTab(href)).toEqual({})
  })
})

describe('sharing', () => {
  const link = 'https://example.com/about?s=1'
  const writeText = vi.fn(async () => {})
  /** Stands in for a browser with this share menu, or with none. */
  const browser = (menu?: () => Promise<void>) => {
    const open = menu && vi.fn(menu)
    vi.stubGlobal('navigator', { share: open, clipboard: { writeText } })
    return open
  }
  const refuseWith = (name: string) => () => Promise.reject(new DOMException('', name))

  afterEach(() => {
    vi.unstubAllGlobals()
    writeText.mockClear()
  })

  it('opens the share menu and leaves the clipboard alone', async () => {
    const open = browser(async () => {})
    expect(await share(link)).toBe('menu')
    expect(open).toHaveBeenCalledWith(shareContent(link))
    expect(writeText).not.toHaveBeenCalled()
  })
  it.each(['AbortError', 'InvalidStateError'])('does nothing more after %s', async (name) => {
    browser(refuseWith(name))
    expect(await share(link)).toBe('cancelled')
    expect(writeText).not.toHaveBeenCalled()
  })
  it('copies only the link when the menu is refused or missing', async () => {
    for (const menu of [refuseWith('NotAllowedError'), undefined]) {
      browser(menu)
      expect(await share(link)).toBe('copy')
      expect(writeText).toHaveBeenLastCalledWith(link)
    }
    expect(writeText).toHaveBeenCalledTimes(2)
  })
})
