import { Button } from '@/components/site/Button'
import type { IconName } from '@/components/site/Icon'
import { IconTile } from '@/components/site/IconTile'
import { Section } from '@/components/site/Section'
import { SectionHeader } from '@/components/site/SectionHeader'
import { SmartLink } from '@/components/site/SmartLink'
import { TextLink } from '@/components/site/TextLink'
import type { HomePage, Project } from '@/payload-types'

import styles from './HomeSections.module.css'

/** Projects have no icon of their own: one per row, in order. */
const projectIcons: IconName[] = ['heart-handshake', 'users', 'heart']

export function ProjectsSection({ home, projects }: { home: HomePage | null; projects: Project[] }) {
  return (
    <Section aria-labelledby="home-projects">
      <div className={styles.split}>
        <div className={styles.stackTight}>
          <SectionHeader
            eyebrow="Partilha e missão"
            intro={home?.projectsIntro || 'Iniciativas que aproximam pessoas e fortalecem a comunidade.'}
            title={home?.projectsTitle || 'Projetos e parcerias'}
            titleId="home-projects"
          />
          {projects.length > 0 && (
            <ul className={styles.rowList}>
              {projects.map((project, index) => (
                <li key={project.id}>
                  <article className={`${styles.card} ${styles.projectRow}`}>
                    <IconTile name={projectIcons[index % projectIcons.length]} />
                    <span className={styles.projectCopy}>
                      <h3 className={styles.projectTitle}>
                        <SmartLink className={styles.stretched} href={`/projetos#${project.slug}`}>
                          {project.title}
                        </SmartLink>
                      </h3>
                      {project.summary && <span className={styles.projectText}>{project.summary}</span>}
                    </span>
                    <TextLink className={styles.projectAction}>Conversar</TextLink>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </div>
        <aside aria-labelledby="home-tithe" className={styles.tithe}>
          <div className={styles.titheCopy}>
            <IconTile name="hand-heart" size={48} tone="gold" />
            <span className="eyebrow">Dízimo e doações</span>
            <h2 className={styles.cardHeading} id="home-tithe">
              Sua partilha mantém a missão viva.
            </h2>
            <p>Contribua com o dízimo, com uma doação pontual ou como parceiro de um projeto.</p>
          </div>
          <div className={styles.actions}>
            <Button href="/contribuir" iconEnd="heart" variant="light">
              Quero doar
            </Button>
            <Button href="/contato" variant="ghostDark">
              Seja um parceiro
            </Button>
          </div>
        </aside>
      </div>
    </Section>
  )
}
