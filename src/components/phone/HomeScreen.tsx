import { useRef } from 'react'
import { apps } from '../../content/home'
import { site } from '../../content/site'
import type { PageId } from '../../content/types'
import { usePlace } from '../../lib/place'
import { AppTile } from './AppTile'
import styles from './HomeScreen.module.css'

interface Props {
  /** What is open beside the phone on a laptop. */
  current: PageId | null
  onOpen: (path: string) => void
}

export function HomeScreen({ current, onOpen }: Props) {
  const scroller = useRef<HTMLDivElement>(null)
  usePlace(scroller)
  return (
    <div ref={scroller} className={styles.home} data-scroll="home">
      <h1 id="home-title" tabIndex={-1} className="hidden-text">
        {site.firstName}'s phone, home screen
      </h1>
      <ul className={styles.apps} aria-label="Apps">
        {apps.map((app) => (
          <li key={Object.values(app)[0]}>
            <AppTile app={app} current={current} from="home" onOpen={onOpen} />
          </li>
        ))}
      </ul>
    </div>
  )
}
