import type { MouseEvent } from 'react'
import type { HomeApp } from '../../content/home'
import { pages } from '../../content/pages'
import type { PageId } from '../../content/types'
import { track } from '../../lib/analytics'
import { pagePath } from '../../lib/nav'
import { ActionControl } from '../ActionControl'
import { AppIcon } from '../Icon'
import { useActions } from '../actions'
import styles from './AppTile.module.css'

interface Props {
  app: HomeApp
  /** The page that is open, if its app should be marked. */
  current: PageId | null
  from: 'home' | 'dock'
  onOpen: (path: string) => void
}

/** An app's icon and name, on home or in the dock. */
export function AppTile({ app, current, from, onOpen }: Props) {
  const actions = useActions()

  if ('action' in app) {
    const { icon, label } = actions[app.action]
    return (
      <ActionControl name={app.action} className={styles.app}>
        <AppIcon icon={{ glyph: icon }} size="var(--icon)" />
        {label}
      </ActionControl>
    )
  }
  const { id, title, icon } = pages[app.page]
  const path = pagePath(id)
  return (
    <a
      className={styles.app}
      href={path}
      data-app={id}
      aria-current={current === id ? 'page' : undefined}
      onClick={(event: MouseEvent) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return
        event.preventDefault()
        if (current === id) return
        track('app_opened', { app: id, from })
        onOpen(path)
      }}
    >
      <AppIcon icon={icon} size="var(--icon)" />
      {title}
    </a>
  )
}
