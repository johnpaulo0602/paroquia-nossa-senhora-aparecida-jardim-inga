import type { ReactNode } from 'react'

import { Icon } from './Icon'
import styles from './SelectField.module.css'

/**
 * Wraps a native <select> and draws its arrow. The browser's own arrow sits flush against
 * the border; this one keeps the same inset as the text. The select stays native, so the
 * phone's picker, the keyboard and forms without JavaScript keep working.
 */
export function SelectField({
  children,
  inline = false,
  className,
}: {
  children: ReactNode
  /** Size to the select (e.g. one with a min-width) instead of filling the row. */
  inline?: boolean
  className?: string
}) {
  const classes = [styles.wrap, inline ? styles.inline : null, className].filter(Boolean).join(' ')
  return (
    <span className={classes}>
      {children}
      <Icon className={styles.arrow} name="chevron-down" />
    </span>
  )
}
