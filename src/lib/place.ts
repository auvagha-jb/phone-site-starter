import { useEffect, type RefObject } from 'react'

/** How far down each screen the visitor was, by its data-scroll. There are places here only while the phone is locked. */
const places = new Map<string, number>()

/** Call as the phone locks. Its screens are taken away while it is locked, and built again. */
export function keepPlaces() {
  for (const screen of document.querySelectorAll<HTMLElement>('[data-scroll]')) {
    places.set(screen.dataset.scroll!, screen.scrollTop)
  }
}

/** Call once the phone is unlocked, so that a page opened later starts at its top. */
export function forgetPlaces() {
  places.clear()
}

/** Puts a screen back where it was when the phone was locked. */
export function usePlace(screen: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const top = screen.current && places.get(screen.current.dataset.scroll!)
    if (screen.current && top) screen.current.scrollTop = top
  }, [screen])
}
