import type { IconName } from './icons'
import { site } from './site'
import type { ChannelId } from './types'

/** A way to get in touch. */
export interface Channel {
  id: ChannelId
  label: string
  icon: IconName
  /** An https address opens in a new tab. mailto and tel addresses open the visitor's own apps. */
  href: string
}

/** Every way to get in touch. Put each one on home or in the dock, in home.ts. */
export const channels: Channel[] = [{ id: 'email', label: 'Email', icon: 'email', href: `mailto:${site.email}` }]
