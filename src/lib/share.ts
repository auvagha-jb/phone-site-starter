import { site } from '../content/site'

const PARAM = 's'

export function newShareId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6))
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

export function shareLink(origin: string, path: string, shareId: string): string {
  const url = new URL(path, origin)
  url.searchParams.set(PARAM, shareId)
  return url.toString()
}

/** What the chosen app receives. Some apps use only the link. */
export function shareContent(link: string) {
  return { title: site.title, text: site.shareSummary, url: link }
}

/**
 * Opens the device's share menu, or copies the link where there is none.
 * Call it straight from a click: browsers refuse to open the menu otherwise.
 */
export async function share(link: string): Promise<'menu' | 'copy' | 'cancelled' | 'failed'> {
  if (navigator.share) {
    try {
      await navigator.share(shareContent(link))
      return 'menu'
    } catch (error) {
      // The visitor closed the menu, or it was already open.
      if (error instanceof DOMException && ['AbortError', 'InvalidStateError'].includes(error.name)) return 'cancelled'
    }
  }
  return (await copyText(link)) ? 'copy' : 'failed'
}

/** The share id in an address, when it looks like one of ours. */
export function shareIdFrom(search: string): string | null {
  const id = new URLSearchParams(search).get(PARAM)
  return id && /^[0-9a-f]{12}$/.test(id) ? id : null
}

/** Copies text, with an older method for browsers that block the clipboard API. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const box = document.createElement('textarea')
    box.value = text
    box.setAttribute('readonly', '')
    box.style.position = 'fixed'
    box.style.opacity = '0'
    const focused = document.activeElement
    document.body.append(box)
    box.select()
    let copied = false
    try {
      copied = document.execCommand('copy')
    } catch {
      copied = false
    }
    box.remove()
    if (focused instanceof HTMLElement) focused.focus()
    return copied
  }
}
