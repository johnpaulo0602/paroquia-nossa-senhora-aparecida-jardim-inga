import { PageHeader } from '@/components/site/PageHeader'
import { StaticPicture } from '@/components/site/StaticPicture'
import type { StaticImage } from '@/content/types'

import styles from './pages.module.css'

type CoverHeaderProps = {
  eyebrow: string
  title: string
  intro: string
  cover: StaticImage
}

/** Centered page header followed by the wide cover picture and its caption. */
export function CoverHeader({ eyebrow, title, intro, cover }: CoverHeaderProps) {
  const caption = [cover.caption, cover.credit].filter(Boolean).join(' · ')

  return (
    <>
      <div className={styles.centeredHeader}>
        <PageHeader eyebrow={eyebrow} title={title} intro={intro} />
      </div>

      <figure className={styles.cover}>
        <StaticPicture
          image={cover}
          className={styles.coverImage}
          sizes="(max-width: 1200px) 100vw, 1160px"
        />
        {caption ? <figcaption>{caption}</figcaption> : null}
      </figure>
    </>
  )
}
