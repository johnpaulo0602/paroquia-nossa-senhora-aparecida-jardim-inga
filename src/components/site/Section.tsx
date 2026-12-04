import type { HTMLAttributes, ReactNode } from 'react'

import styles from './base.module.css'

/**
 * A full-width band with the 1240px container inside. Background `paper`, `blue-50` or `navy`
 * (navy-800, with the on-dark focus ring). Vertical padding 80px (56px on phones); `compact`
 * is 40px and `flushTop` drops the top padding, for a section that continues the one above.
 */
export type SectionTone = 'paper' | 'blue-50' | 'navy'

const toneClass: Record<SectionTone, string> = {
  paper: styles.paper,
  'blue-50': styles.blue50,
  navy: styles.navy,
}

export function Section({
  tone = 'paper',
  spacing = 'default',
  className,
  innerClassName,
  children,
  ...props
}: HTMLAttributes<HTMLElement> & {
  tone?: SectionTone
  spacing?: 'default' | 'compact' | 'flushTop'
  innerClassName?: string
  children: ReactNode
}) {
  const classes = [
    styles.section,
    toneClass[tone],
    spacing === 'compact' ? styles.compact : '',
    spacing === 'flushTop' ? styles.flushTop : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')
  return (
    <section className={classes} {...props}>
      <div className={innerClassName ? `container ${innerClassName}` : 'container'}>{children}</div>
    </section>
  )
}
