import type { Metadata } from 'next'

import { SacramentGuideView } from '@/components/life/SacramentGuideView'
import styles from '@/components/life/life.module.css'
import { getSacramentGuide } from '@/components/life/queries'

export const metadata: Metadata = {
  alternates: { canonical: '/vida/batismo' },
  title: 'Batismo',
  description:
    'Como pedir o Batismo na Paróquia Nossa Senhora Aparecida, no Jardim Ingá: quem pode ser padrinho, documentos, preparação e perguntas frequentes.',
}

export default async function BaptismPage() {
  const guide = await getSacramentGuide('batismo')

  return (
    <div className="page">
      <div className={`container ${styles.pageInner}`}>
        <SacramentGuideView
          guide={guide}
          fallbackTitle="Batismo"
          fallbackIntro="O início da vida cristã, em comunidade."
        />
      </div>
    </div>
  )
}
