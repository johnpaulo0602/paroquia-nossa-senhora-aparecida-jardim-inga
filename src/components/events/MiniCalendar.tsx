import Link from 'next/link'

import { Icon } from '@/components/site/Icon'
import { Tooltip } from '@/components/ui/Tooltip'
import { dayLabel, monthTitle, weekdayNames, type GridDay } from '@/lib/agenda'

import styles from './agenda.module.css'

type MiniCalendarProps = {
  month: string
  grid: GridDay[][]
  today: string
  selected: string | null
  eventDays: Set<string>
  dayHref: (key: string) => string
  previousHref: string
  nextHref: string
  todayHref: string
  /** id of the month title (an h2), which also names the table. */
  titleId: string
}

/**
 * The month as a table of day links (`?dia=`). Gold dot: a day with events; ring: today;
 * filled navy: the selected day; muted: days already past.
 */
export function MiniCalendar({
  month,
  grid,
  today,
  selected,
  eventDays,
  dayHref,
  previousHref,
  nextHref,
  todayHref,
  titleId,
}: MiniCalendarProps) {
  return (
    <div className={styles.miniCalendar}>
      <div className={styles.monthHeader}>
        <h2 className={styles.monthTitle} id={titleId}>
          {monthTitle(month)}
        </h2>
        <div className={styles.monthNav}>
          <Link className={styles.todayButton} href={todayHref}>
            Hoje
          </Link>
          <Tooltip label="Mês anterior">
            <Link aria-label="Mês anterior" className={styles.iconButton} href={previousHref}>
              <Icon name="chevron-left" />
            </Link>
          </Tooltip>
          <Tooltip label="Próximo mês">
            <Link aria-label="Próximo mês" className={styles.iconButton} href={nextHref}>
              <Icon name="chevron-right" />
            </Link>
          </Tooltip>
        </div>
      </div>
      <table aria-labelledby={titleId} className={styles.miniTable}>
        <thead>
          <tr>
            {weekdayNames.map((name) => (
              <th abbr={name} key={name} scope="col">
                {name.charAt(0)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grid.map((week) => (
            <tr key={week[0].key}>
              {week.map((day) =>
                day.inMonth ? (
                  <td key={day.key}>
                    <Link
                      aria-current={day.key === selected ? 'date' : undefined}
                      aria-label={dayLabel(day.key, { today, hasEvents: eventDays.has(day.key) })}
                      className={styles.miniDay}
                      data-event={eventDays.has(day.key) || undefined}
                      data-past={day.key < today || undefined}
                      data-today={day.key === today || undefined}
                      href={dayHref(day.key)}
                    >
                      {day.day}
                    </Link>
                  </td>
                ) : (
                  <td key={day.key} />
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
