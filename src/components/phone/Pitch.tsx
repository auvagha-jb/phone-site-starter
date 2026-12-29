import { site } from '../../content/site'
import styles from './Pitch.module.css'

/** Beside the phone on a laptop, whenever no page is open. The lock screen has no title, so this is the main one. */
export function Pitch({ locked }: { locked: boolean }) {
  const Name = locked ? 'h1' : 'h2'
  return (
    <div className={styles.pitch}>
      <Name className={styles.name}>{site.name}</Name>
      <p className={styles.role}>{site.role}</p>
    </div>
  )
}
