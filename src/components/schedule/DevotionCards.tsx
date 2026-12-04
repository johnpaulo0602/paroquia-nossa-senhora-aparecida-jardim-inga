import { Icon } from '@/components/site/Icon'
import { whatsappHref } from '@/components/institutional/utils'
import { weekdayNames } from '@/lib/agenda'
import { formatTimeRange, type WeeklySlot } from '@/lib/schedule'
import type { Community } from '@/payload-types'

import styles from './schedule.module.css'

type Line = { key: string; text: string }

/** "Sábado, 15h00 às 17h00 · Matriz" for every weekly slot, in community order. */
const slotLines = (communities: Community[], week: Map<string, WeeklySlot[][]>): Line[] =>
  communities.flatMap((community) =>
    (week.get(String(community.id)) ?? []).flatMap((slots, index) =>
      slots.map((slot) => ({
        key: `${slot.rule.id}`,
        text: `${weekdayNames[index]}${slot.tag ? ` (${slot.tag})` : ''}, ${formatTimeRange(slot.time, slot.endTime)} · ${community.name}`,
      })),
    ),
  )

/**
 * Confession and adoration: the weekly times registered in the CMS (never invented) and short
 * guidance. Confession also offers booking through WhatsApp.
 */
export function DevotionCards({
  communities,
  confession,
  adoration,
  whatsapp,
}: {
  communities: Community[]
  confession: Map<string, WeeklySlot[][]>
  adoration: Map<string, WeeklySlot[][]>
  whatsapp: string | null | undefined
}) {
  const confessionLines = slotLines(communities, confession)
  const adorationLines = slotLines(communities, adoration)
  const booking = whatsapp ? whatsappHref(whatsapp, 'Olá! Gostaria de marcar uma confissão.') : null

  return (
    <section aria-label="Confissão e adoração" className={styles.devotions}>
      <article className={styles.devotion}>
        <span className="eyebrow">Atendimento</span>
        <h2 className={styles.devotionTitle}>Confissão</h2>
        {confessionLines.length > 0 && (
          <ul className={styles.devotionTimes}>
            {confessionLines.map((line) => (
              <li key={line.key}>
                <Icon name="clock" />
                {line.text}
              </li>
            ))}
          </ul>
        )}
        <p className={styles.devotionText}>
          {confessionLines.length
            ? 'Fora desses horários, marque um atendimento com um padre pela secretaria.'
            : 'Para se confessar, marque um horário com um padre pela secretaria.'}
        </p>
        {booking && (
          <a className={`button-secondary ${styles.devotionButton}`} href={booking} rel="noopener noreferrer" target="_blank">
            <Icon name="message-circle" />
            Marcar pelo WhatsApp
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
        )}
      </article>
      <article className={styles.devotion}>
        <span className="eyebrow">Oração</span>
        <h2 className={styles.devotionTitle}>Adoração ao Santíssimo</h2>
        {adorationLines.length > 0 && (
          <ul className={styles.devotionTimes}>
            {adorationLines.map((line) => (
              <li key={line.key}>
                <Icon name="clock" />
                {line.text}
              </li>
            ))}
          </ul>
        )}
        <p className={styles.devotionText}>
          {adorationLines.length
            ? 'Um tempo de oração silenciosa diante do Santíssimo. Todos podem participar, pelo tempo que puderem.'
            : 'Os horários de adoração são combinados em cada comunidade. Confirme com a secretaria antes de ir.'}
        </p>
      </article>
    </section>
  )
}
