import type { Metadata } from 'next'
import Link from 'next/link'

import { DonationCard } from '@/components/contribution/DonationCard'
import styles from '@/components/contribution/contribution.module.css'
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon'
import {
  asMedia,
  emailHref,
  phoneHref,
  safeExternalUrl,
  whatsappHref,
} from '@/components/institutional/utils'
import { Icon, type IconName } from '@/components/site/Icon'
import { MediaImage } from '@/components/site/MediaImage'
import { getActiveCampaigns } from '@/lib/campaigns'
import { featureEnabled } from '@/lib/features'
import { getCMS } from '@/lib/payload'
import { getPixData } from '@/lib/pix'

export const metadata: Metadata = {
  alternates: { canonical: '/contribuir' },
  title: 'Dízimo e doações',
  description:
    'Doe por PIX, seja dizimista ou ofereça seu tempo. Veja para onde vai sua partilha e como doar com segurança.',
}

const titheStepsWithForm = [
  'Deixe seu nome e e-mail no formulário.',
  'A pastoral do dízimo entra em contato com você.',
  'Você contribui pelo PIX ou na secretaria.',
]

const titheStepsWithoutForm = [
  'Procure a secretaria paroquial.',
  'A pastoral do dízimo explica como participar.',
  'Você contribui pelo PIX ou na secretaria.',
]

const safetyTips = [
  'Confira se o favorecido é a Paróquia Nossa Senhora Aparecida antes de confirmar o PIX.',
  'Desconfie de pedidos de doação por mensagem ou ligação de números que você não conhece.',
  'Na dúvida, ligue para a secretaria antes de transferir.',
]

