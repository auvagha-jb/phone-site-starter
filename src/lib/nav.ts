import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { isPageId } from '../content/pages'
import type { PageId } from '../content/types'
import type { Screen } from './analytics'
import { setLocked } from './store'

export const HOME = '/'

/** What each step in the browser's history remembers. */
interface Step {
  /** Home is the step behind the page. */
  overHome?: boolean
}

export const pagePath = (id: PageId) => `/${id}`

export function screenAt(path: string): Screen {
  const id = path.slice(1)
  return isPageId(id) ? id : 'home'
}

/**
 * Home is always one step behind an open page, so the browser's back button and the
 * Back button in the top bar do the same thing. Opening a page from home adds a history
 * entry. Moving between pages, from the dock, replaces it.
 */
export function useNav() {
  const navigate = useNavigate()
  const { pathname, key, state } = useLocation()
  const { overHome = false } = (state ?? {}) as Step

  // Going back takes a moment. Until it is done, a second tap must not go back twice as far.
  const going = useRef(false)
  useEffect(() => {
    going.current = false
  }, [key])

  const open = useCallback(
    (path: string) => {
      if (going.current || path === pathname) return
      const fromHome = pathname === HOME
      navigate(path, { replace: !fromHome, state: { overHome: fromHome || overHome } satisfies Step })
    },
    [navigate, pathname, overHome],
  )

  const goHome = useCallback(() => {
    if (going.current || pathname === HOME) return
    if (overHome) {
      going.current = true
      navigate(-1)
    } else {
      navigate(HOME, { replace: true })
    }
  }, [navigate, pathname, overHome])

  /** The address stays, so unlocking opens the same screen again. */
  const lock = useCallback(() => setLocked(true), [])

  /** Opens the page in the address, which was open before or was shared. Home goes behind it. */
  const unlock = useCallback(() => {
    if (pathname !== HOME && !overHome) {
      navigate(HOME, { replace: true })
      navigate(pathname, { state: { overHome: true } satisfies Step })
    }
    setLocked(false)
  }, [navigate, pathname, overHome])

  return useMemo(
    () => ({
      path: pathname,
      screen: screenAt(pathname),
      open,
      goHome,
      lock,
      unlock,
    }),
    [pathname, open, goHome, lock, unlock],
  )
}
export type Nav = ReturnType<typeof useNav>
