import { icons, type IconName } from '../content/icons'
import type { AppIconContent } from '../content/types'
import styles from './Icon.module.css'

/** The name of a file, without its folder. */
const nameOf = (path: string) => path.slice(path.lastIndexOf('/') + 1)

const logoFiles = import.meta.glob<string>('../assets/logos/*', { query: '?url', import: 'default', eager: true })
const logos = Object.fromEntries(Object.entries(logoFiles).map(([path, src]) => [nameOf(path), src]))

/** Pixels, or a CSS length for icons that change size with the screen. */
type Size = number | string

const part = (size: Size, share: number) => (typeof size === 'number' ? Math.round(size * share) : `calc(${size} * ${share})`)

export function Icon({ name, size = 24 }: { name: IconName; size?: Size }) {
  const Glyph = icons[name]
  return <Glyph className={styles.icon} style={{ width: size, height: size }} strokeWidth={1.5} aria-hidden="true" />
}

/** An app icon: a logo in full colour, or a glyph on a tile. */
export function AppIcon({ icon, size }: { icon: AppIconContent; size: Size }) {
  const box = { width: size, height: size, borderRadius: part(size, 0.18) }
  if ('logo' in icon) {
    const { logo, fills = 1, tile } = icon
    const share = `${fills * 100}%`
    return (
      <span className={fills < 1 ? `${styles.tile} ${styles.edge}` : styles.tile} style={{ ...box, background: tile }} aria-hidden="true">
        <img src={logos[logo]} alt="" style={{ width: share, height: share, objectFit: fills < 1 ? 'contain' : undefined }} />
      </span>
    )
  }
  return (
    <span className={styles.tile} style={box} aria-hidden="true">
      <Icon name={icon.glyph} size={part(size, 0.48)} />
    </span>
  )
}
