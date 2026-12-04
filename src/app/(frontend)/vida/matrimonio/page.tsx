import type { Metadata } from 'next'

import { SacramentGuideView } from '@/components/life/SacramentGuideView'
import styles from '@/components/life/life.module.css'
import { getSacramentGuide } from '@/components/life/queries'

export const metadata: Metadata = {
  alternates: { canonical: '/vida/matrimonio' },
  title: 'Matrimônio',
  description:
    'Como casar na Igreja na Paróquia Nossa Senhora Aparecida, no Jardim Ingá: processo matrimonial, documentos, curso de noivos e perguntas frequentes.',
}

export default async function MarriagePage() {
  const guide = await getSacramentGuide('matrimonio')

  return (
    <div className="page">
      <div className={`container ${styles.pageInner}`}>
        <SacramentGuideView
          guide={guide}
          fallbackTitle="Matrimônio"
          fallbackIntro="Preparar a celebração é também preparar a vida em família."
        />
      </div>
    </div>
  )
}
