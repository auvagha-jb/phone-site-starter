import { useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { prefersReducedMotion } from './media'

/**
 * The value to show now. When it changes, the screen moves to the new one with the browser's own cross-fade.
 * It changes at once in browsers without one, and for visitors who ask for less motion.
 */
export function useCrossFade<T>(value: T): T {
  const [shown, setShown] = useState(value)
  const latest = useRef(value)
  useLayoutEffect(() => {
    latest.current = value
    if (value === shown) return
    // The browser calls this a moment later, and by then the value may have changed again.
    const show = () => setShown(latest.current)
    if (!document.startViewTransition || prefersReducedMotion()) return show()
    // A fade that is cut short by the next one is not a mistake.
    document.startViewTransition(() => flushSync(show)).ready.catch(() => {})
  }, [value])
  return shown
}
