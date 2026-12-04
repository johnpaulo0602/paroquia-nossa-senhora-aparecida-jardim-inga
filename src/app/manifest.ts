import type { MetadataRoute } from 'next'

/** Served at /manifest.webmanifest. Icons come from the brand kit in /public/brand. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Paróquia Nossa Senhora Aparecida — Jardim Ingá',
    short_name: 'N. Sra. Aparecida',
    description:
      'Celebrações, comunicação, agenda e vida comunitária da Paróquia Nossa Senhora Aparecida, no Jardim Ingá, em Luziânia-GO.',
    lang: 'pt-BR',
    start_url: '/',
    display: 'standalone',
    theme_color: '#102a4c',
    background_color: '#ffffff',
    icons: [
      { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      {
        src: '/brand/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  }
}
