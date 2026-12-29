import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'

/** index.html reads this one too, before the first paint. */
const THEME_KEY = 'phone.theme'
const UNLOCKED_KEY = 'phone.unlocked'

// Storage can be missing or blocked, for example in private windows.
// The site keeps working from memory when that happens.
function read(storage: () => Storage, key: string): string | null {
  try {
    return storage().getItem(key)
  } catch {
    return null
  }
}
function write(storage: () => Storage, key: string, value: string | null) {
  try {
    if (value === null) storage().removeItem(key)
    else storage().setItem(key, value)
  } catch {
    // Nothing to do: the value stays in memory.
  }
}
const local = () => window.localStorage
const session = () => window.sessionStorage

const savedTheme = read(local, THEME_KEY)
let theme: Theme | null = savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : null
let locked = read(session, UNLOCKED_KEY) !== 'yes'

const listeners = new Set<() => void>()
const changed = () => listeners.forEach((listener) => listener())
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** The visitor's choice, kept on this device. Without one, the site follows the device. */
export const getTheme = () => theme
export function setTheme(next: Theme | null) {
  theme = next
  write(local, THEME_KEY, next)
  changed()
}
export const useChosenTheme = () => useSyncExternalStore(subscribe, getTheme)

/** Locked on every new visit. A refresh in the same tab stays unlocked. */
export const isLocked = () => locked
export function setLocked(next: boolean) {
  locked = next
  write(session, UNLOCKED_KEY, next ? null : 'yes')
  changed()
}
export const useLocked = () => useSyncExternalStore(subscribe, isLocked)
