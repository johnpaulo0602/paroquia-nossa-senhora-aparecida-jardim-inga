import Link from 'next/link'

import { Icon } from '@/components/site/Icon'
import { dayLabel, weekdayShort, weekdayOf } from '@/lib/agenda'

import styles from './agenda.module.css'

/**
 * Seven days of one week under the mobile bar. Each day is a `?dia=` link; the arrows (and a
 * sideways swipe, wired by AgendaEnhancer through the data attributes) change the week.
 */
export function WeekStrip({
  days,
  today,
  selected,
  eventDays,
  dayHref,
  previousHref,
  nextHref,
  keepScroll = false,
}: {
  days: string[]
  today: string
  selected: string
  eventDays: Set<string>
  dayHref: (key: string) => string
  previousHref: string
  nextHref: string
  /** Calendar view: stay in place; list view: the links carry a #dia- anchor to scroll to. */
  keepScroll?: boolean
}) {
  return (
    <nav aria-label="Dias da semana" className={styles.weekStrip} data-swipe-next={nextHref} data-swipe-previous={previousHref}>
      <Link aria-label="Semana anterior" className={styles.weekArrow} href={previousHref} scroll={!keepScroll}>
        <Icon name="chevron-left" />
      </Link>
      <ol className={styles.weekDays}>
        {days.map((key) => (
          <li key={key}>
            <Link
              aria-current={key === selected ? 'date' : undefined}
              className={styles.weekDay}
              data-event={eventDays.has(key) || undefined}
              data-past={key < today || undefined}
              data-today={key === today || undefined}
              href={dayHref(key)}
              scroll={!keepScroll}
            >
              <span className={styles.weekDayName}>{weekdayShort[weekdayOf(key)]} </span>
              <span className={styles.weekDayNumber}>{Number(key.slice(8))}</span>
              {/* The name is the visible "Qua 16" plus the rest, for screen readers. */}
              <span className="sr-only">{dayLabel(key, { today, hasEvents: eventDays.has(key) }).replace(/^\d+/, '')}</span>
              <span aria-hidden="true" className={styles.weekDot} />
            </Link>
          </li>
        ))}
      </ol>
      <Link aria-label="Próxima semana" className={styles.weekArrow} href={nextHref} scroll={!keepScroll}>
        <Icon name="chevron-right" />
      </Link>
    </nav>
  )
}