export default async function ContributePage() {
  const payload = await getCMS()
  const [settings, page, campaigns] = await Promise.all([
    payload.findGlobal({ slug: 'site-settings', overrideAccess: false, draft: false, depth: 1 }),
    payload.findGlobal({ slug: 'contribution-page', overrideAccess: false, draft: false }),
    getActiveCampaigns(new Date(), payload),
  ])
  const pix = await getPixData(settings)

  const titheForm = featureEnabled('TITHE_FORM_ENABLED')
  const titheSteps = titheForm ? titheStepsWithForm : titheStepsWithoutForm
  const titheHref = titheForm ? '/vida/mural-do-dizimo#interesse' : '/secretaria'

  const whatsappUrl = settings.whatsapp ? whatsappHref(settings.whatsapp) : null
  const mapUrl = safeExternalUrl(settings.mapUrl)
  const accountabilityUrl = safeExternalUrl(page.accountabilityUrl)
  const destinations = page.destinations ?? []
  const faq = page.faq ?? []
  const contactNumber = settings.phone || settings.whatsapp

  return (
    <div className={styles.page}>
      {/* ── Topo ─────────────────────────────────────────────── */}
      <section className={styles.hero}>
        <div className={`container ${styles.heroGrid}`}>
          <div className={styles.heroIntro}>
            <nav aria-label="Você está em" className={styles.breadcrumb}>
              <Link href="/">Início</Link>
              <Icon name="chevron-right" />
              <span aria-current="page">Dízimo e doações</span>
            </nav>
            <h1>Sua participação faz a comunidade.</h1>
            <p className={styles.lead}>
              Contribua com o dízimo, com uma oferta ou com o seu tempo numa pastoral.
              <span className={styles.leadMore}>
                {' '}
                Tudo isso mantém viva a missão da igreja azul e das cinco capelas do Jardim Ingá.
              </span>
            </p>
            <div className={styles.pills}>
              <a className={styles.pill} href="#dizimo">
                <Icon name="hand-heart" />
                Ser dizimista
              </a>
              {destinations.length > 0 && (
                <a className={styles.pill} href="#destinos">
                  <Icon name="church" />
                  Para onde vai
                </a>
              )}
            </div>
          </div>

          <div className={styles.heroCard}>
            <DonationCard pix={pix} settings={settings} />
          </div>

          <figure className={styles.verse}>
            <blockquote>“Deus ama ao que dá com alegria.”</blockquote>
            <figcaption>2 Coríntios 9,7 · tradução de Almeida</figcaption>
          </figure>
        </div>
      </section>

      {/* ── Para onde vai sua partilha ───────────────────────── */}
      {destinations.length > 0 && (
        <section aria-labelledby="destinos-title" className={styles.bandSoft} id="destinos">
          <div className={`container ${styles.stack}`}>
            <div className={styles.sectionHead}>
              <h2 id="destinos-title">Para onde vai sua partilha</h2>
              <p>Tudo o que a comunidade oferece mantém a vida da paróquia nos bairros do Jardim Ingá.</p>
            </div>
            <ul className={styles.destinations}>
              {destinations.map((item) => (
                <li key={item.id ?? item.title}>
                  <h3>
                    <Icon className={styles.destinationIcon} name={item.icon as IconName} />
                    {item.title}
                  </h3>
                  <p>{item.description}</p>
                </li>
              ))}
            </ul>
            {accountabilityUrl && (
              <div>
                <a
                  className={styles.textLink}
                  href={accountabilityUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <Icon name="file-text" />
                  Ver prestação de contas
                  <Icon name="external-link" />
                  <span className="sr-only"> (abre em nova aba)</span>
                </a>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── Formas de contribuir ─────────────────────────────── */}
      <section aria-labelledby="formas-title" className={styles.band}>
        <div className={`container ${styles.stack}`}>
          <h2 id="formas-title">Formas de contribuir</h2>
          <div className={styles.waysGrid}>
            <article className={styles.titheCard} id="dizimo">
              <h3>
                <Icon className={styles.titheIcon} name="hand-heart" />
                Seja dizimista
              </h3>
              <p>
                O dízimo é um gesto livre e consciente de gratidão a Deus e de cuidado com a missão
                da comunidade. Cada um define quanto pode oferecer, todo mês.
              </p>
              <ol className={styles.steps}>
                {titheSteps.map((step, index) => (
                  <li key={step}>
                    <span aria-hidden="true">{index + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
              <div className={styles.titheActions}>
                <Link className={`button ${styles.press}`} href={titheHref}>
                  Quero ser dizimista <Icon name="arrow-right" />
                </Link>
                <Link className={styles.textLink} href="/vida/mural-do-dizimo">
                  Mural do dízimo <Icon name="arrow-right" />
                </Link>
              </div>
            </article>

            <div className={styles.wayRows}>
              <a className={styles.wayRow} href="#pix">
                <Icon className={styles.wayIcon} name="heart" />
                <span className={styles.wayText}>
                  <span className={styles.wayTitle}>Oferta ou doação</span>
                  <span className={styles.wayBody}>
                    Qualquer valor, quando puder, pelo PIX da paróquia.
                  </span>
                </span>
                <span className={styles.wayLink}>
                  {pix ? 'Ver dados do PIX' : 'Falar com a secretaria'}
                  <Icon className={`${styles.arrow} ${styles.arrowUp}`} name="arrow-up" />
                </span>
              </a>
              <Link className={styles.wayRow} href="/vida/pastorais">
                <Icon className={styles.wayIcon} name="users" />
                <span className={styles.wayText}>
                  <span className={styles.wayTitle}>Ofereça seu tempo</span>
                  <span className={styles.wayBody}>
                    Sirva nas celebrações, na formação, na acolhida ou na ação solidária.
                  </span>
                </span>
                <span className={styles.wayLink}>
                  Ver pastorais
                  <Icon className={styles.arrow} name="arrow-right" />
                </span>
              </Link>
              {whatsappUrl ? (
                <a
                  className={styles.wayRow}
                  href={whatsappUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <Icon className={styles.wayIcon} name="package" />
                  <span className={styles.wayText}>
                    <span className={styles.wayTitle}>Doações materiais</span>
                    <span className={styles.wayBody}>
                      Antes de levar alimentos ou outros itens, combine a entrega com a secretaria.
                    </span>
                  </span>
                  <span className={styles.wayLink}>
                    <WhatsAppIcon />
                    Combinar pelo WhatsApp
                    <span className="sr-only"> (abre em nova aba)</span>
                  </span>
                </a>
              ) : (
                <Link className={styles.wayRow} href="/secretaria">
                  <Icon className={styles.wayIcon} name="package" />
                  <span className={styles.wayText}>
                    <span className={styles.wayTitle}>Doações materiais</span>
                    <span className={styles.wayBody}>
                      Antes de levar alimentos ou outros itens, combine a entrega com a secretaria.
                    </span>
                  </span>
                  <span className={styles.wayLink}>
                    Falar com a secretaria
                    <Icon className={styles.arrow} name="arrow-right" />
                  </span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Campanhas em andamento ───────────────────────────── */}
      {campaigns.length > 0 && (
        <section aria-labelledby="campanhas-title" className={styles.bandCampaigns}>
          <div className={`container ${styles.stack}`}>
            <div className={styles.campaignsHead}>
              <div className={styles.sectionHead}>
                <h2 id="campanhas-title">Campanhas em andamento</h2>
                <p>Participe das ações da paróquia neste período.</p>
              </div>
              <Link className={styles.textLink} href="/projetos">
                Ver todos os projetos <Icon name="arrow-right" />
              </Link>
            </div>
            <ul className={styles.campaigns}>
              {campaigns.map((campaign) => {
                const cover = asMedia(campaign.cover)
                const href =
                  campaign.ctaHref?.trim() ||
                  (campaign.slug ? `/projetos#${campaign.slug}` : '/projetos')
                const external = /^https?:\/\//.test(href)
                const highlights = campaign.highlights ?? []
                return (
                  <li className={styles.campaign} key={campaign.id}>
                    <div className={styles.campaignMedia}>
                      {cover ? (
                        <MediaImage
                          alt=""
                          image={cover}
                          sizes="(max-width: 768px) 88px, 400px"
                        />
                      ) : (
                        <span className={styles.campaignPlaceholder}>
                          <Icon name="hand-heart" />
                        </span>
                      )}
                    </div>
                    <div className={styles.campaignBody}>
                      <span className={styles.badge}>
                        <Icon name="circle-dot" />
                        Em andamento
                      </span>
                      <h3>{campaign.title}</h3>
                      {campaign.summary && <p className={styles.campaignSummary}>{campaign.summary}</p>}
                      {highlights.length > 0 && (
                        <ul className={styles.highlights}>
                          {highlights.map((item) => (
                            <li key={item.id ?? item.label}>
                              <Icon name={item.icon as IconName} />
                              {item.label}
                            </li>
                          ))}
                        </ul>
                      )}
                      <a
                        className={styles.campaignLink}
                        href={href}
                        {...(external ? { rel: 'noopener noreferrer', target: '_blank' } : {})}
                      >
                        {campaign.ctaLabel || 'Saiba mais'}
                        <span className="sr-only">: {campaign.title}</span>
                        <Icon name="arrow-right" />
                      </a>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        </section>
      )}

      {/* ── Ajuda ────────────────────────────────────────────── */}
      <section aria-label="Ajuda" className={styles.bandHelp}>
        <div className={`container ${faq.length > 0 ? styles.helpGrid : styles.helpGridNoFaq}`}>
          {faq.length > 0 ? (
            <div className={styles.faq}>
              <h2>Perguntas frequentes</h2>
              <div className={styles.faqList}>
                {faq.map((item, index) => (
                  <details key={item.id ?? item.question} open={index === 0}>
                    <summary>
                      {item.question}
                      <Icon className={styles.chevron} name="chevron-down" />
                    </summary>
                    <p>{item.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          ) : null}

          <div className={styles.helpAside}>
            <div className={styles.safety}>
              <h3>
                <Icon name="shield-check" />
                Doe com segurança
              </h3>
              <ul>
                {safetyTips.map((tip) => (
                  <li key={tip}>
                    <Icon name="check" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {(contactNumber || settings.email || settings.address) && (
              <div className={styles.secretariat}>
                <h3>Secretaria paroquial</h3>
                {contactNumber && (
                  <div className={styles.contactRow}>
                    <Icon name="phone" />
                    <div className={styles.contactText}>
                      <span>{settings.phone && whatsappUrl ? 'Telefone e WhatsApp' : settings.phone ? 'Telefone' : 'WhatsApp'}</span>
                      <a href={phoneHref(contactNumber)}>{contactNumber}</a>
                    </div>
                    {whatsappUrl && (
                      <a
                        className={`${styles.smallButton} ${styles.press}`}
                        href={whatsappUrl}
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        <WhatsAppIcon />
                        WhatsApp
                        <span className="sr-only"> (abre em nova aba)</span>
                      </a>
                    )}
                  </div>
                )}
                {settings.email && (
                  <div className={styles.contactRow}>
                    <Icon name="mail" />
                    <div className={styles.contactText}>
                      <span>E-mail</span>
                      <a href={emailHref(settings.email)}>{settings.email}</a>
                    </div>
                  </div>
                )}
                {settings.address && (
                  <div className={styles.contactRow}>
                    <Icon name="map-pin" />
                    <div className={styles.contactText}>
                      <span>Endereço</span>
                      <strong>{settings.address}</strong>
                    </div>
                    {mapUrl && (
                      <a
                        className={`${styles.textLink} ${styles.directions}`}
                        href={mapUrl}
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        Como chegar <Icon name="external-link" />
                        <span className="sr-only"> (abre em nova aba)</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
