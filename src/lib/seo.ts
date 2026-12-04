/**
 * Search and answer-engine helpers: canonical URLs and schema.org JSON-LD.
 *
 * Every public page declares its own canonical path (Next resolves it against
 * `metadataBase`), so the custom domain is the one indexed, and variants such as
 * `/eventos/x?data=…` or the vercel.app hostnames point back to the clean URL.
 */
import type { Metadata } from 'next'

import { getSiteURL } from '@/lib/deploy-env'
import type { Community, Event, Media, Post, SiteSetting } from '@/payload-types'

export const PARISH_NAME = 'Paróquia Nossa Senhora Aparecida'
export const DIOCESE = { name: 'Diocese de Luziânia', url: 'https://diocesedeluziania.com.br/' }

/** Default share image. A page that sets its own `openGraph.images` replaces it. */
export const shareImage = {
  url: '/brand/og-image.png',
  width: 1200,
  height: 630,
  alt: 'Paróquia Nossa Senhora Aparecida — Jardim Ingá, Luziânia-GO',
}

/**
 * Next replaces (does not merge) a parent's `openGraph`/`twitter` when a page sets its own,
 * so pages spread these to keep the site name, locale and image.
 */
export const baseOpenGraph = {
  type: 'website',
  locale: 'pt_BR',
  siteName: 'Paróquia Nossa Senhora Aparecida — Jardim Ingá',
  images: [shareImage],
} satisfies Metadata['openGraph']

export const baseTwitter = {
  card: 'summary_large_image',
  images: [shareImage],
} satisfies Metadata['twitter']

/** `alternates.canonical` for a path such as `/horarios`. */
export const canonical = (path: string | null): Pick<Metadata, 'alternates'> =>
  path === null ? {} : { alternates: { canonical: path || '/' } }

/**
 * Where a post lives: Comunicação when it belongs there, otherwise Reflexões. A post in both
 * areas answers on both URLs, and this one is the canonical.
 */
export const postPath = (post: Pick<Post, 'slug' | 'editorialAreas'>) => {
  const slug = encodeURIComponent(post.slug)
  if (post.editorialAreas.includes('communication')) return `/comunicacao/${slug}`
  if (post.editorialAreas.some((area) => area === 'spirituality' || area === 'pastorum'))
    return `/reflexoes/${slug}`
  return null
}

const absolute = (path: string) => new URL(path, `${getSiteURL()}/`).toString()

const mediaURL = (media: unknown) => {
  if (!media || typeof media !== 'object') return undefined
  const url = (media as Media).url
  return url ? absolute(url) : undefined
}

const PARISH_ID = () => `${getSiteURL()}/#paroquia`

const dayOfWeek: Record<string, string> = {
  sunday: 'https://schema.org/Sunday',
  monday: 'https://schema.org/Monday',
  tuesday: 'https://schema.org/Tuesday',
  wednesday: 'https://schema.org/Wednesday',
  thursday: 'https://schema.org/Thursday',
  friday: 'https://schema.org/Friday',
  saturday: 'https://schema.org/Saturday',
}

/** A reference to the parish entity declared once in the layout. */
const parishRef = () => ({ '@id': PARISH_ID() })

const postalAddress = (streetAddress?: string | null, postalCode?: string | null) =>
  streetAddress
    ? {
        '@type': 'PostalAddress',
        streetAddress,
        ...(postalCode ? { postalCode } : {}),
        addressLocality: 'Luziânia',
        addressRegion: 'GO',
        addressCountry: 'BR',
      }
    : undefined

