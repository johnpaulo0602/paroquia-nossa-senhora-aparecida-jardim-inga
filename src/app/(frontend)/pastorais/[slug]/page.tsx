import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PastoralDetail } from '@/components/life/PastoralDetail'
import styles from '@/components/life/life.module.css'
import { getPastoralBySlug } from '@/components/life/queries'
import { addDays, parishDateKey } from '@/lib/agenda'
import { findEventOccurrences, firstOfEach } from '@/lib/event-occurrences'
import { getCMS } from '@/lib/payload'
import { richTextExcerpt } from '@/lib/seo'

type PastoralPageProps = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PastoralPageProps): Promise<Metadata> {
  const { slug } = await params
  const pastoral = await getPastoralBySlug(slug)

  if (!pastoral) return { title: 'Pastoral não encontrada' }

  return {
    title: pastoral.title,
    description:
      richTextExcerpt(pastoral.mission) ||
      `Conheça a missão, as atividades e as formas de participação da pastoral ${pastoral.title}.`,
    alternates: { canonical: `/pastorais/${encodeURIComponent(pastoral.slug)}` },
  }
}

export default async function PastoralPage({ params }: PastoralPageProps) {
  const { slug } = await params
  const pastoral = await getPastoralBySlug(slug)

  if (!pastoral) notFound()

  // The events this pastoral organizes, each on its next date.
  const now = new Date()
  const today = parishDateKey(now)
  const occurrences = await findEventOccurrences(await getCMS(), {
    filters: [{ archived: { not_equals: true } }, { pastoral: { equals: pastoral.id } }],
    from: today,
    to: addDays(today, 365),
    depth: 0,
  })
  const events = firstOfEach(occurrences.filter((event) => new Date(event.endsAt) > now)).slice(0, 4)

  return (
    <div className="page">
      <div className={`container ${styles.pageInner}`}>
        <PastoralDetail events={events} pastoral={pastoral} />
      </div>
    </div>
  )
}
