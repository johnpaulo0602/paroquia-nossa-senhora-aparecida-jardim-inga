import type { ReactNode } from 'react'

import styles from './base.module.css'

/**
 * Section heading: eyebrow and h2 on the left, the supporting sentence under the title, and an
 * optional action on the right aligned with the bottom of the title. `tone="dark"` for navy
 * bands (gold eyebrow, white title).
 */
export function SectionHeader({
  eyebrow,
  title,
  titleId,
  intro,
  action,
  tone = 'light',
  className,
}: {
  eyebrow: string
  title: string
  titleId?: string
  intro?: ReactNode
  action?: ReactNode
  tone?: 'light' | 'dark'
  className?: string
}) {
  const classes = [styles.header, tone === 'dark' ? styles.headerDark : '', className].filter(Boolean).join(' ')
  return (
    <div className={classes}>
      <div className={styles.headerRow}>
        <div className={styles.headerCopy}>
          <span className="eyebrow">{eyebrow}</span>
          <h2 id={titleId}>{title}</h2>
        </div>
        {action}
      </div>
      {intro && <p className={styles.headerIntro}>{intro}</p>}
    </div>
  )
}
