import type { MetadataRoute } from 'next'

import { getSiteURL } from '@/lib/deploy-env'

/**
 * Must live at the root of `app/`: inside the `(frontend)` group the `[...rest]` catch-all
 * answered /robots.txt with the 404 page (and its `noindex`).
 */
export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteURL()

  // Vercel previews (homolog included) are copies of the site: keep them out of search.
  if (process.env.VERCEL && process.env.VERCEL_ENV !== 'production') {
    return { rules: { userAgent: '*', disallow: '/' } }
  }

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api', '/preview'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  }
}
