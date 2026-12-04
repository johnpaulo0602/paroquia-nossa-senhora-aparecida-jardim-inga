import Link from 'next/link'

import { addDays, dayAndMonth, weekdayOf } from '@/lib/agenda'
import { weekdayWords } from '@/lib/schedule'

import { monthShort } from './labels'
import styles from './schedule.module.css'

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)

/** Today, tomorrow and the next three days (plus the chosen day, when it is further away). */
export function pickerDays(today: string, selected: string) {
  const days = Array.from({ length: 5 }, (_, index) => addDays(today, index))
  if (!days.includes(selected)) days.push(selected)
  return days.sort()
}

/** Day buttons of "Missas de hoje": `?dia=` links, the chosen one marked with aria-current. */
export function DayPicker({
  days,
  today,
  selected,
  dayHref,
}: {
  days: string[]
  today: string
  selected: string
  dayHref: (date: string) => string
}) {
  return (
    <nav aria-label="Escolher o dia" className={styles.dayPicker}>
      <ol>
        {days.map((date) => {
          const weekday = weekdayWords[weekdayOf(date)]
          const relative = date === today ? 'Hoje' : date === addDays(today, 1) ? 'Amanhã' : null
          return (
            <li key={date}>
              <Link aria-current={date === selected ? 'date' : undefined} href={dayHref(date)} scroll={false}>
                <strong>{relative ?? capitalize(weekday)}</strong>
                <span aria-hidden="true">
                  {relative ? `${weekday.slice(0, 3)} ${Number(date.slice(8))}` : `${Number(date.slice(8))} ${monthShort[Number(date.slice(5, 7)) - 1]}`}
                </span>
                <span className="sr-only">, {relative ? `${weekday}, ` : ''}{dayAndMonth(date)}</span>
              </Link>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
