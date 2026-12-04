import type { Metadata } from 'next'

import { NotFoundView } from '@/components/site/NotFoundView'

export const metadata: Metadata = {
  title: 'Página não encontrada',
  robots: { index: false },
}

export default function NotFound() {
  return <NotFoundView />
}
