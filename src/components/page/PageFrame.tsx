import { useEffect, useRef, type ReactNode } from 'react'
import { usePlace } from '../../lib/place'
import { Icon } from '../Icon'
import styles from './PageFrame.module.css'

interface Props {
  title: string
  onBack: () => void
  children: ReactNode
}

/** The frame every page shares: Back and the title on top, then the page. */
export function PageFrame({ title, onBack, children }: Props) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [])
  const scroller = useRef<HTMLDivElement>(null)
  usePlace(scroller)
  return (
    <div className={styles.frame}>
      <header className={styles.bar}>
        <button type="button" className={styles.back} aria-label="Back to home" onClick={onBack}>
          <Icon name="back" size={26} />
        </button>
        <h1 ref={heading} tabIndex={-1} className={styles.title}>
          {title}
        </h1>
      </header>
      <div ref={scroller} className={styles.scroll} data-scroll={title}>
        <div className={styles.content}>{children}</div>
      </div>
    </div>
  )
}
