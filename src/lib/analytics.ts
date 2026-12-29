import type { PostHog } from 'posthog-js'
import type { ChannelId, PageId } from '../content/types'
import type { Theme } from './store'

/** Where an action was taken: a page, or home. */
export type Screen = PageId | 'home'

/** Every event the site can send. Never add names, emails or message text here. */
export interface Events {
  visit_started: { entry: 'direct' | 'shared_link'; share_id?: string; device: 'phone' | 'laptop' }
  phone_unlocked: { method: 'swipe' | 'tap' | 'key'; seconds: number }
  phone_locked: { screen: Screen }
  app_opened: { app: PageId; from: 'home' | 'dock' }
  theme_changed: { theme: Theme }
  channel_opened: { channel: ChannelId; screen: Screen }
  link_shared: { share_id: string; screen: Screen; method: 'menu' | 'copy' }
}

type Sender = (event: string, properties: Record<string, unknown>) => void

let sender: Sender | null = null
let waiting: [string, Record<string, unknown>][] = []

const key: string | undefined = import.meta.env.VITE_POSTHOG_KEY
let enabled = Boolean(key)

/** Tests use this to read events without PostHog. */
export function setSender(next: Sender | null) {
  sender = next
  enabled = next !== null
  waiting = []
}

export function track<E extends keyof Events>(event: E, properties: Events[E]) {
  if (!enabled) return
  if (sender) sender(event, properties)
  else waiting.push([event, properties])
}

/** Loads PostHog after the first paint. Without a key this does nothing. */
export async function startAnalytics() {
  if (!key) return
  let posthog: PostHog
  try {
    posthog = (await import('posthog-js')).default
  } catch {
    enabled = false
    waiting = []
    return
  }
  posthog.init(key, {
    api_host: import.meta.env.VITE_POSTHOG_HOST || 'https://eu.i.posthog.com',
    // No cookies and no browser storage, so no consent banner.
    // This must also be switched on in the PostHog project settings, or events are ignored.
    cookieless_mode: 'always',
    // Only the events above are sent. PostHog retries them after a lost connection.
    autocapture: false,
    capture_pageview: false,
    capture_pageleave: false,
    capture_performance: false,
    disable_session_recording: true,
    disable_surveys: true,
    advanced_disable_flags: true,
  })
  sender = (event, properties) => posthog.capture(event, properties)
  for (const [event, properties] of waiting) sender(event, properties)
  waiting = []
}
