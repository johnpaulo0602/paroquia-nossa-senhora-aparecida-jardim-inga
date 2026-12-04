import { Icon, type IconName } from '@/components/site/Icon'
import { IconTile } from '@/components/site/IconTile'
import { Section } from '@/components/site/Section'
import { SectionHeader } from '@/components/site/SectionHeader'
import { SmartLink } from '@/components/site/SmartLink'
import { TextLink } from '@/components/site/TextLink'
import type { HomePage } from '@/payload-types'

import styles from './HomeSections.module.css'

/** Sacraments and Christian life, one card per path, all pointing at pages under /vida. */
const paths: { eyebrow: string; title: string; description: string; icon: IconName; url: string; action: string }[] = [
  {
    eyebrow: 'Iniciação cristã',
    title: 'Batismo',
    description: 'O início de uma caminhada na fé.',
    icon: 'droplet',
    url: '/vida/batismo',
    action: 'Orientações',
  },
  {
    eyebrow: 'Vida em família',
    title: 'Matrimônio',
    description: 'Preparação para a vida a dois.',
    icon: 'heart-handshake',
    url: '/vida/matrimonio',
    action: 'Como começar',
  },
  {
    eyebrow: 'Formação',
    title: 'Eucaristia e crisma',
    description: 'Crescer na fé e na participação.',
    icon: 'flame',
    url: '/vida/catequese',
    action: 'Catequese',
  },
  {
    eyebrow: 'Comunidade',
    title: 'Pastorais e movimentos',
    description: 'Encontre onde servir e conviver.',
    icon: 'users',
    url: '/vida/pastorais',
    action: 'Conhecer',
  },
  {
    eyebrow: 'Oração',
    title: 'Espiritualidade',
    description: 'Leitura, silêncio e oração no dia a dia.',
    icon: 'book-open',
    url: '/vida/espiritualidade',
    action: 'Ler',
  },
  {
    eyebrow: 'Reflexões',
    title: 'No coração dos pastores',
    description: 'Palavras do clero para a caminhada.',
    icon: 'church',
    url: '/vida/in-cordibus-pastorum',
    action: 'Ler reflexões',
  },
]

export function PathsSection({ home }: { home: HomePage | null }) {
  return (
    <Section aria-labelledby="home-paths" innerClassName={styles.stack}>
      <SectionHeader
        eyebrow="Sacramentos e vida cristã"
        intro={home?.sacramentsIntro || 'Orientações para cada passo, da preparação ao dia a dia em comunidade.'}
        title={home?.sacramentsTitle || 'A fé acompanha cada etapa da vida.'}
        titleId="home-paths"
      />
      <ul className={styles.pathGrid}>
        {paths.map((path) => (
          <li key={path.url}>
            <article className={`${styles.card} ${styles.pathCard}`}>
              <span className={styles.pathTop}>
                <IconTile className={styles.pathTile} name={path.icon} size={48} />
                <span className={`eyebrow ${styles.pathEyebrow}`}>{path.eyebrow}</span>
              </span>
              <span className={styles.pathBody}>
                <h3 className={styles.pathTitle}>
                  <SmartLink className={styles.stretched} href={path.url}>
                    {path.title}
                  </SmartLink>
                </h3>
                <span className={styles.pathText}>{path.description}</span>
              </span>
              <TextLink className={styles.pathAction}>{path.action}</TextLink>
              <Icon className={styles.rowChevron} name="chevron-right" />
            </article>
          </li>
        ))}
      </ul>
    </Section>
  )
}
