import Link from 'next/link'

import { Icon } from '@/components/site/Icon'
import { parishDateKey, shortDate, parishHour, untilLabel } from '@/lib/agenda'
import { eventCategory } from '@/lib/event-categories'
import { eventHref } from '@/lib/event-occurrences'
import type { Event } from '@/payload-types'

import styles from './agenda.module.css'
import { eventLocation } from './content'

/** One event in the agenda: time, title, place, type label and "Salvar" (.ics). */
export function EventRow({ event, day, compact = false }: { event: Event; day?: string; compact?: boolean }) {
  const title = event.title || 'Evento paroquial'
  const href = eventHref(event)
  const icsHref = `/eventos/${encodeURIComponent(event.slug)}/ics`
  const category = eventCategory(event.category)
  const startedEarlier = day ? parishDateKey(event.startsAt) < day : false
  const until = untilLabel(event)

  return (
    <article className={compact ? `${styles.eventRow} ${styles.eventRowCompact}` : styles.eventRow}>
      <p className={styles.eventTime}>
        {startedEarlier ? (
          <span className={styles.eventTimeMain}>Desde {shortDate(parishDateKey(event.startsAt))}</span>
        ) : (
          <time className={styles.eventTimeMain} dateTime={event.startsAt}>
            {parishHour(event.startsAt)}
          </time>
        )}
        {until && <span className={styles.eventUntil}>{until}</span>}
      </p>
      <div className={styles.eventMain}>
        <h3 className={styles.eventTitle}>
          <Link href={href}>{title}</Link>
        </h3>
        <p className={styles.eventMeta}>
          <span className={styles.eventPlace}>
            <Icon name="map-pin" />
            {eventLocation(event)}
          </span>
          {category && (
            <span className={styles.typeTag}>
              <Icon name={category.icon} />
              {category.label}
            </span>
          )}
        </p>
      </div>
      {!compact && (
        <a className={styles.saveButton} href={icsHref} aria-label={`Salvar ${title} no meu calendário`}>
          <Icon name="calendar-plus" />
          Salvar
        </a>
      )}
    </article>
  )
}
