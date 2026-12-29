import { dock } from '../../content/home'
import type { PageId } from '../../content/types'
import { AppTile } from './AppTile'
import styles from './Dock.module.css'

/** Always in reach, under home and under every page. */
export function Dock({ current, onOpen }: { current: PageId | null; onOpen: (path: string) => void }) {
  return (
    <nav className={styles.dock} aria-label="Dock">
      {dock.map((app) => (
        <AppTile key={Object.values(app)[0]} app={app} current={current} from="dock" onOpen={onOpen} />
      ))}
    </nav>
  )
}
