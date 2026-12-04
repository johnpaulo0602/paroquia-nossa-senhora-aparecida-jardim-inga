import { Icon } from '@/components/site/Icon'
import { phoneHref, whatsappHref } from '@/components/institutional/utils'
import { secretariatHoursSummary } from '@/lib/secretariat-hours'
import type { SiteSetting } from '@/payload-types'

import styles from './schedule.module.css'

/** Navy band at the end: how to confirm a time with the secretariat. */
export function SecretariatBand({ settings }: { settings: Pick<SiteSetting, 'phone' | 'whatsapp' | 'secretariatHours'> }) {
  const hours = secretariatHoursSummary(settings.secretariatHours)
  const whatsapp = settings.whatsapp
    ? whatsappHref(settings.whatsapp, 'Olá! Gostaria de confirmar um horário de missa.')
    : null

  return (
    <section aria-labelledby="secretaria-titulo" className={styles.band}>
      <div>
        <span className={styles.bandEyebrow}>Secretaria paroquial</span>
        <h2 className={styles.bandTitle} id="secretaria-titulo">
          Precisa confirmar um horário?
        </h2>
        <p className={styles.bandText}>{hours ? `Atendimento: ${hours}.` : 'Fale com a secretaria pelos canais abaixo.'}</p>
      </div>
      <div className={styles.bandActions}>
        {whatsapp && (
          <a className={styles.bandButton} href={whatsapp} rel="noopener noreferrer" target="_blank">
            <Icon name="message-circle" />
            WhatsApp
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
        )}
        {settings.phone && (
          <a className={styles.bandButtonGhost} href={phoneHref(settings.phone)}>
            <Icon name="phone" />
            Ligar
            <span className={styles.bandPhone}>{settings.phone}</span>
          </a>
        )}
      </div>
    </section>
  )
}
