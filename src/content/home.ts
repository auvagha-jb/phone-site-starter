import type { ActionName, PageId } from './types'

/** An app: a page to open, or something to do, such as writing an email. */
export type HomeApp = { page: PageId } | { action: ActionName }

/** The apps on home, in order, four to a row. */
export const apps: HomeApp[] = [{ page: 'work' }, { page: 'projects' }, { page: 'skills' }, { page: 'education' }]

/** The dock has room for four. Fewer sit in the middle. */
export const dock: HomeApp[] = [{ page: 'about' }, { action: 'email' }, { action: 'share' }]
