import { Icon, type IconName } from './Icon'
import styles from './base.module.css'

/**
 * A content icon in its box: 40, 44 or 48px, radius 12px, the Lucide icon at 45% of the box.
 * - `soft`: `--blue-100` with a navy icon (content on light surfaces);
 * - `solid`: navy with a white icon (shortcuts);
 * - `gold`: translucent gold with a `--gold-300` icon, on navy bands only.
 * A content icon never stands alone: it always sits in one of these. Decorative (aria-hidden).
 */
export type IconTileTone = 'soft' | 'solid' | 'gold'

export function IconTile({
  name,
  size = 44,
  tone = 'soft',
  className,
}: {
  name: IconName
  size?: 40 | 44 | 48
  tone?: IconTileTone
  className?: string
}) {
  const classes = [styles.tile, size === 48 ? styles.tile48 : size === 40 ? styles.tile40 : styles.tile44, styles[tone], className]
    .filter(Boolean)
    .join(' ')
  return (
    <span aria-hidden="true" className={classes}>
      <Icon name={name} />
    </span>
  )
}
