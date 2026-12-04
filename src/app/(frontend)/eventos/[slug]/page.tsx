import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { communityForEvent, eventLocation, fullEventDate } from '@/components/events/content'
import { MediaImage } from '@/components/site/MediaImage'
import { JsonLd } from '@/components/site/JsonLd'
import { RichText } from '@/components/site/RichText'
import { isDateKey } from '@/lib/agenda'
import { formatParishDate, formatParishTime } from '@/lib/dates'
import { isRecurring } from '@/lib/event-occurrences'
import { getCMS } from '@/lib/payload'
import { breadcrumbJsonLd, canonical, eventJsonLd } from '@/lib/seo'
import {
  normalizeSchedule,
  occurrenceDates,
  occurrenceTimes,
  occurrencesBetween,
  repeatLabel,
  scheduleSummary,
  shortDateLabel,
  upcomingOccurrences,
  type OccurrenceTimes,
} from '@/lib/recurrence'
import type { Event } from '@/payload-types'

import styles from '@/components/events/events.module.css'
import { Icon } from '@/components/site/Icon'
import { OriginBadge } from '@/components/site/OriginBadge'

export const dynamic = 'force-dynamic'

type PageProps = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ data?: string | string[] }>
}

const UPCOMING_COUNT = 6

/** The last date of a series that has ended (or the first, if it never happened). */
const lastOccurrence = (event: Event) => {
  const rule = normalizeSchedule(event)
  if (!rule) return null
  const until = rule.repeatUntil ?? rule.startDate
  const last = occurrenceDates(event, rule.startDate, until).at(-1)
  return last ? occurrenceTimes(event, last) : null
}

/**
 * Which date the page shows: the one in `?data=` when the series has it, otherwise the next
 * one. A one-time event is always its own date.
 */
function pickOccurrence(event: Event, requested: string | null, now: Date) {
  if (!isRecurring(event)) {
    const single: OccurrenceTimes = { date: '', startsAt: event.startsAt, endsAt: event.endsAt }
    return { occurrence: single, upcoming: [] as OccurrenceTimes[], missing: false }
  }
  const upcoming = upcomingOccurrences(event, now, UPCOMING_COUNT + 1)
  const chosen = requested ? occurrencesBetween(event, requested, requested).find((item) => item.date === requested) : undefined
  const occurrence = chosen ?? upcoming[0] ?? lastOccurrence(event) ?? { date: '', startsAt: event.startsAt, endsAt: event.endsAt }
  return {
    occurrence,
    upcoming: upcoming.filter((item) => item.date !== occurrence.date).slice(0, UPCOMING_COUNT),
    missing: Boolean(requested) && !chosen,
  }
}

const getEvent = cache(async (slug: string): Promise<Event | null> => {
  const payload = await getCMS()
  const result = await payload.find({
    collection: 'events',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    draft: false,
    overrideAccess: false,
  })
  return result.docs[0] || null
})

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const event = await getEvent((await params).slug)
  if (!event) return { title: 'Evento não encontrado' }
  const when = isRecurring(event) ? scheduleSummary(event) : `em ${fullEventDate(event.startsAt)}`
  const title = event.title || 'Evento paroquial'
  const date = formatParishDate(event.startsAt, { day: 'numeric', month: 'long', year: 'numeric' })
  return {
    // A one-time event carries its date, so separate editions of the same meeting do not
    // share one title in search results (without the site suffix, which would run too long).
    title: isRecurring(event) ? title : { absolute: `${title} — ${date}` },
    description: event.summary || `Detalhes do evento ${when}.`,
    ...canonical(`/eventos/${encodeURIComponent(event.slug)}`),
  }
}

