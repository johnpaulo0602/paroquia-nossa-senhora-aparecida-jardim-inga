import Link from 'next/link'

import { dayLabel, eventsOnDay, monthTitle, parishDateKey, parishHour, weekdayNames, weekdayShort, type GridDay } from '@/lib/agenda'
import type { Event } from '@/payload-types'
import { occurrenceKey } from '@/lib/event-occurrences'

import styles from './agenda.module.css'

/**
 * The month calendar. Each day is one link that selects it (`?dia=`); it shows up to two
 * events as "19h30 Title" pills, then "+N mais". At tablet and phone widths the pills give
 * way to a dot and the cells shrink to 44px.
 */
export function MonthGrid({
  month,
  grid,
  events,
  today,
  selected,
  dayHref,
}: {
  month: string
  grid: GridDay[][]
  events: Event[]
  today: string
  selected: string | null
  dayHref: (key: string) => string
}) {
  return (
    <table className={styles.monthGrid}>
      <caption className="sr-only">{monthTitle(month)}</caption>
      <thead>
        <tr>
          {weekdayNames.map((name, index) => (
            <th abbr={name} key={name} scope="col">
              <span className={styles.weekdayLong}>{weekdayShort[index]}</span>
              <span aria-hidden="true" className={styles.weekdayLetter}>
                {name.charAt(0)}
              </span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {grid.map((week) => (
          <tr key={week[0].key}>
            {week.map((day) => {
              if (!day.inMonth) return <td className={styles.gridBlank} key={day.key} />
              const dayEvents = eventsOnDay(events, day.key)
              return (
                <td key={day.key}>
                  <Link
                    aria-current={day.key === selected ? 'date' : undefined}
                    className={styles.gridDay}
                    data-event={dayEvents.length > 0 || undefined}
                    data-past={day.key < today || undefined}
                    data-today={day.key === today || undefined}
                    href={dayHref(day.key)}
                    scroll={false}
                  >
                    <span className={styles.gridNumber}>{day.day}</span>
                    {/* Name: the visible number and pills, plus the date for screen readers. */}
                    <span className="sr-only">
                      {dayLabel(day.key, { today, hasEvents: dayEvents.length > 0 }).replace(/^\d+/, '')}
                    </span>
                    {dayEvents.slice(0, 2).map((event) => (
                      <span className={styles.gridPill} key={occurrenceKey(event)}>
                        {parishDateKey(event.startsAt) === day.key && <strong>{parishHour(event.startsAt)} </strong>}
                        {event.title || 'Evento paroquial'}
                      </span>
                    ))}
                    {dayEvents.length > 2 && <span className={styles.gridMore}>+{dayEvents.length - 2} mais</span>}
                  </Link>
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
