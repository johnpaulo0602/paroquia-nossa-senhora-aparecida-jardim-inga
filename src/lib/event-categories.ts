import type { IconName } from '@/components/site/Icon'

/** Event types shown as labels and filters on /agenda. Told apart by text and icon, never by color. */
export const eventCategories = [
  { value: 'celebration', label: 'Celebração', icon: 'cross' },
  { value: 'formation', label: 'Formação', icon: 'book-open' },
  { value: 'pastoral', label: 'Pastoral', icon: 'users' },
  { value: 'community', label: 'Comunidade', icon: 'heart-handshake' },
] as const satisfies readonly { value: string; label: string; icon: IconName }[]

export type EventCategory = (typeof eventCategories)[number]['value']

export const eventCategoryOptions = eventCategories.map(({ label, value }) => ({ label, value }))

export const isEventCategory = (value: unknown): value is EventCategory =>
  eventCategories.some((category) => category.value === value)

export const eventCategory = (value: string | null | undefined) =>
  eventCategories.find((category) => category.value === value) ?? null
