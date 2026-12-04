import type { IconName } from '@/components/site/Icon'
import { monthShort } from '@/components/schedule/labels'
import { addDays, parishDateKey, weekdayOf, weekdayShort } from '@/lib/agenda'
import { weekdayWords } from '@/lib/schedule'
import type { Post } from '@/payload-types'

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)

/** "3 dez 2026" */
export const shortPostDate = (value: string) => {
  const key = parishDateKey(value)
  return `${Number(key.slice(8))} ${monthShort[Number(key.slice(5, 7)) - 1]} ${key.slice(0, 4)}`
}

/** "sexta, 4 dez" */
export const weekdayAndDay = (key: string) =>
  `${weekdayWords[weekdayOf(key)]}, ${Number(key.slice(8))} ${monthShort[Number(key.slice(5, 7)) - 1]}`

/** "Amanhã", or the weekday ("Domingo") for a later day. */
export const relativeWeekday = (key: string, today: string) =>
  key === addDays(today, 1) ? 'Amanhã' : capitalize(weekdayWords[weekdayOf(key)])

/** Date badge parts: "seg", "07", "dez". */
export const dateBadge = (key: string) => ({
  weekday: weekdayShort[weekdayOf(key)].toLowerCase(),
  day: key.slice(8),
  month: monthShort[Number(key.slice(5, 7)) - 1],
})

const formatLabels: Record<Post['format'], string> = {
  news: 'Notícia',
  article: 'Artigo',
  photos: 'Fotos',
  video: 'Vídeo',
}

const categoryLabels: Record<NonNullable<Post['category']>, string> = {
  general: '',
  'church-brazil': 'Igreja no Brasil',
  'pope-vatican': 'Papa e Vaticano',
  'communities-pastorals': 'Comunidades',
  'community-memory': 'Memória',
}

const categoryIcons: Record<NonNullable<Post['category']>, IconName> = {
  general: 'church',
  'church-brazil': 'cross',
  'pope-vatican': 'crown',
  'communities-pastorals': 'users',
  'community-memory': 'book-open',
}

/** The post's subject ("Papa e Vaticano"), or its type ("Notícia") when the subject is general. */
export const postKind = (post: Pick<Post, 'category' | 'format'>) =>
  (post.category && categoryLabels[post.category]) || formatLabels[post.format]

/** Icon shown in place of a missing cover. */
export const postIcon = (post: Pick<Post, 'category'>): IconName => categoryIcons[post.category ?? 'general']
