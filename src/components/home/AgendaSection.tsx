import { eventLocation } from '@/components/events/content'
import { Button } from '@/components/site/Button'
import { Icon } from '@/components/site/Icon'
import { Section } from '@/components/site/Section'
import { SectionHeader } from '@/components/site/SectionHeader'
import { SmartLink } from '@/components/site/SmartLink'
import { TextLink } from '@/components/site/TextLink'
import { parishDateKey, parishHour } from '@/lib/agenda'
import { eventHref } from '@/lib/event-occurrences'
import type { HomeEvent } from '@/lib/home'
import { longDate } from '@/lib/schedule'

import { dateBadge } from './format'
import styles from './HomeSections.module.css'

const LITURGY_URL = 'https://liturgia.cancaonova.com/pb/'

/** "20h", or "8h às 17h" when the end is on the same day. */
function timeLabel({ startsAt, endsAt }: { startsAt: string; endsAt?: string | null }) {
  const start = parishHour(startsAt)
  if (!endsAt || parishDateKey(endsAt) !== parishDateKey(startsAt)) return start
  const end = parishHour(endsAt)
  return end === start ? start : `${start} às ${end}`
}

function EventRow({ item }: { item: HomeEvent }) {
  const { event, repeat } = item
  const badge = dateBadge(event.occurrenceDate)
  return (
    <li>
      <article className={`${styles.card} ${styles.eventRow}`}>
        <time className={styles.dateBadge} dateTime={event.occurrenceDate}>
          <span>{badge.weekday}</span>
          <strong>{badge.day}</strong>
          <span>{badge.month}</span>
        </time>
        <span className={styles.eventCopy}>
          <h3 className={styles.eventTitle}>
            <SmartLink className={styles.stretched} href={eventHref(event)}>
              {event.title}
            </SmartLink>
          </h3>
          <span className={styles.meta}>
            {timeLabel(event)} · {eventLocation(event)}
          </span>
          {repeat && (
            <span className={styles.repeatTag}>
              <Icon name="repeat" />
              {repeat}
            </span>
          )}
        </span>
        <Icon className={styles.rowChevron} name="chevron-right" />
      </article>
    </li>
  )
}

export function AgendaSection({ events, today }: { events: HomeEvent[]; today: string }) {
  return (
    <Section aria-labelledby="home-agenda" spacing="flushTop">
      <div className={styles.split}>
        <div className={styles.stackTight}>
          <SectionHeader
            action={
              <TextLink className={styles.desktopOnly} href="/agenda">
                Agenda completa
              </TextLink>
            }
            eyebrow="Encontros e participação"
            title="Na nossa agenda"
            titleId="home-agenda"
          />
          {events.length ? (
            <ul className={styles.rowList}>
              {events.map((item) => (
                <EventRow item={item} key={`${item.event.id}-${item.event.occurrenceDate}`} />
              ))}
            </ul>
          ) : (
            <p className="notice">
              Os próximos eventos serão publicados aqui. Consulte a agenda ou fale com a secretaria para mais
              informações.
            </p>
          )}
          <TextLink className={styles.phoneOnly} href="/agenda">
            Agenda completa
          </TextLink>
        </div>
        <aside aria-labelledby="home-liturgy" className={styles.liturgy}>
          <span className={styles.eyebrowIcon}>
            <Icon name="book-open" />
            Liturgia diária
          </span>
          <h2 className={styles.cardHeading} id="home-liturgy">
            A Palavra do dia
          </h2>
          <p>
            As leituras e o Evangelho de hoje, {longDate(today)}, para rezar em casa ou antes da missa.
          </p>
          <div>
            <Button href={LITURGY_URL} iconEnd="external-link" size="sm">
              Ler na Canção Nova
            </Button>
          </div>
        </aside>
      </div>
    </Section>
  )
}
