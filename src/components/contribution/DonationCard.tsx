import { RichText } from '@/components/site/RichText'
import { Icon } from '@/components/site/Icon'
import { phoneHref, whatsappHref } from '@/components/institutional/utils'
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon'
import type { PixData } from '@/lib/pix'
import type { SiteSetting } from '@/payload-types'

import { PixCopy } from './PixCopy'
import styles from './contribution.module.css'

/** The QR in its white frame, with the four gold corners and the scan line. */
function QrFrame({ svg }: { svg: string }) {
  return (
    <div aria-label="QR Code do PIX da paróquia" className={styles.qr} role="img">
      {/* SVG generated on the server by the qrcode library from our own payload. */}
      <span className={styles.qrCode} dangerouslySetInnerHTML={{ __html: svg }} />
      <span aria-hidden="true" className={`${styles.corner} ${styles.cornerTl}`} />
      <span aria-hidden="true" className={`${styles.corner} ${styles.cornerTr}`} />
      <span aria-hidden="true" className={`${styles.corner} ${styles.cornerBl}`} />
      <span aria-hidden="true" className={`${styles.corner} ${styles.cornerBr}`} />
      <span aria-hidden="true" className={styles.scan} />
    </div>
  )
}

function PixCard({ pix }: { pix: PixData }) {
  return (
    <section aria-labelledby="pix-title" className={styles.donationCard} id="pix">
      <div className={styles.cardHeading}>
        <h2 id="pix-title">
          <Icon className={styles.goldIcon} name="hand-heart" />
          Doe por PIX
        </h2>
        <p>Dízimo, oferta ou doação, em qualquer valor.</p>
      </div>

      <div className={styles.pixBody}>
        <figure className={styles.qrFigure}>
          <QrFrame svg={pix.qrSvg} />
          <figcaption>
            <Icon name="scan-line" />
            Aponte a câmera do app do banco
          </figcaption>
        </figure>

        <div className={styles.pixData}>
          <PixCopy keyTypeLabel={pix.keyTypeLabel} pixKey={pix.key} />
          <dl className={styles.pixFacts}>
            <dt>Favorecido</dt>
            <dd className={styles.strong}>{pix.beneficiaryName}</dd>
            <dt>CNPJ</dt>
            <dd>{pix.cnpj}</dd>
          </dl>
        </div>
      </div>

      <details className={styles.qrDetails}>
        <summary>
          <Icon name="scan-line" />
          Mostrar QR Code (para ler de outra tela)
          <Icon className={styles.chevron} name="chevron-down" />
        </summary>
        <div className={styles.qrDetailsBody}>
          <QrFrame svg={pix.qrSvg} />
        </div>
      </details>

      <p className={styles.cardFoot}>
        <Icon name="shield-check" />
        Antes de confirmar, veja se o nome no app do banco é {pix.beneficiaryName}.
      </p>
    </section>
  )
}

function SecretariatCard({ settings }: { settings: SiteSetting }) {
  const whatsappUrl = settings.whatsapp ? whatsappHref(settings.whatsapp) : null

  return (
    <section aria-labelledby="pix-title" className={styles.donationCard} id="pix">
      <div className={styles.cardHeading}>
        <h2 id="pix-title">
          <Icon className={styles.goldIcon} name="hand-heart" />
          Fale com a secretaria
        </h2>
      </div>
      <p className={styles.cardText}>
        A secretaria passa os dados para o dízimo, ofertas e doações e tira suas dúvidas.
      </p>
      {settings.donationInfo && (
        <RichText className={styles.cardRichText} content={settings.donationInfo} />
      )}
      {(whatsappUrl || settings.phone) && (
        <div className={styles.cardActions}>
          {whatsappUrl && (
            <a
              className={styles.lightButton}
              href={whatsappUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              <WhatsAppIcon />
              Chamar no WhatsApp
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
          )}
          {settings.phone && (
            <a className={styles.outlineButton} href={phoneHref(settings.phone)}>
              <Icon name="phone" />
              {settings.phone}
            </a>
          )}
        </div>
      )}
    </section>
  )
}

/** PIX card when the CMS has complete PIX data; otherwise the secretariat card. */
export function DonationCard({ pix, settings }: { pix: PixData | null; settings: SiteSetting }) {
  return pix ? <PixCard pix={pix} /> : <SecretariatCard settings={settings} />
}
