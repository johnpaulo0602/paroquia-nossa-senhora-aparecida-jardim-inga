import Link from 'next/link'

import { Icon } from '@/components/site/Icon'
import { weekdayNames } from '@/lib/agenda'
import { directionsURL } from '@/lib/schedule-data'
import { formatTimeRange, weeklySummary, type CelebrationType, type WeeklySlot } from '@/lib/schedule'
import type { Community } from '@/payload-types'

import { ChapelMemory } from './ChapelMemory'
import { typeNouns } from './labels'
import styles from './schedule.module.css'

/**
 * Phones, "Por capela": one entry per community that opens and closes. Closed, it shows the
 * week in one line; open, one line per day, each time opening the details panel.
 */
export function CommunityAccordion({
  communities,
  week,
  type,
  openSlug,
  slotHref,
  className,
}: {
  communities: Community[]
  week: Map<string, WeeklySlot[][]>
  type: CelebrationType
  openSlug: string | null
  slotHref: (slot: WeeklySlot) => string
  className?: string
}) {
  return (
    <section aria-label="Horários por capela" className={className}>
      <ul className={styles.accordion} data-chapel-list="">
        {communities.map((community) => {
          const days = week.get(String(community.id))
          const summary = weeklySummary(days)
          const directions = directionsURL(community)
          return (
            <li key={community.id}>
              <details data-chapel={community.slug ?? String(community.id)} open={openSlug === community.slug || undefined}>
                <summary>
                  <span>
                    <span className={styles.accordionName}>{community.name}</span>
                    <span className={styles.accordionSummary}>{summary ?? `Sem ${typeNouns[type]} fixa`}</span>
                  </span>
                  <Icon className={styles.accordionChevron} name="chevron-down" />
                </summary>
                <div className={styles.accordionBody}>
                  {days ? (
                    <ul className={styles.accordionDays}>
                      {days.map((slots, index) =>
                        slots.length ? (
                          <li key={index}>
                            <span>{weekdayNames[index].replace('-feira', '')}</span>
                            <span className={styles.pills}>
                              {slots.map((slot) => (
                                <Link
                                  aria-haspopup="dialog"
                                  aria-label={`${slot.rule.title}, ${weekdayNames[index].toLowerCase()}${slot.tag ? ` (${slot.tag})` : ''} às ${formatTimeRange(slot.time, slot.endTime)}, ${community.name}. Ver detalhes`}
                                  className={styles.pill}
                                  data-opener={`${slot.rule.id}-capela`}
                                  data-sunday={index === 0 || undefined}
                                  href={slotHref(slot)}
                                  key={slot.rule.id}
                                  scroll={false}
                                >
                                  {formatTimeRange(slot.time, slot.endTime).replace(' às ', '–')}
                                  {slot.tag && <span className={styles.pillTag}>{slot.tag}</span>}
                                </Link>
                              ))}
                            </span>
                          </li>
                        ) : null,
                      )}
                    </ul>
                  ) : (
                    <p className={styles.accordionNone}>Sem {typeNouns[type]} fixa nesta comunidade. Consulte a secretaria.</p>
                  )}
                  {directions && (
                    <a className={styles.textLink} href={directions} rel="noopener noreferrer" target="_blank">
                      <Icon name="navigation" />
                      Como chegar
                      <span className="sr-only"> (abre o Google Maps em nova aba)</span>
                    </a>
                  )}
                </div>
              </details>
            </li>
          )
        })}
      </ul>
      <ChapelMemory chosen={openSlug} />
    </section>
  )
}