export default async function EventPage({ params, searchParams }: PageProps) {
  const event = await getEvent((await params).slug)
  if (!event) notFound()

  const requested = (await searchParams).data
  const requestedDate = typeof requested === 'string' && isDateKey(requested) ? requested : null
  const now = new Date()
  const recurring = isRecurring(event)
  const { occurrence, upcoming, missing } = pickOccurrence(event, requestedDate, now)
  const repeat = repeatLabel(event)
  const repeatUntil = normalizeSchedule(event)?.repeatUntil

  const title = event.title || 'Evento paroquial'
  const community = communityForEvent(event)
  const pastoral = event.pastoral && typeof event.pastoral === 'object' ? event.pastoral : null
  const cover = event.cover && typeof event.cover === 'object' ? event.cover : null
  const ended = recurring
    ? upcoming.length === 0 && new Date(occurrence.endsAt) < now
    : new Date(event.endsAt) < now
  const startDay = fullEventDate(occurrence.startsAt)
  const endDay = fullEventDate(occurrence.endsAt)
  const eventPath = `/eventos/${encodeURIComponent(event.slug)}`
  let registrationUrl: string | null = null
  if (event.registrationUrl) {
    try {
      const url = new URL(event.registrationUrl)
      if (url.protocol === 'https:' || url.protocol === 'http:') registrationUrl = url.toString()
    } catch {
      registrationUrl = null
    }
  }

  return (
    <div className="page">
      <div className="container">
        <JsonLd data={eventJsonLd(event, eventPath, occurrence, eventLocation(event))} />
        <JsonLd data={breadcrumbJsonLd([['Agenda', '/agenda'], [title, eventPath]])} />
        <Link className={styles.backLink} href="/agenda"><Icon name="arrowLeft" /> Agenda paroquial</Link>
        <header className={styles.detailHeader}>
          <span className="eyebrow">Agenda paroquial</span>
          <h1>{title}</h1>
          <OriginBadge origin={event.origin} />
          {event.summary && <p>{event.summary}</p>}
        </header>

        {missing && requestedDate && (
          <p className="notice">
            Este evento não acontece em {shortDateLabel(requestedDate)}. Abaixo, {ended ? 'a última data' : 'a próxima data'}.
          </p>
        )}
        {ended &&
          (recurring ? (
            <p className="notice">Este evento não tem mais datas previstas. As informações permanecem disponíveis no arquivo.</p>
          ) : (
            <p className="notice">Este evento já aconteceu. As informações permanecem disponíveis no arquivo.</p>
          ))}

        {cover && (
          <figure className={styles.detailCover}>
            <MediaImage image={cover} alt={cover.alt || title} sizes="(max-width: 1200px) 100vw, 1200px" />
            {(cover.caption || cover.credit) && <figcaption>{[cover.caption, cover.credit].filter(Boolean).join(' · ')}</figcaption>}
          </figure>
        )}

        <div className={styles.detailGrid}>
          <aside className={styles.facts} aria-label="Informações do evento">
            <dl>
              {repeat && (
                <div>
                  <dt>Quando</dt>
                  <dd>
                    {repeat}
                    {repeatUntil ? `, até ${shortDateLabel(repeatUntil)}` : ''}
                  </dd>
                </div>
              )}
              <div>
                <dt>{!recurring || (requestedDate && !missing) ? 'Data' : ended ? 'Última data' : 'Próxima data'}</dt>
                <dd>{startDay === endDay ? startDay : `De ${startDay} a ${endDay}`}</dd>
              </div>
              <div><dt>Horário</dt><dd>{formatParishTime(occurrence.startsAt)} às {formatParishTime(occurrence.endsAt)}</dd></div>
              {community && <div><dt>Comunidade</dt><dd>{community.name}</dd></div>}
              <div><dt>Local</dt><dd>{eventLocation(event)}</dd></div>
              {pastoral && (
                <div>
                  <dt>Quem organiza</dt>
                  <dd><Link href={`/pastorais/${encodeURIComponent(pastoral.slug)}`}>{pastoral.title}</Link></dd>
                </div>
              )}
              {upcoming.length > 0 && (
                <div>
                  <dt>{requestedDate && !missing ? 'Outras datas' : 'Datas seguintes'}</dt>
                  <dd>
                    <ul className={styles.upcomingDates}>
                      {upcoming.map((item) => (
                        <li key={item.date}>
                          <Link href={`${eventPath}?data=${item.date}`}>
                            <time dateTime={item.startsAt}>{fullEventDate(item.startsAt)}</time>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
            </dl>
            <div className={styles.eventActions}>
              <a className="button" href={`${eventPath}/ics`}>
                {recurring ? 'Adicionar todas as datas ao calendário' : 'Adicionar ao calendário'}
              </a>
              {registrationUrl && <a className="button button-secondary" href={registrationUrl} target="_blank" rel="noopener noreferrer">Acessar inscrição <Icon name="external" /></a>}
            </div>
            <p className={styles.factsHelp}>O arquivo usa o horário de Brasília e pode ser aberto em aplicativos de calendário compatíveis.</p>
          </aside>

          <div>
            {event.body && (
              <section className={styles.detailBody} aria-labelledby="event-details-title">
                <h2 id="event-details-title">Sobre o evento</h2>
                <RichText content={event.body} />
              </section>
            )}
            <section className={styles.participation} aria-labelledby="participation-title">
              <h2 id="participation-title">Informações para participar</h2>
              {event.participationInfo ? <RichText content={event.participationInfo} /> : <p>Consulte a secretaria para confirmar as orientações de participação.</p>}
              <p><Link href="/contato">Fale com a secretaria <Icon name="arrow" /></Link></p>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
