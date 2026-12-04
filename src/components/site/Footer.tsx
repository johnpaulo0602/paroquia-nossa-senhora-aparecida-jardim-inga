import type { SiteSetting } from '@/payload-types'

import { Brand } from './Brand'
import { NewsletterForm } from '@/components/forms/NewsletterForm'
import { featureEnabled } from '@/lib/features'

import { HideOnHome } from './HideOnHome'
import { Icon } from './Icon'
import { footerGroups as groups } from './navigation'
import { SmartLink } from './SmartLink'
import styles from './Footer.module.css'

type FooterProps = {
  settings: SiteSetting | null
}

/**
 * Navy band with the newsletter and contact links, above the footer of every page except the
 * home (which ends with its own "Dízimo e doações" card; two dark bands in a row read as one).
 */
function ContactBand() {
  const newsletter = featureEnabled('NEWSLETTER_ENABLED')
  return (
    <section className={styles.contactCta} aria-labelledby="footer-contact-title">
      <div className="container">
        <div>
          <span className="eyebrow">Comunicação e acolhimento</span>
          <h2 id="footer-contact-title">Acompanhe a vida da nossa comunidade.</h2>
          <p>Leia os comunicados paroquiais ou fale com a secretaria para receber orientações.</p>
          {newsletter && (
            <div className={`${styles.ctaActions} ${styles.ctaActionsInline}`}>
              <SmartLink className="button-secondary" href="/comunicacao">
                Ver comunicação <Icon name="arrow" />
              </SmartLink>
              <SmartLink className="button-secondary" href="/contato">
                Entrar em contato <Icon name="arrow" />
              </SmartLink>
            </div>
          )}
        </div>
        {newsletter ? (
          <NewsletterForm />
        ) : (
          <div className={styles.ctaActions}>
            <SmartLink className="button-secondary" href="/comunicacao">
              Ver comunicação <Icon name="arrow" />
            </SmartLink>
            <SmartLink className="button" href="/contato">
              Entrar em contato <Icon name="arrow" />
            </SmartLink>
          </div>
        )}
      </div>
    </section>
  )
}

/** Site footer on `--navy-950`: signature, address and contacts, three link columns, copyright. */
export function Footer({ settings }: FooterProps) {
  const name = settings?.name || 'Paróquia Nossa Senhora Aparecida'

  return (
    <>
      <HideOnHome>
        <ContactBand />
      </HideOnHome>
      <footer className={styles.footer}>
        <div className={`container ${styles.grid}`}>
          {/* The horizontal signature (583px at its 64px minimum) is wider than any column,
              so it gets its own row above them instead of shrinking. */}
          <div className={styles.signature}>
            <Brand settings={settings} variant="onDark" />
          </div>
          <div className={styles.identity}>
            {settings?.address ? <p>{settings.address}</p> : <p>Jardim Ingá · Luziânia, Goiás</p>}
            <ul className={styles.contacts}>
              {settings?.phone && (
                <li>
                  <SmartLink href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}>
                    <Icon name="phone" />
                    {settings.phone}
                  </SmartLink>
                </li>
              )}
              {settings?.email && (
                <li>
                  <SmartLink href={`mailto:${settings.email}`}>
                    <Icon name="mail" />
                    {settings.email}
                  </SmartLink>
                </li>
              )}
              <li>
                <SmartLink href="/secretaria">
                  <Icon name="map-pin" />
                  Localização e atendimento
                </SmartLink>
              </li>
            </ul>
          </div>
          {groups.map((group) => (
            <nav aria-label={group.label} className={styles.navGroup} key={group.label}>
              <h2>{group.label}</h2>
              <ul>
                {group.links?.map(
                  (link) =>
                    link.url && (
                      <li key={link.url}>
                        <SmartLink external={link.external} href={link.url}>
                          {link.label}
                          {link.external && (
                            <>
                              <Icon name="external" />
                              <span className="sr-only"> (abre em nova aba)</span>
                            </>
                          )}
                        </SmartLink>
                      </li>
                    ),
                )}
              </ul>
            </nav>
          ))}
        </div>
        <div className={`container ${styles.bottom}`}>
          <span>
            © {new Date().getFullYear()} · {name} · Jardim Ingá
          </span>
          <SmartLink href="/contato">
            Fale com a paróquia <Icon name="arrow-right" />
          </SmartLink>
        </div>
      </footer>
    </>
  )
}
