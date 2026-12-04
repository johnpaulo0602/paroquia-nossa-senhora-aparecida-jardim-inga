import { formatTime } from './schedule'

type HoursRow = {
  weekday: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'
  opensAt?: string | null
  closesAt?: string | null
  secondOpensAt?: string | null
  secondClosesAt?: string | null
}

const order: HoursRow['weekday'][] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
const names: Record<HoursRow['weekday'], string> = {
  monday: 'segunda',
  tuesday: 'terça',
  wednesday: 'quarta',
  thursday: 'quinta',
  friday: 'sexta',
  saturday: 'sábado',
  sunday: 'domingo',
}

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)

const periods = (row: HoursRow) =>
  [
    row.opensAt && row.closesAt ? `das ${formatTime(row.opensAt)} às ${formatTime(row.closesAt)}` : null,
    row.secondOpensAt && row.secondClosesAt
      ? `das ${formatTime(row.secondOpensAt)} às ${formatTime(row.secondClosesAt)}`
      : null,
  ]
    .filter(Boolean)
    .join(' e ')

/**
 * The secretariat's opening hours in one line, consecutive days with the same hours grouped:
 * "Terça a sexta, das 08h00 às 17h00 · Sábado, das 08h00 às 12h00". Null without hours.
 */
export function secretariatHoursSummary(rows: HoursRow[] | null | undefined) {
  const sorted = [...(rows ?? [])]
    .filter((row) => periods(row))
    .sort((a, b) => order.indexOf(a.weekday) - order.indexOf(b.weekday))
  const groups: { days: HoursRow['weekday'][]; text: string }[] = []
  for (const row of sorted) {
    const text = periods(row)
    const last = groups.at(-1)
    const consecutive = last && order.indexOf(row.weekday) === order.indexOf(last.days.at(-1)!) + 1
    if (last && consecutive && last.text === text) last.days.push(row.weekday)
    else groups.push({ days: [row.weekday], text })
  }
  if (!groups.length) return null
  return groups
    .map(({ days, text }) => {
      const label =
        days.length === 1
          ? names[days[0]]
          : days.length === 2
            ? `${names[days[0]]} e ${names[days[1]]}`
            : `${names[days[0]]} a ${names[days.at(-1)!]}`
      return `${capitalize(label)}, ${text}`
    })
    .join(' · ')
}
