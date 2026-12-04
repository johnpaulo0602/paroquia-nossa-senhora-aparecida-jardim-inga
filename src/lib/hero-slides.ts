import type { Event, Highlight, Media, Post } from '@/payload-types'

type SlideBase = {
  id: number | string
  href: string
  external?: boolean
}

/** Ready-made art: the text is part of the image, so the whole banner is one link. */
export type ArtSlide = SlideBase & {
  kind: 'art'
  alt: string
  artDesktop: Media
  artMobile?: Media | null
}

/** Any photo, with the text set beside it by the site. */
export type PhotoSlide = SlideBase & {
  kind: 'photo'
  eyebrow: string
  title: string
  summary: string
  ctaLabel: string
  image?: Media | null
}

export type HeroSlide = ArtSlide | PhotoSlide

const relation = <T extends Post | Event | Media>(value: number | T | null | undefined) =>
  value && typeof value === 'object' ? value : null

const internalPath = (value: string | null | undefined) =>
  value?.startsWith('/') && !value.startsWith('//') ? value : null

function highlightDestination(highlight: Highlight): Pick<SlideBase, 'href' | 'external'> {
  const post = relation(highlight.post)
  const event = relation(highlight.event)

  if (highlight.destinationType === 'post' && post) {
    return { href: `/comunicacao/${encodeURIComponent(post.slug)}`, external: false }
  }
  if (highlight.destinationType === 'event' && event) {
    return { href: `/eventos/${encodeURIComponent(event.slug)}`, external: false }
  }
  const path =
    highlight.destinationType === 'internal' ? internalPath(highlight.internalPath) : null
  if (path) return { href: path, external: false }
  if (highlight.destinationType === 'external' && highlight.externalUrl) {
    return { href: highlight.externalUrl, external: true }
  }
  return { href: '/comunicacao', external: false }
}

/** Accessible name of a slide: its title, or the art's alt text. */
export const slideLabel = (slide: HeroSlide) => (slide.kind === 'art' ? slide.alt : slide.title)

/**
 * Turns a CMS banner into a carousel slide. Returns null for an art banner whose image is
 * missing (deleted media), so the carousel never shows an empty frame.
 */
export function highlightToSlide(highlight: Highlight): HeroSlide | null {
  const destination = highlightDestination(highlight)

  if (highlight.bannerType === 'art') {
    const artDesktop = relation(highlight.artDesktop)
    if (!artDesktop?.url) return null
    const artMobile = relation(highlight.artMobile)

    return {
      kind: 'art',
      id: highlight.id,
      alt: highlight.altText?.trim() || artDesktop.alt,
      artDesktop,
      artMobile: artMobile?.url ? artMobile : null,
      ...destination,
    }
  }

  const post = relation(highlight.post)
  const event = relation(highlight.event)

  return {
    kind: 'photo',
    id: highlight.id,
    title: highlight.title || post?.title || event?.title || 'Nossa Senhora Aparecida',
    eyebrow: highlight.eyebrow || 'Paróquia · Jardim Ingá',
    summary:
      highlight.summary ||
      post?.summary ||
      event?.summary ||
      'Acompanhe as informações e os encontros da nossa comunidade.',
    image: relation(highlight.image) || relation(post?.cover) || relation(event?.cover),
    ctaLabel: highlight.ctaLabel || 'Saiba mais',
    ...destination,
  }
}

export const highlightsToSlides = (highlights: Highlight[]) =>
  highlights.map(highlightToSlide).filter((slide): slide is HeroSlide => slide !== null)
