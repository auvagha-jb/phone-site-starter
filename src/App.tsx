import { useCallback, useEffect, useRef, useState } from 'react'
import { Navigate } from 'react-router'
import { ActionsProvider } from './components/actions'
import { LockScreen } from './components/lock/LockScreen'
import { PageView } from './components/page/PageView'
import { AppStage } from './components/phone/AppStage'
import { Dock } from './components/phone/Dock'
import { HomeScreen } from './components/phone/HomeScreen'
import { Pitch } from './components/phone/Pitch'
import { TopBar } from './components/phone/TopBar'
import { isPageId, movedPages, pages } from './content/pages'
import type { PageId } from './content/types'
import { track } from './lib/analytics'
import { useCrossFade } from './lib/crossFade'
import { useMedia, WIDE } from './lib/media'
import { HOME, pagePath, useNav } from './lib/nav'
import { forgetPlaces, keepPlaces } from './lib/place'
import { useLocked } from './lib/store'
import { useTheme } from './lib/theme'
import styles from './App.module.css'

export function App() {
  const nav = useNav()
  const locked = useLocked()
  const wide = useMedia(WIDE)

  const [toast, setToast] = useState<{ text: string; id: number } | null>(null)
  const notify = useCallback((text: string) => setToast({ text, id: Date.now() }), [])
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 3500)
    return () => window.clearTimeout(timer)
  }, [toast])

  const id = nav.path.slice(1)
  const openApp = isPageId(id) ? id : null

  /** What is on the phone: the lock screen, home or a page. */
  const view = useCrossFade(locked ? 'lock' : (openApp ?? 'home'))
  const page = isPageId(view) ? view : null
  useTheme(locked, view === 'lock')

  // Arriving home puts keyboard focus on its title. After Back, it returns to the icon that opened the page.
  const lastPage = useRef<PageId | null>(null)
  useEffect(() => {
    // The screens that an unlock brings back have gone to their places by now.
    if (view !== 'lock') forgetPlaces()
    if (page) lastPage.current = page
    if (view !== 'home') return
    const app = lastPage.current && document.querySelector<HTMLElement>(`[data-app="${lastPage.current}"]`)
    if (app) app.focus()
    else document.getElementById('home-title')?.focus({ preventScroll: true })
    lastPage.current = null
  }, [view])

  if (!openApp && nav.path !== HOME) {
    const movedTo = movedPages.get(id)
    return <Navigate to={movedTo ? pagePath(movedTo) : HOME} replace />
  }

  const lock = () => {
    track('phone_locked', { screen: nav.screen })
    keepPlaces()
    nav.lock()
  }

  const home = <HomeScreen current={wide ? page : null} onOpen={nav.open} />
  const pageView = page && <PageView key={page} page={pages[page]} onBack={nav.goHome} />

  const phone =
    view === 'lock' ? (
      <LockScreen onUnlock={nav.unlock} />
    ) : (
      <div className={styles.screen}>
        <div className={styles.layout}>
          <TopBar onLock={lock} />
          <div className={styles.view}>{wide ? home : <AppStage base={home} page={pageView} />}</div>
          <Dock current={page} onOpen={nav.open} />
        </div>
      </div>
    )

  return (
    <ActionsProvider screen={nav.screen} sharePath={nav.path} notify={notify}>
      {wide ? (
        <div className={styles.desk}>
          <section aria-label="Phone" className={styles.phone} data-locked={view === 'lock' || undefined}>
            {phone}
          </section>
          <main className={styles.reader}>
            <AppStage base={<Pitch locked={view === 'lock'} />} page={pageView} />
          </main>
        </div>
      ) : (
        <main className={styles.handheld}>{phone}</main>
      )}
      <div className={styles.toasts} role="status">
        {toast && (
          <p key={toast.id} className={styles.toast}>
            {toast.text}
          </p>
        )}
      </div>
    </ActionsProvider>
  )
}
