import Link from 'next/link'

import { Button } from './Button'
import { Icon, type IconName } from './Icon'
import { IconTile } from './IconTile'
import { SaoPedroIllustration } from './illustrations/SaoPedroIllustration'
import styles from './NotFoundView.module.css'

/** The kinds of content whose page can be gone (archived, unpublished or deleted). */
export type MissingContentKind = 'post' | 'event' | 'community' | 'pastoral' | 'reflection'

type ContentCopy = {
  title: string
  text: string
  listLabel: string
  listHref: string
  listIcon: IconName
}

/** One line each: the title, what may have happened and the list to go back to. */
export const missingContentCopy: Record<MissingContentKind, ContentCopy> = {
  post: {
    title: 'Esta notícia saiu dos registros de São Pedro.',
    text: 'Ela pode ter sido arquivada ou removida. Veja as notícias mais recentes da paróquia.',
    listLabel: 'Ver notícias recentes',
    listHref: '/comunicacao',
    listIcon: 'megaphone',
  },
  event: {
    title: 'Este evento saiu dos registros de São Pedro.',
    text: 'Ele pode ter sido arquivado ou removido. Veja a agenda da paróquia.',
    listLabel: 'Ver a agenda',
    listHref: '/agenda',
    listIcon: 'calendar-days',
  },
  community: {
    title: 'Esta comunidade saiu dos registros de São Pedro.',
    text: 'Ela pode ter sido arquivada ou removida. Veja as comunidades da paróquia.',
    listLabel: 'Ver as comunidades',
    listHref: '/comunidades',
    listIcon: 'church',
  },
  pastoral: {
    title: 'Esta pastoral saiu dos registros de São Pedro.',
    text: 'Ela pode ter sido arquivada ou removida. Veja as pastorais e movimentos da paróquia.',
    listLabel: 'Ver pastorais e movimentos',
    listHref: '/vida/pastorais',
    listIcon: 'users',
  },
  reflection: {
    title: 'Esta reflexão saiu dos registros de São Pedro.',
    text: 'Ela pode ter sido arquivada ou removida. Veja as reflexões de espiritualidade da paróquia.',
    listLabel: 'Ver reflexões',
    listHref: '/vida/espiritualidade',
    listIcon: 'book-open',
  },
}

const shortcuts: { label: string; href: string; icon: IconName }[] = [
  { label: 'Missas e horários', href: '/horarios', icon: 'clock' },
  { label: 'Agenda', href: '/agenda', icon: 'calendar-days' },
  { label: 'Notícias', href: '/comunicacao', icon: 'megaphone' },
  { label: 'Secretaria', href: '/secretaria', icon: 'phone' },
]

type NotFoundViewProps = { variant?: 'page' } | { variant: 'content'; kind: MissingContentKind }

/**
 * "Not found", with São Pedro at the gate: `page` for an unknown address (the site's 404) and
 * `content` for a news item, event, community, pastoral or reflection that no longer exists.
 */
export function NotFoundView(props: NotFoundViewProps) {
  const content = props.variant === 'content' ? missingContentCopy[props.kind] : null

  return (
    <section className={`container ${styles.view}`}>
      <div className={styles.text}>
        <div className={styles.intro}>
          <span className={styles.badge}>
            <Icon name="key-round" />
            {content ? 'Conteúdo não encontrado' : 'Erro 404'}
          </span>
          <h1 className={styles.title}>
            {content?.title ?? 'São Pedro procurou em todos os registros e não achou essa porta.'}
          </h1>
          <p className={styles.lead}>
            {content?.text ??
              'A página que você buscou pode ter mudado de endereço ou não existir mais. As portas da paróquia, essas sim, continuam abertas.'}
          </p>
          <div className={styles.actions}>
            {content ? (
              <>
                <Button href={content.listHref} iconStart={content.listIcon}>
                  {content.listLabel}
                </Button>
                <Button href="/" iconStart="house" variant="secondary">
                  Voltar ao início
                </Button>
              </>
            ) : (
              <>
                <Button href="/" iconStart="house">
                  Voltar ao início
                </Button>
                <Button href="/horarios" iconStart="clock" variant="secondary">
                  Ver missas e horários
                </Button>
              </>
            )}
          </div>
        </div>

        {!content && (
          <>
            <nav aria-labelledby="not-found-shortcuts" className={styles.shortcuts}>
              <h2 className={`eyebrow ${styles.shortcutsTitle}`} id="not-found-shortcuts">
                Talvez você esteja procurando
              </h2>
              <ul className={styles.shortcutList}>
                {shortcuts.map((item) => (
                  <li key={item.href}>
                    <Link className={styles.shortcut} href={item.href}>
                      <IconTile name={item.icon} size={40} />
                      <span className={styles.shortcutLabel}>{item.label}</span>
                      <Icon className={styles.shortcutArrow} name="arrow-right" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <p className={styles.note}>
              Chegou aqui por um link do próprio site?{' '}
              <Link href="/contato">Avise a secretaria</Link> para corrigirmos.
            </p>
          </>
        )}
      </div>

      <figure className={styles.figure}>
        <SaoPedroIllustration />
      </figure>
    </section>
  )
}
