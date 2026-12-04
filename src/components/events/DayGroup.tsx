import { Icon } from '@/components/site/Icon'
import { dayHeading, relativeDay } from '@/lib/agenda'
import type { Event } from '@/payload-types'
import { occurrenceKey } from '@/lib/event-occurrences'

import styles from './agenda.module.css'
import { EventRow } from './EventRow'

export const dayAnchor = (date: string) => `dia-${date}`

/** A day of the list: "Terça-feira, 8 de dezembro · hoje", its masses (optional) and events. */
export function DayGroup({
  date,
  events,
  masses,
  today,
  selected,
}: {
  date: string
  events: Event[]
  masses: string | null
  today: string
  selected: boolean
}) {
  const relative = relativeDay(date, today)

  return (
    <section
      aria-labelledby={`${dayAnchor(date)}-titulo`}
      className={selected ? `${styles.dayGroup} ${styles.dayGroupSelected}` : styles.dayGroup}
      id={dayAnchor(date)}
    >
      <h2 className={styles.dayTitle} id={`${dayAnchor(date)}-titulo`}>
        <span>{dayHeading(date)}</span>
        {relative && <span className={styles.dayRelative}>{relative}</span>}
      </h2>
      {masses && (
        <p className={styles.massLine}>
          <Icon name="clock" />
          <span>
            <strong>Missas:</strong> {masses}
          </span>
        </p>
      )}
      {events.length > 0 ? (
        events.map((event) => <EventRow day={date} event={event} key={occurrenceKey(event)} />)
      ) : (
        <p className={styles.dayEmpty}>Nenhum evento especial neste dia.</p>
      )}
    </section>
  )
}
