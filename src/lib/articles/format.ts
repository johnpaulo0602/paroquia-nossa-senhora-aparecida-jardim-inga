import { getParishDateParts } from '@/lib/dates'

const shortMonths = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
]

/** "4 dez 2026", in the parish time zone. */
export function formatShortDate(value: Date | string): string {
  const { day, month, year } = getParishDateParts(value)
  return `${day} ${shortMonths[month - 1]} ${year}`
}

const particles = new Set(['da', 'das', 'de', 'do', 'dos', 'e'])

/** Initials for an author avatar: first and last names ("Pe. João da Silva" → "JS"). */
export function initials(name: string): string {
  const words = name
    .replace(/\b(pe|pd|dom|frei|ir|dr|dra|sr|sra)\.?\s+/gi, '')
    .split(/\s+/)
    .filter((word) => word && !particles.has(word.toLowerCase()))
  if (!words.length) return ''
  const first = words[0][0]
  const last = words.length > 1 ? words[words.length - 1][0] : ''
  return `${first}${last}`.toUpperCase()
}

/** True when an article was edited more than a day after it was published. */
export function wasUpdated(
  publishedAt: string | null | undefined,
  updatedAt: string | null | undefined,
) {
  if (!publishedAt || !updatedAt) return false
  return new Date(updatedAt).getTime() - new Date(publishedAt).getTime() > 24 * 60 * 60 * 1000
}
