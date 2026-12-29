import { setDark, useDark } from '../../lib/theme'
import { Icon } from '../Icon'
import styles from './TopBar.module.css'

/** The light and dark toggle, then Lock. It is on home and on every page. */
export function TopBar({ onLock }: { onLock: () => void }) {
  const dark = useDark()
  return (
    <div className={styles.bar}>
      {/* The icon shows what a tap changes to. */}
      <button type="button" className={styles.button} aria-label={dark ? 'Switch to light' : 'Switch to dark'} onClick={() => setDark(!dark)}>
        <Icon name={dark ? 'light' : 'dark'} size={22} />
      </button>
      <button type="button" className={styles.button} aria-label="Lock" onClick={onLock}>
        <Icon name="lock" size={22} />
      </button>
    </div>
  )
}
