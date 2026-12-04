import Link from 'next/link'

import { Icon } from '@/components/site/Icon'
import { formatParishDate } from '@/lib/dates'
import { agendaHref, monthName, parishHour, type AgendaState } from '@/lib/agenda'
import { eventCategory } from '@/lib/event-categories'
import type { Community, Event } from '@/payload-types'

import styles from './agenda.module.css'
import { communityForEvent } from './content'

/**
 * When the filters find nothing: say so in context and offer a way out (the next event in
 * the whole parish, all communities, the community's Mass times).
 */
export function AgendaEmpty({
  state,
  community,
  month,
  nextEvent,
}: {
  state: AgendaState
  community: Pick<Community, 'name' | 'slug' | 'type'> | null
  /** Month the visitor is looking at, or null for "from today". */
  month: string | null
  nextEvent: Event | null
}) {
  const category = eventCategory(state.category)
  const period = state.past ? null : month ? `em ${monthName(month)}` : 'nos próximos dias'
  const place = community ? (community.type === 'matrix' ? 'na matriz' : 'nesta capela') : 'na paróquia'

  const title = community
    ? `Nada marcado em ${community.name}`
    : category
      ? `Nenhum evento de ${category.label.toLowerCase()}`
      : state.past
        ? 'Nenhum evento anterior'
        : 'Nada marcado por enquanto'
  const sentence = state.past
    ? `Não encontramos eventos anteriores ${place} com estes filtros.`
    : `Não há eventos especiais ${place}${category ? ` do tipo ${category.label.toLowerCase()}` : ''} ${period}. As missas de rotina seguem o horário de sempre.`

  const nextCommunity = nextEvent ? communityForEvent(nextEvent) : null

  return (
    <div className={styles.empty}>
      <span aria-hidden="true" className={styles.emptyIcon}>
        <Icon name="calendar-x-2" />
      </span>
      <h2 className={styles.emptyTitle}>{title}</h2>
      <p className={styles.emptyText}>{sentence}</p>

      {nextEvent && (community || category) && (
        <Link className={styles.nextCard} href={`/eventos/${encodeURIComponent(nextEvent.slug)}`}>
          <span className={styles.nextEyebrow}>Próximo na paróquia</span>
          <strong>{nextEvent.title || 'Evento paroquial'}</strong>
          <span>
            {formatParishDate(nextEvent.startsAt, { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, (c) =>
              c.toUpperCase(),
            )}{' '}
            · {parishHour(nextEvent.startsAt)}
            {nextCommunity?.name ? ` · ${nextCommunity.name}` : ''}
          </span>
        </Link>
      )}

      <div className={styles.emptyActions}>
        {community ? (
          <Link className="button" href={agendaHref(state, { community: null, page: 1 })}>
            Ver todas as comunidades
          </Link>
        ) : category ? (
          <Link className="button" href={agendaHref(state, { category: null, page: 1 })}>
            Ver todos os tipos
          </Link>
        ) : state.past ? (
          <Link className="button" href={agendaHref(state, { past: false, page: 1 })}>
            Ver próximos eventos
          </Link>
        ) : null}
        <Link
          className={styles.textLink}
          href={community?.slug ? `/horarios?ver=capela&capela=${encodeURIComponent(community.slug)}` : '/horarios'}
        >
          <Icon name="clock" />
          {community
            ? community.type === 'matrix'
              ? 'Horários de missa da matriz'
              : 'Horários de missa desta capela'
            : 'Horários de missa'}
        </Link>
      </div>
    </div>
  )
}
