import Link from 'next/link'

import { Icon } from '@/components/site/Icon'
import { communityOf, formatTime, type DayCelebration } from '@/lib/schedule'

import { CelebrationTag } from './CelebrationTag'
import { celebrationName, celebrationTags } from './labels'
import styles from './schedule.module.css'

/**
 * One celebration of the chosen day. The whole card opens the details dialog. Its accessible name is
 * its own text (time, name, place, tags) plus a hidden hint, so the name read out matches what is on
 * screen (WCAG 2.5.3); the hidden full stops make screen readers pause between the parts.
 */
export function CelebrationCard({ item, href }: { item: DayCelebration; href: string }) {
  const community = communityOf(item.community)
  const tags = celebrationTags(item)

  return (
    <Link
      aria-haspopup="dialog"
      className={styles.card}
      data-opener={`${item.id}-${item.date}`}
      data-status={item.status}
      href={href}
      scroll={false}
    >
      <span className={styles.cardTime}>
        <time dateTime={`${item.date}T${item.time}:00-03:00`}>{formatTime(item.time)}</time>
        {item.endTime && item.status !== 'cancelled' && <span className={styles.cardUntil}>até {formatTime(item.endTime)}</span>}
        <span className="sr-only">. </span>
      </span>
      <span className={styles.cardBody}>
        <span className={styles.cardType}>{celebrationName(item)}</span>
        <span className="sr-only">. </span>
        <span className={styles.cardPlace}>{community?.name || 'Comunidade'}</span>
        {community?.region && (
          <span className={styles.cardRegion}>
            <Icon name="map-pin" />
            {community.region}
          </span>
        )}
        <span className="sr-only">. </span>
        {tags.length > 0 && (
          <span className={styles.tags}>
            {tags.map((tag) => (
              <CelebrationTag key={tag.kind} kind={tag.kind}>
                {tag.text}
              </CelebrationTag>
            ))}
          </span>
        )}
      </span>
      <span className="sr-only">. Ver como chegar e adicionar ao calendário</span>
      <Icon className={styles.cardChevron} name="chevron-right" />
    </Link>
  )
}
