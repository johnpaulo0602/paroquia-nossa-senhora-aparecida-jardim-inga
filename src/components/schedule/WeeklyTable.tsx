import Link from 'next/link'

import { weekdayShort } from '@/lib/agenda'
import { formatTime, formatTimeRange, weekdayWords, type CelebrationType, type WeeklySlot } from '@/lib/schedule'
import type { Community } from '@/payload-types'

import { typeNouns, typeTitles } from './labels'
import styles from './schedule.module.css'

export const noFixedLabel = (type: CelebrationType) =>
  `Sem ${typeNouns[type]} fixa · consulte a secretaria`

/**
 * The regular week: communities in rows, Sunday to Saturday in columns. Every time is a pill
 * that opens the details dialog for the weekly rule.
 */
export function WeeklyTable({
  communities,
  week,
  type,
  todayIndex,
  slotHref,
}: {
  communities: Community[]
  week: Map<string, WeeklySlot[][]>
  type: CelebrationType
  todayIndex: number
  slotHref: (slot: WeeklySlot) => string
}) {
  return (
    <div className={styles.tableBox}>
      <table className={styles.table}>
        <caption className="sr-only">{typeTitles[type]} por comunidade e dia da semana</caption>
        <colgroup>
          <col className={styles.tableNameCol} />
        </colgroup>
        <thead>
          <tr>
            <td />
            {weekdayShort.map((label, index) => (
              <th data-today={index === todayIndex || undefined} key={label} scope="col">
                {label}
                <span className="sr-only">{` (${weekdayWords[index]})`}</span>
                {index === todayIndex && <span className={styles.todayLabel}>hoje</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {communities.map((community) => {
            const days = week.get(String(community.id))
            return (
              <tr key={community.id}>
                <th scope="row">
                  {community.slug ? (
                    <Link className={styles.tableName} href={`/comunidades/${community.slug}`}>
                      {community.name}
                    </Link>
                  ) : (
                    <span className={styles.tableName}>{community.name}</span>
                  )}
                  {community.region && <span className={styles.tableRegion}>{community.region}</span>}
                  {!days && <span className={styles.tableNone}>{noFixedLabel(type)}</span>}
                </th>
                {weekdayShort.map((label, index) => {
                  const slots = days?.[index] ?? []
                  return (
                    <td data-today={index === todayIndex || undefined} key={label}>
                      {slots.length ? (
                        <ul className={styles.pills}>
                          {slots.map((slot) => (
                            <li key={slot.rule.id}>
                              <Link
                                aria-haspopup="dialog"
                                aria-label={`${slot.rule.title}, ${weekdayWords[index]}${slot.tag ? ` (${slot.tag})` : ''} às ${formatTime(slot.time)}${slot.endTime ? ` até ${formatTime(slot.endTime)}` : ''}, ${community.name}. Ver detalhes`}
                                className={styles.pill}
                                data-opener={`${slot.rule.id}-semana`}
                                data-sunday={index === 0 || undefined}
                                href={slotHref(slot)}
                                scroll={false}
                              >
                                {formatTimeRange(slot.time, slot.endTime).replace(' às ', '–')}
                                {slot.tag && <span className={styles.pillTag}>{slot.tag}</span>}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <>
                          <span aria-hidden="true" className={styles.dash}>
                            —
                          </span>
                          <span className="sr-only">sem {typeNouns[type]}</span>
                        </>
                      )}
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
