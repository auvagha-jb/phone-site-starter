import type { Block, Page } from '../../content/types'
import { PageFrame } from './PageFrame'
import styles from './PageView.module.css'

export function PageView({ page, onBack }: { page: Page; onBack: () => void }) {
  return (
    <PageFrame title={page.title} onBack={onBack}>
      {page.lead && <p className={styles.lead}>{page.lead}</p>}
      {page.body?.map((block, i) => (
        <BlockView key={i} block={block} />
      ))}
    </PageFrame>
  )
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'text':
      return <p>{block.text}</p>
    case 'list':
      return (
        <ul className={styles.list}>
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )
    case 'terms':
      return (
        <dl className={styles.terms}>
          {block.items.map((item) => (
            <div key={item.term}>
              <dt>{item.term}</dt>
              <dd>{item.text}</dd>
            </div>
          ))}
        </dl>
      )
    case 'entries':
      return (
        <div className={styles.entries}>
          {block.items.map((item) => (
            <section key={item.title}>
              <h2 className={styles.entryTitle}>{item.title}</h2>
              {item.meta && <p className={styles.meta}>{item.meta}</p>}
              <p className={styles.entryText}>{item.text}</p>
            </section>
          ))}
        </div>
      )
  }
}
