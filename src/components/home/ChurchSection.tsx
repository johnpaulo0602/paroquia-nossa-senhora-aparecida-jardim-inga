import Image from 'next/image'

import { Button } from '@/components/site/Button'
import { MediaImage } from '@/components/site/MediaImage'
import { Section } from '@/components/site/Section'
import type { HomePage } from '@/payload-types'

import styles from './HomeSections.module.css'

const defaultBody = [
  'Desde 1997, a Paróquia Nossa Senhora Aparecida reúne os fiéis do Jardim Ingá em torno da matriz azul da Avenida Lucena Roriz e de cinco capelas espalhadas pelos bairros.',
  'É aqui que se celebram as missas, os batizados e os casamentos, que a catequese prepara crianças, jovens e adultos e que as pastorais acolhem quem chega. Conheça a nossa história e venha fazer parte dela.',
]

const ALT = 'Fachada azul da matriz Nossa Senhora Aparecida, na Avenida Lucena Roriz, no Jardim Ingá'
const SIZES = '(max-width: 768px) calc(100vw - 40px), (max-width: 1024px) 50vw, 590px'

/** "Nossa casa, sua comunidade": the matriz photo and the parish in two paragraphs (no numbers). */
export function ChurchSection({ home, directionsHref }: { home: HomePage | null; directionsHref: string }) {
  // A blank line in the CMS text starts a new paragraph; the first one is the lead.
  const paragraphs = home?.participationBody?.trim()
    ? home.participationBody.split(/\n\s*\n/).map((text) => text.trim()).filter(Boolean)
    : defaultBody
  const [lead, ...rest] = paragraphs

  return (
    <Section aria-labelledby="home-church" innerClassName={styles.church} tone="navy">
      <div className={styles.churchPhoto}>
        {home?.participationImage && typeof home.participationImage === 'object' ? (
          <MediaImage alt={ALT} image={home.participationImage} sizes={SIZES} />
        ) : (
          <Image alt={ALT} fill sizes={SIZES} src="/images/matriz-atual.jpg" />
        )}
      </div>
      <div className={styles.churchCopy}>
        <span className="eyebrow">Nossa casa, sua comunidade</span>
        <h2 id="home-church">{home?.participationTitle || 'A igreja azul. Uma história de encontros.'}</h2>
        <p className={styles.churchLead}>{lead}</p>
        {rest.map((text) => (
          <p key={text}>{text}</p>
        ))}
        <div className={styles.actions}>
          <Button href="/historia-paroquia" iconEnd="arrow-right" variant="light">
            Conheça a paróquia
          </Button>
          <Button href={directionsHref} iconStart="map-pin" variant="ghostDark">
            Como chegar
          </Button>
        </div>
      </div>
    </Section>
  )
}
