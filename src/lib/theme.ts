import { useEffect, useLayoutEffect } from 'react'
import { track } from './analytics'
import { useMedia, WIDE } from './media'
import { setTheme, useChosenTheme } from './store'

const DEVICE_DARK = '(prefers-color-scheme: dark)'
const LIGHT = '#ffffff'
const DARK = '#111418'

/** Whether the site is dark now, by choice or because the device is. */
export function useDark(): boolean {
  const chosen = useChosenTheme()
  const device = useMedia(DEVICE_DARK)
  return chosen ? chosen === 'dark' : device
}

/** Going back to what the device uses makes the site follow the device again. */
export function setDark(dark: boolean) {
  const theme = dark ? 'dark' : 'light'
  setTheme(dark === window.matchMedia(DEVICE_DARK).matches ? null : theme)
  track('theme_changed', { theme })
}

/**
 * Applies the visitor's choice. Without one, the stylesheet follows the device.
 * Covered is while the lock screen is what shows, which is a moment behind locked during a cross-fade.
 */
export function useTheme(locked: boolean, covered: boolean) {
  const chosen = useChosenTheme()
  const dark = useDark()
  const wide = useMedia(WIDE)

  useEffect(() => {
    if (chosen) document.documentElement.dataset.theme = chosen
    else delete document.documentElement.dataset.theme
  }, [chosen])

  // The browser's own bar matches the screen. The lock screen is always near-black.
  useEffect(() => {
    const colour = dark || (locked && !wide) ? DARK : LIGHT
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colour)
  }, [dark, locked, wide])

  // On a tablet the page shows on both sides of the lock screen, and under it during a pull, so it is near-black too.
  // On a laptop, the page round the phone keeps the theme. index.html does the same before this has loaded.
  const night = covered && !wide
  useLayoutEffect(() => {
    document.documentElement.toggleAttribute('data-locked', night)
  }, [night])
}
