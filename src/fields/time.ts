import type { Field } from 'payload'

/** Every quarter hour from `firstHour`:00 to 23:45, stored as "HH:mm" and shown as "19h30". */
const quarterHours = (firstHour: number) =>
  Array.from({ length: (24 - firstHour) * 4 }, (_, index) => {
    const hours = String(firstHour + Math.floor(index / 4)).padStart(2, '0')
    const minutes = String((index % 4) * 15).padStart(2, '0')
    return { label: `${hours}h${minutes}`, value: `${hours}:${minutes}` }
  })

const timeOptions = quarterHours(5)
/** Events can start or end at any hour (vigils, New Year's Eve). */
const allDayTimeOptions = quarterHours(0)

type TimeFieldOptions = {
  name: string
  label: string
  required?: boolean
  description?: string
  width?: string
  condition?: (data: Record<string, unknown>) => boolean
  /** Offer every quarter hour of the day instead of 05:00–23:45. */
  allDay?: boolean
}

/** Time of day picked from a list, so nobody has to type a format. */
export const timeField = ({
  name,
  label,
  required,
  description,
  width,
  condition,
  allDay,
}: TimeFieldOptions): Field => ({
  name,
  label,
  type: 'select',
  required,
  options: allDay ? allDayTimeOptions : timeOptions,
  admin: {
    description,
    width,
    condition,
    placeholder: 'Escolha o horário',
  },
})
