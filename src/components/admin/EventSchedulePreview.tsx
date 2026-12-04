'use client'

import { useFormFields } from '@payloadcms/ui'

import {
  occurrenceDates,
  occurrenceLabel,
  scheduleErrors,
  scheduleSummary,
  type EventSchedule,
} from '@/lib/recurrence'

const PREVIEW_COUNT = 8

const todayInParish = () => new Date(Date.now() - 3 * 3_600_000).toISOString().slice(0, 10)

const addYears = (key: string, years: number) => `${Number(key.slice(0, 4)) + years}${key.slice(4)}`

/**
 * Live check of "Data e horário": the rule in one sentence and the next dates it produces,
 * so whoever fills the form sees right away if "todo mês" landed on the day they meant.
 */
export function EventSchedulePreview() {
  const schedule = useFormFields(([fields]): EventSchedule => {
    const value = (path: string) => fields[path]?.value
    const skipRows = Number(value('skipDates') ?? 0)
    return {
      startDate: value('startDate') as string | null,
      startTime: value('startTime') as string | null,
      endTime: value('endTime') as string | null,
      multiDay: value('multiDay') as boolean | null,
      endDate: value('endDate') as string | null,
      repeat: value('repeat') as EventSchedule['repeat'],
      weekdays: value('weekdays') as EventSchedule['weekdays'],
      monthlyMode: value('monthlyMode') as EventSchedule['monthlyMode'],
      repeatUntil: value('repeatUntil') as string | null,
      skipDates: Array.from({ length: Number.isFinite(skipRows) ? skipRows : 0 }, (_, index) => ({
        date: value(`skipDates.${index}.date`) as string | null,
      })),
    }
  })

  const errors = scheduleErrors(schedule)
  const summary = errors.length ? null : scheduleSummary(schedule)
  const repeats = Boolean(schedule.repeat) && schedule.repeat !== 'none'
  const today = todayInParish()
  const from = schedule.startDate && schedule.startDate.slice(0, 10) > today ? schedule.startDate.slice(0, 10) : today
  const next = summary && repeats ? occurrenceDates(schedule, from, addYears(from, 3)).slice(0, PREVIEW_COUNT) : []

  return (
    <div
      aria-live="polite"
      style={{
        border: '1px solid var(--theme-elevation-150)',
        borderRadius: 'var(--style-radius-m, 4px)',
        background: 'var(--theme-elevation-50)',
        padding: 'calc(var(--base) * 0.8)',
        marginBottom: 'var(--base)',
      }}
    >
      <p style={{ margin: 0, fontWeight: 600 }}>Como vai aparecer no site</p>
      {errors.length > 0 ? (
        <ul style={{ margin: 'calc(var(--base) * 0.4) 0 0', paddingLeft: '1.2em', color: 'var(--theme-warning-750, inherit)' }}>
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      ) : (
        <>
          <p style={{ margin: 'calc(var(--base) * 0.4) 0 0' }}>{summary}</p>
          {repeats &&
            (next.length > 0 ? (
              <p style={{ margin: 'calc(var(--base) * 0.4) 0 0', color: 'var(--theme-elevation-650)' }}>
                Próximas datas: {next.map(occurrenceLabel).join(' · ')}
              </p>
            ) : (
              <p style={{ margin: 'calc(var(--base) * 0.4) 0 0', color: 'var(--theme-elevation-650)' }}>
                Nenhuma data daqui para frente: a repetição já terminou.
              </p>
            ))}
        </>
      )}
    </div>
  )
}
