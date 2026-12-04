import { addDays, weekdayOf } from '@/lib/agenda'
import {
  celebrationTypeLabels,
  formatTime,
  weekdayWords,
  type CelebrationType,
  type DayCelebration,
} from '@/lib/schedule'

/** "missa", "confissão", … for sentences such as "Não há missa hoje". */
export const typeNouns: Record<CelebrationType, string> = {
  mass: 'missa',
  confession: 'confissão',
  adoration: 'adoração',
  other: 'celebração',
}

/** Section titles: "Missas de hoje", "Confissões de sábado", "Adoração de hoje". */
export const typeTitles: Record<CelebrationType, string> = {
  mass: 'Missas',
  confession: 'Confissões',
  adoration: 'Adoração',
  other: 'Celebrações',
}

export const monthShort = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)

/** "hoje", "domingo", "segunda" — how a day is called next to "Missas de". */
export const dayWord = (date: string, today: string) => (date === today ? 'hoje' : weekdayWords[weekdayOf(date)])

/** "neste domingo", "nesta segunda". */
export const inThisDay = (date: string) => {
  const index = weekdayOf(date)
  return `${index === 0 || index === 6 ? 'neste' : 'nesta'} ${weekdayWords[index]}`
}

/** "Amanhã · sábado", "Domingo · 6 de dezembro". */
export const relativeDayLabel = (date: string, today: string) => {
  const weekday = weekdayWords[weekdayOf(date)]
  if (date === addDays(today, 1)) return `Amanhã · ${weekday}`
  if (date === today) return `Hoje · ${weekday}`
  return `${capitalize(weekday)} · ${Number(date.slice(8))} de ${['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'][Number(date.slice(5, 7)) - 1]}`
}

/** The eyebrow of a card: the rule's or the extra celebration's own name. */
export const celebrationName = (item: Pick<DayCelebration, 'title' | 'celebrationType'>) =>
  item.title?.trim() || celebrationTypeLabels[item.celebrationType]

export type TagKind = 'feast' | 'extra' | 'changed' | 'cancelled'
export type Tag = { kind: TagKind; text: string }

/** Feast, extra, special time and cancellation, in that order. */
export function celebrationTags(item: DayCelebration): Tag[] {
  const tags: Tag[] = []
  if (item.feastName) tags.push({ kind: 'feast', text: item.feastName })
  if (item.status === 'extra') tags.push({ kind: 'extra', text: item.celebrationType === 'mass' ? 'Missa extra' : 'Celebração extra' })
  if (item.status === 'changed' && item.previousTime)
    tags.push({ kind: 'changed', text: `Horário especial · normalmente ${formatTime(item.previousTime)}` })
  if (item.status === 'cancelled') tags.push({ kind: 'cancelled', text: `Não haverá ${typeNouns[item.celebrationType]} neste dia` })
  return tags
}
