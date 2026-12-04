import type { Metadata } from 'next'

import { SacramentGuideView } from '@/components/life/SacramentGuideView'
import styles from '@/components/life/life.module.css'
import { getSacramentGuide } from '@/components/life/queries'

export const metadata: Metadata = {
  alternates: { canonical: '/vida/catequese' },
  title: 'Catequese',
  description:
    'Catequese, Primeira Eucaristia e Crisma para crianças, jovens e adultos na Paróquia Nossa Senhora Aparecida, no Jardim Ingá, com perguntas frequentes.',
}

export default async function CatechesisPage() {
  const guide = await getSacramentGuide('catequese')

  return (
    <div className="page">
      <div className={`container ${styles.pageInner}`}>
        <SacramentGuideView
          guide={guide}
          fallbackTitle="Catequese"
          fallbackIntro="Um caminho de formação e participação na comunidade."
        />
      </div>
    </div>
  )
}
