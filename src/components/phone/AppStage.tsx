import type { ReactNode } from 'react'
import styles from './AppStage.module.css'

/** The open page, over the screen it opens on: home on a phone, the name on a laptop. That screen stays as it was. */
export function AppStage({ base, page }: { base: ReactNode; page: ReactNode }) {
  return (
    <>
      <div className={styles.base} data-covered={page ? true : undefined}>
        {base}
      </div>
      {page && (
        <div className={styles.page} data-testid="app">
          {page}
        </div>
      )}
    </>
  )
}
