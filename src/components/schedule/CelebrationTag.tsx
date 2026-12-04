import { Icon, type IconName } from '@/components/site/Icon'

import type { TagKind } from './labels'
import styles from './schedule.module.css'

const icons: Record<TagKind, IconName> = {
  feast: 'sparkles',
  extra: 'plus',
  changed: 'clock',
  cancelled: 'x',
}

/** A feast, extra, special time or cancellation, told apart by icon and text (not color alone). */
export function CelebrationTag({ kind, children }: { kind: TagKind; children: React.ReactNode }) {
  return (
    <span className={styles.tag} data-kind={kind}>
      <Icon name={icons[kind]} />
      {children}
    </span>
  )
}
