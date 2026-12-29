import { useSyncExternalStore } from 'react'

function matches(query: string): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia(query).matches
}

export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (listener) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', listener)
      return () => list.removeEventListener('change', listener)
    },
    () => matches(query),
  )
}

/** Room for the phone and the reading panel side by side. */
export const WIDE = '(min-width: 900px) and (min-height: 480px)'
/** The main way to point is a mouse or trackpad, not a finger. */
export const MOUSE = '(hover: hover) and (pointer: fine)'
export const REDUCED = '(prefers-reduced-motion: reduce)'

export const prefersReducedMotion = () => matches(REDUCED)
export const isWide = () => matches(WIDE)
