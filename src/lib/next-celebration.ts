import type { Payload } from 'payload'

import { getParishDateParts } from './dates'
import { loadCelebrationRules, resolveCelebrationsForDates } from './celebrations'

export type NextCelebration = {
  date: string
  time: string
  title: string
  communityName: string | null
  /** 'today' | 'tomorrow' | weekday name in Portuguese */
  relativeDay: string
}

const weekdayNames = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']
const dateAtNoon = (value: string) => new Date(`${value}T12:00:00.000Z`)
const dateKey = (date: Date) => date.toISOString().slice(0, 10)

/**
 * The next public celebration from now (parish time zone), looking a week ahead.
 * Uses the same resolver as /horarios, so weekly rules and exceptions agree.
 */
export async function getNextCelebration(
  payload: Payload,
  now = new Date(),
): Promise<NextCelebration | null> {
  const parts = getParishDateParts(now)
  const pad = (value: number) => String(value).padStart(2, '0')
  const today = `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`
  const nowTime = `${pad(parts.hour)}:${pad(parts.minute)}`
  const dates = Array.from({ length: 8 }, (_, index) => {
    const date = dateAtNoon(today)
    date.setUTCDate(date.getUTCDate() + index)
    return dateKey(date)
  })

  const { rules, exceptions } = await loadCelebrationRules(payload, { from: today, to: dates.at(-1)! })
  const byDate = resolveCelebrationsForDates(rules, exceptions, dates)

  for (const date of dates) {
    const next = byDate.get(date)?.find(
      (item) => date > today || item.time > nowTime,
    )
    if (!next) continue

    const community = typeof next.community === 'object' ? next.community.name : null
    return {
      date,
      time: next.time,
      title: next.title,
      communityName: community ?? null,
      relativeDay:
        date === dates[0]
          ? 'Hoje'
          : date === dates[1]
            ? 'Amanhã'
            : weekdayNames[dateAtNoon(date).getUTCDay()],
    }
  }

  return null
}
