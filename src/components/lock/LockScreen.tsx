import { useCallback, useEffect, useRef, type PointerEvent } from 'react'
import { site } from '../../content/site'
import { track } from '../../lib/analytics'
import { MOUSE, useMedia } from '../../lib/media'
import { Icon } from '../Icon'
import { Clock } from './Clock'
import styles from './LockScreen.module.css'

type Method = 'swipe' | 'tap' | 'key'
/** Let go after pulling up this far and the phone unlocks. Any less and the screen drops back. */
const SWIPE_PX = 48
/** A press that moves less than this is still a tap. */
const TAP_PX = 8

/** The time, and a swipe up, a tap or Enter to unlock. Put your own picture or colour in LockScreen.module.css. */
export function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const screen = useRef<HTMLDivElement>(null)
  const press = useRef<{ y: number; pulled: boolean } | null>(null)
  const pulledAt = useRef(-Infinity)
  const shownAt = useRef(performance.now())
  const hint = useMedia(MOUSE) ? 'Click to unlock' : 'Swipe up to unlock'

  // It stays for a moment after unlocking, and a second tap must not count.
  const unlocked = useRef(false)
  const unlock = useCallback(
    (method: Method) => {
      if (unlocked.current) return
      unlocked.current = true
      track('phone_unlocked', { method, seconds: Math.round((performance.now() - shownAt.current) / 1000) })
      onUnlock()
    },
    [onUnlock],
  )

  // Enter unlocks without tabbing to the button first, unless something else has focus.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Enter' && !event.repeat && document.activeElement === document.body) unlock('key')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [unlock])

  /** Holds the screen this far up. Null lets it go. */
  const lift = (up: number | null) => {
    screen.current?.toggleAttribute('data-held', up !== null)
    screen.current?.style.setProperty('--lift', `${-Math.max(0, up ?? 0)}px`)
  }
  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return
    press.current = { y: event.clientY, pulled: false }
    // The pull still counts if the mouse leaves the phone before letting go.
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const onPointerMove = (event: PointerEvent) => {
    const start = press.current
    if (!start) return
    const up = start.y - event.clientY
    if (Math.abs(up) > TAP_PX) start.pulled = true
    if (start.pulled) lift(up)
  }
  const letGo = (up: number) => {
    const start = press.current
    press.current = null
    if (!start?.pulled) return
    pulledAt.current = performance.now()
    if (up > SWIPE_PX) unlock('swipe')
    else lift(null)
  }

  return (
    <div ref={screen} className={styles.screen} data-testid="lock">
      <button
        type="button"
        className={styles.lock}
        aria-label={`Unlock ${site.firstName}'s phone. ${hint}, or press Enter.`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(event) => letGo((press.current?.y ?? 0) - event.clientY)}
        onPointerCancel={() => letGo(0)}
        onClick={(event) => {
          // A pull also ends in a click, which must not undo a change of mind.
          if (performance.now() - pulledAt.current > 500) unlock(event.detail === 0 ? 'key' : 'tap')
        }}
      >
        <span className={styles.hint} aria-hidden="true">
          <Icon name="up" size={28} />
          {hint}
        </span>
        <span className={styles.handle} aria-hidden="true" />
      </button>
      <Clock />
    </div>
  )
}
