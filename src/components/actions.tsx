import { createContext, useContext, type ReactNode } from 'react'
import { channels } from '../content/channels'
import type { IconName } from '../content/icons'
import type { ChannelId } from '../content/types'
import { track, type Screen } from '../lib/analytics'
import { newShareId, share, shareLink } from '../lib/share'

interface ButtonAction {
  icon: IconName
  label: string
  onClick: () => void
}
interface LinkAction extends ButtonAction {
  href: string
}
export type Actions = Record<ChannelId, LinkAction> & Record<'share', ButtonAction>

const ActionsContext = createContext<Actions | null>(null)

interface Props {
  screen: Screen
  /** The address a shared link should open. */
  sharePath: string
  notify: (message: string) => void
  children: ReactNode
}

/** Every action behaves the same wherever it appears. The ways to get in touch come from channels.ts. */
export function ActionsProvider({ screen, sharePath, notify, children }: Props) {
  const links = Object.fromEntries(
    channels.map(({ id, label, icon, href }): [ChannelId, LinkAction] => [
      id,
      { icon, label, href, onClick: () => track('channel_opened', { channel: id, screen }) },
    ]),
  ) as Record<ChannelId, LinkAction>
  const actions: Actions = {
    ...links,
    share: {
      icon: 'share',
      label: 'Share',
      onClick: async () => {
        const shareId = newShareId()
        const result = await share(shareLink(window.location.origin, sharePath, shareId))
        if (result === 'menu' || result === 'copy') track('link_shared', { share_id: shareId, screen, method: result })
        if (result === 'copy') notify('Link copied')
        if (result === 'failed') notify('Copying is blocked here. Copy the address from your browser.')
      },
    },
  }
  return <ActionsContext value={actions}>{children}</ActionsContext>
}

export function useActions(): Actions {
  const actions = useContext(ActionsContext)
  if (!actions) throw new Error('useActions needs an ActionsProvider above it')
  return actions
}
