import { Icon } from '@/components/site/Icon'
import { phoneHref } from '@/components/institutional/utils'
import { dayAndMonth } from '@/lib/agenda'
import {
  everyWeekday,
  formatTime,
  formatTimeRange,
  longDate,
  weekdays,
  type CelebrationRule,
  type DayCelebration,
} from '@/lib/schedule'
import { communityLocation, contactPhone, directionsURL, mapEmbedURL, type FoundCelebration } from '@/lib/schedule-data'
import { celebrationICSHref } from '@/lib/schedule-url'
import type { Community, SiteSetting } from '@/payload-types'

import { CelebrationTag } from './CelebrationTag'
import { celebrationName, celebrationTags } from './labels'
import { ShareAction } from './ShareAction'
import styles from './schedule.module.css'

const weekdayIndex = (rule: CelebrationRule) => weekdays.indexOf(rule.weekday as (typeof weekdays)[number])

/** The line under the title: how this date relates to the weekly rule. */
function subtitle(found: FoundCelebration, today: string) {
  if (found.mode === 'week') {
    const { rule } = found
    if (rule.validFrom && rule.validFrom.slice(0, 10) > today) return `A partir de ${dayAndMonth(rule.validFrom.slice(0, 10))}`
    if (rule.validTo) return `Até ${dayAndMonth(rule.validTo.slice(0, 10))}`
    return 'Vale toda semana'
  }
  const { item, rule } = found
  if (item.status === 'extra' || !rule) return 'Celebração só neste dia'
  const every = everyWeekday(weekdayIndex(rule))
  if (item.status === 'regular') return `Também ${every} neste horário`
  return `Normalmente ${every}, às ${formatTime(rule.time)}`
}

/** Content of the details dialog (or of the block that replaces it without JavaScript). */
export function CelebrationDetails({
  found,
  community,
  settings,
  otherTimes,
  otherTimesLabel,
  shareUrl,
  today,
  titleId,
}: {
  found: FoundCelebration
  community: Community | null
  settings: Pick<SiteSetting, 'phone'>
  otherTimes: string | null
  otherTimesLabel: string
  shareUrl: string
  today: string
  titleId: string
}) {
  const item: DayCelebration | null = found.mode === 'day' ? found.item : null
  const rule = found.rule
  const weeklyRule = found.mode === 'week' ? found.rule : null
  const name = item ? celebrationName(item) : celebrationName({ title: weeklyRule!.title, celebrationType: weeklyRule!.celebrationType || 'other' })
  const time = item ? formatTimeRange(item.time, item.endTime) : formatTimeRange(weeklyRule!.time, weeklyRule!.endTime)
  const when = item ? longDate(item.date) : everyWeekday(weekdayIndex(weeklyRule!))
  const tags = item ? celebrationTags(item) : []
  const directions = directionsURL(community)
  const embed = mapEmbedURL(community)
  const phone = contactPhone(community, settings)
  const notes = (item?.celebration ?? rule)?.notes?.trim()
  const reason = item?.reason
  const shareText = `${name} · ${time}, ${when} · ${communityLocation(community)}`
  const weekly = rule ? everyWeekday(weekdayIndex(rule)) : null
  const singleICS = item && item.status !== 'cancelled' ? celebrationICSHref(item.id, item.date) : null
  const weeklyICS = rule ? celebrationICSHref(String(rule.id), null) : null
  const onlyICS = singleICS ?? weeklyICS

  return (
    <div className={styles.details}>
      <header className={styles.detailsHead}>
        <span className="eyebrow">{name}</span>
        <h2 className={styles.detailsTitle} id={titleId}>
          {time} · {when}
        </h2>
        <p className={styles.detailsSub}>{subtitle(found, today)}</p>
      </header>

      {tags.length > 0 && (
        <p className={styles.tags}>
          {tags.map((tag) => (
            <CelebrationTag key={tag.kind} kind={tag.kind}>
              {tag.text}
            </CelebrationTag>
          ))}
        </p>
      )}
      {reason && <p className={styles.detailsReason}>{reason}</p>}

      <div className={styles.place}>
        <div className={styles.placeHead}>
          <Icon name="church" />
          <div>
            <strong>{community?.name || 'Comunidade'}</strong>
            {community?.address ? (
              <span>{community.address}</span>
            ) : (
              <span>{community?.region || 'Endereço a confirmar com a secretaria'}</span>
            )}
          </div>
        </div>
        {embed ? (
          <iframe
            className={styles.map}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src={embed}
            title={`Mapa: ${community?.name ?? 'comunidade'}`}
          />
        ) : directions ? (
          <a className={styles.mapFallback} href={directions} rel="noopener noreferrer" target="_blank">
            <Icon name="map-pin" />
            Ver a localização no Google Maps
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
        ) : null}
      </div>

      <div className={styles.actions}>
        {directions && (
          <a className={`${styles.action} ${styles.actionPrimary}`} href={directions} rel="noopener noreferrer" target="_blank">
            <Icon name="navigation" />
            <span className={styles.actionText}>
              <strong>Como chegar</strong>
              <span>Abre o Google Maps</span>
            </span>
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
        )}

        {singleICS && weeklyICS ? (
          <details className={styles.actionDetails}>
            <summary className={styles.action}>
              <Icon name="calendar-plus" />
              <span className={styles.actionText}>
                <strong>Adicionar ao calendário</strong>
                <span>Só esta ou {weekly}</span>
              </span>
            </summary>
            <div className={styles.actionMenu}>
              <a download href={singleICS}>
                <Icon name="calendar" />
                Só esta, {item ? dayAndMonth(item.date) : ''}
              </a>
              <a download href={weeklyICS}>
                <Icon name="calendar-days" />
                Toda semana ({weekly})
              </a>
            </div>
          </details>
        ) : onlyICS ? (
          <a className={styles.action} download href={onlyICS}>
            <Icon name="calendar-plus" />
            <span className={styles.actionText}>
              <strong>Adicionar ao calendário</strong>
              <span>{singleICS ? 'Só esta celebração' : `Toda semana (${weekly})`}</span>
            </span>
          </a>
        ) : null}

        <ShareAction text={shareText} title={`${name} · ${community?.name ?? ''}`} url={shareUrl} />

        {phone && (
          <a className={styles.action} href={phoneHref(phone.number)}>
            <Icon name="phone" />
            <span className={styles.actionText}>
              <strong>{phone.label}</strong>
              <span>{phone.number}</span>
            </span>
          </a>
        )}
      </div>

      {otherTimes && (
        <div className={styles.detailsOther}>
          <span className="eyebrow">{otherTimesLabel}</span>
          <span>{otherTimes}</span>
        </div>
      )}
      {notes && <p className={styles.detailsNotes}>{notes}</p>}
    </div>
  )
}
