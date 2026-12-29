import { clockDate, clockTime, useNow } from '../../lib/clock'
import styles from './Clock.module.css'

/** The visitor's own date and time. */
export function Clock() {
  const now = useNow()
  return (
    <div className={styles.clock}>
      <p className={styles.date}>{clockDate(now)}</p>
      <p className={styles.time}>{clockTime(now)}</p>
    </div>
  )
}