/** The parish (a schema.org `Church`) and the website, rendered on every page. */
export function siteJsonLd(settings: SiteSetting | null) {
  const url = getSiteURL()
  const hours = (settings?.secretariatHours || []).flatMap((slot) => {
    const day = slot.weekday ? dayOfWeek[slot.weekday] : undefined
    if (!day || !slot.opensAt || !slot.closesAt) return []
    const spec = (opens: string, closes: string) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: day,
      opens,
      closes,
    })
    return [
      spec(slot.opensAt, slot.closesAt),
      ...(slot.secondOpensAt && slot.secondClosesAt
        ? [spec(slot.secondOpensAt, slot.secondClosesAt)]
        : []),
    ]
  })
  const sameAs = [settings?.instagramUrl, settings?.facebookUrl].filter(Boolean)

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Church',
        '@id': PARISH_ID(),
        name: settings?.name || PARISH_NAME,
        alternateName: 'Paróquia Nossa Senhora Aparecida do Jardim Ingá',
        url,
        logo: absolute('/brand/icon-512.png'),
        image: absolute('/brand/og-image.png'),
        description:
          'Paróquia católica da Diocese de Luziânia no Jardim Ingá, Luziânia (GO), com igreja matriz e capelas nos bairros da região.',
        address: postalAddress(settings?.address, settings?.postalCode),
        ...(settings?.phone ? { telephone: settings.phone } : {}),
        ...(settings?.email ? { email: settings.email } : {}),
        ...(settings?.mapUrl ? { hasMap: settings.mapUrl } : {}),
        ...(hours.length ? { openingHoursSpecification: hours } : {}),
        ...(sameAs.length ? { sameAs } : {}),
        parentOrganization: {
          '@type': 'Organization',
          name: settings?.diocese || DIOCESE.name,
          url: DIOCESE.url,
        },
        areaServed: { '@type': 'Place', name: 'Jardim Ingá, Luziânia — GO' },
      },
      {
        '@type': 'WebSite',
        '@id': `${url}/#site`,
        url,
        name: `${PARISH_NAME} — Jardim Ingá`,
        inLanguage: 'pt-BR',
        publisher: parishRef(),
      },
    ],
  }
}

export function postJsonLd(post: Post, path: string) {
  const author = post.author && typeof post.author === 'object' ? post.author.name : null
  return {
    '@context': 'https://schema.org',
    '@type': post.format === 'news' ? 'NewsArticle' : 'Article',
    headline: post.title,
    description: post.summary || undefined,
    url: absolute(path),
    mainEntityOfPage: absolute(path),
    image: mediaURL(post.cover),
    datePublished: post.publishedAt || post.createdAt,
    dateModified: post.updatedAt,
    inLanguage: 'pt-BR',
    author: author ? { '@type': 'Person', name: author } : parishRef(),
    publisher: parishRef(),
    ...(post.sourceUrl ? { isBasedOn: post.sourceUrl } : {}),
  }
}

export function eventJsonLd(
  event: Event,
  path: string,
  occurrence: { startsAt: string; endsAt: string },
  location: string,
) {
  const community =
    event.community && typeof event.community === 'object' ? (event.community as Community) : null
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title || 'Evento paroquial',
    description: event.summary || undefined,
    url: absolute(path),
    image: mediaURL(event.cover),
    startDate: occurrence.startsAt,
    endDate: occurrence.endsAt,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: location,
      ...(community?.address ? { address: postalAddress(community.address) } : {}),
    },
    organizer: parishRef(),
    inLanguage: 'pt-BR',
  }
}

export function communityJsonLd(community: Community, path: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Church',
    name: community.name,
    url: absolute(path),
    image: mediaURL(community.cover),
    address: postalAddress(community.address),
    ...(community.publicPhone ? { telephone: community.publicPhone } : {}),
    ...(community.mapUrl ? { hasMap: community.mapUrl } : {}),
    parentOrganization: parishRef(),
  }
}

/** `BreadcrumbList` from `[label, path]` pairs, home first. */
export function breadcrumbJsonLd(items: [string, string][]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [['Início', '/'] as [string, string], ...items].map(([name, path], index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: absolute(path),
    })),
  }
}

/** `FAQPage` from question/answer pairs (sacrament guides). Empty lists render nothing. */
export function faqJsonLd(items: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  }
}

type LexicalNode = { text?: unknown; children?: LexicalNode[] }

/** Plain text of a rich-text field, cut on a word boundary for meta descriptions. */
export function richTextExcerpt(value: unknown, max = 155): string {
  const parts: string[] = []
  const walk = (node: LexicalNode) => {
    if (typeof node.text === 'string') parts.push(node.text)
    node.children?.forEach(walk)
    if (node.children) parts.push(' ')
  }
  const root = (value as { root?: LexicalNode } | null)?.root
  if (root) walk(root)
  const text = parts.join('').replace(/\s+/g, ' ').trim()
  if (text.length <= max) return text
  const cut = text.slice(0, max - 1)
  // Keep the last word when the cut lands right at its end.
  const end = text[max - 1] === ' ' ? cut.length : cut.lastIndexOf(' ')
  return `${cut.slice(0, end).replace(/[\s,;:]+$/, '')}…`
}
