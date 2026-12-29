import type { IconName } from './icons'

/** Every page. Its id is its address, as in /work. */
export type PageId =
  | 'work'
  | 'projects'
  | 'about'
  | 'skills'
  | 'education'

/** The ways to get in touch. Each is described in channels.ts. */
export type ChannelId = 'email'

/** Anything an app can do, besides opening a page. */
export type ActionName = ChannelId | 'share'

/** An app's icon. */
export type AppIconContent =
  /** A file in src/assets/logos. One that fills less than 1 of its tile leaves an edge around it. */
  | { logo: string; fills?: number; tile?: string }
  | { glyph: IconName }

export type Block =
  | { type: 'text'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'terms'; items: { term: string; text: string }[] }
  | { type: 'entries'; items: { title: string; meta?: string; text: string }[] }

export interface Page {
  id: PageId
  title: string
  icon: AppIconContent
  lead?: string
  body?: Block[]
}
