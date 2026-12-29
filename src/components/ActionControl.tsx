import type { ReactNode } from 'react'
import type { ActionName } from '../content/types'
import { newTab } from '../lib/website'
import { useActions } from './actions'

/** The link or button for an action, wherever it appears. */
export function ActionControl({ name, className, children }: { name: ActionName; className: string | undefined; children: ReactNode }) {
  const action = useActions()[name]
  if (!('href' in action)) {
    return (
      <button type="button" className={className} onClick={action.onClick}>
        {children}
      </button>
    )
  }
  return (
    <a className={className} href={action.href} onClick={action.onClick} {...newTab(action.href)}>
      {children}
    </a>
  )
}
