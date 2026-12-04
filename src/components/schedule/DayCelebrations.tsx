import Link from 'next/link'

import { Icon } from '@/components/site/Icon'
import { dayHeading } from '@/lib/agenda'
import { communityOf, countLabel, formatTime, type CelebrationType, type DayCelebration } from '@/lib/schedule'

import { CelebrationCard } from './CelebrationCard'
import { DayPicker, pickerDays } from './DayPicker'
import { dayWord, inThisDay, relativeDayLabel, typeNouns, typeTitles } from './labels'
import styles from './schedule.module.css'

type NextDay = { date: string; items: DayCelebration[] } | null

/** Dashed shortcut to the next day with celebrations: "Amanhã · sábado — 19h00 · Assunção". */
function NextDayLink({ next, today, href }: { next: NonNullable<NextDay>; today: string; href: string }) {
  const firstItem = next.items[0]
  const more = next.items.length - 1
  return (
    <Link className={styles.nextDay} href={href} scroll={false}>
      <span>
        <span className={styles.nextDayWhen}>{relativeDayLabel(next.date, today)}</span>
        <strong>
          {formatTime(firstItem.time)} · {communityOf(firstItem.community)?.name || 'Comunidade'}
          {more > 0 && <span className={styles.nextDayMore}> e mais {more}</span>}
        </strong>
      </span>
      <Icon name="arrow-right" />
    </Link>
  )
}

/**
 * "Missas de hoje": the celebrations of the chosen day as cards, festas and changes as tags
 * inside each card, with the day buttons beside the title.
 */
export function DayCelebrations({
  date,
  today,
  type,
  items,
  next,
  dayHref,
  itemHref,
  className,
}: {
  date: string
  today: string
  type: CelebrationType
  items: DayCelebration[]
  next: NextDay
  dayHref: (date: string) => string
  itemHref: (item: DayCelebration) => string
  className?: string
}) {
  const active = items.filter((item) => item.status !== 'cancelled')
  const ordered = [...active, ...items.filter((item) => item.status === 'cancelled')]
  const feast = items.find((item) => item.feastName)?.feastName
  // One card (or only cancelled ones): the shortcut to the next day takes the free space.
  const single = items.length === 1
  const showNext = Boolean(next) && active.length <= 1 && items.length <= 2
  const heading = `${typeTitles[type]} de ${dayWord(date, today)}`

  return (
    <section aria-labelledby="dia-titulo" className={`${styles.today} ${className ?? ''}`}>
      <div className={styles.todayHeader}>
        <div>
          <h2 className={styles.todayTitle} id="dia-titulo">
            {heading}
          </h2>
          <p className={styles.todayMeta}>
            {[dayHeading(date), feast, active.length ? countLabel(active.length, type) : `sem ${typeNouns[type]}`].filter(Boolean).join(' · ')}
          </p>
        </div>
        <DayPicker dayHref={dayHref} days={pickerDays(today, date)} selected={date} today={today} />
      </div>

      {items.length === 0 ? (
        <div className={styles.todayEmpty}>
          <p>
            <strong>
              Não há {typeNouns[type]} {date === today ? 'hoje' : inThisDay(date)}
            </strong>
            {!next && ' nos próximos dias. Fale com a secretaria para confirmar.'}
          </p>
          {next && <NextDayLink href={dayHref(next.date)} next={next} today={today} />}
        </div>
      ) : (
        <ul className={styles.cards} data-single={single || undefined}>
          {ordered.map((item) => (
            <li key={item.id}>
              <CelebrationCard href={itemHref(item)} item={item} />
            </li>
          ))}
          {showNext && next && (
            <li>
              <NextDayLink href={dayHref(next.date)} next={next} today={today} />
            </li>
          )}
        </ul>
      )}
    </section>
  )
}
