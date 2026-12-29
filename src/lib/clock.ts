import { useEffect, useState } from 'react'

const MINUTE = 60_000
const thisMinute = () => Math.floor(Date.now() / MINUTE)

/** The visitor's own time, to the minute. */
export function useNow(): Date {
  const [minute, setMinute] = useState(thisMinute)
  useEffect(() => {
    // Checked every second, so it is right again soon after a laptop wakes. It redraws only on a new minute.
    const timer = window.setInterval(() => setMinute(thisMinute()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  return new Date(minute * MINUTE)
}

/** Whether this visitor's device writes 9:41 in the evening, not 21:41. */
const usesTwelveHours = () => new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hour12 === true

/** The time as a phone's lock screen shows it: 09:41, or 9:41 with no am or pm. */
export function clockTime(now: Date, twelveHours = usesTwelveHours()): string {
  const hours = now.getHours()
  const shown = twelveHours ? String(hours % 12 || 12) : String(hours).padStart(2, '0')
  return `${shown}:${String(now.getMinutes()).padStart(2, '0')}`
}

/** For example, Monday 28 December. In English, like the rest of the site. */
export function clockDate(now: Date): string {
  const part = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', options).format(now)
  return `${part({ weekday: 'long' })} ${now.getDate()} ${part({ month: 'long' })}`
}
