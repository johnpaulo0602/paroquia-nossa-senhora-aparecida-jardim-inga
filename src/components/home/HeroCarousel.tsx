'use client'

import Image, { getImageProps } from 'next/image'
import { type CSSProperties, useEffect, useRef, useState, useSyncExternalStore } from 'react'

import type { Media } from '@/payload-types'
import { type ArtSlide, type HeroSlide, type PhotoSlide, slideLabel } from '@/lib/hero-slides'

import { Icon } from '@/components/site/Icon'
import { MediaImage, normalizeMediaSrc } from '@/components/site/MediaImage'
import { SmartLink } from '@/components/site/SmartLink'

import styles from './HeroCarousel.module.css'

export type { HeroSlide } from '@/lib/hero-slides'

type HeroCarouselProps = {
  slides: HeroSlide[]
  /** Accessible name of the carousel region. */
  label?: string
  /** The page's h1 while ready-made art is showing (its text is part of the image). */
  heading?: string
  /** Rotate the slides on their own, with a stop/start control (WAI-APG carousel pattern). */
  autoPlay?: boolean
}

/** Same breakpoint as the stacked layout in HeroCarousel.module.css (md). */
const MOBILE_QUERY = '(max-width: 768px)'
const SIZES = '(max-width: 768px) 100vw, 1240px'

/** How long each slide stays on screen while the carousel rotates on its own. */
const AUTOPLAY_INTERVAL_MS = 6000

/** Live `prefers-reduced-motion` value; false while rendering on the server. */
function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia('(prefers-reduced-motion: reduce)')
      query.addEventListener('change', onChange)
      return () => query.removeEventListener('change', onChange)
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  )
}

/** Focal point (0–100) chosen in the CMS, as CSS object-position. */
const focalPosition = (image?: Media | null) =>
  image && typeof image.focalX === 'number' && typeof image.focalY === 'number'
    ? `${image.focalX}% ${image.focalY}%`
    : 'center'

const imageProps = (image: Media, alt: string, eager: boolean) =>
  getImageProps({
    alt,
    fetchPriority: eager ? 'high' : undefined,
    height: image.height || 700,
    loading: eager ? 'eager' : 'lazy',
    sizes: SIZES,
    src: normalizeMediaSrc(image.url || ''),
    width: image.width || 1920,
  }).props

function ArtBanner({ slide, eager }: { slide: ArtSlide; eager: boolean }) {
  const desktop = imageProps(slide.artDesktop, slide.alt, eager)
  const mobile = slide.artMobile ? imageProps(slide.artMobile, slide.alt, eager) : null
  const blur = {
    '--art-blur': slide.artDesktop.blurData ? `url("${slide.artDesktop.blurData}")` : undefined,
    '--art-blur-mobile': slide.artMobile?.blurData
      ? `url("${slide.artMobile.blurData}")`
      : undefined,
  } as CSSProperties

  return (
    <SmartLink
      aria-label={slide.alt}
      className={`${styles.art} ${mobile ? '' : styles.artWideOnly}`}
      external={slide.external}
      href={slide.href}
      style={blur}
    >
      <picture>
        {mobile && <source media={MOBILE_QUERY} sizes={SIZES} srcSet={mobile.srcSet} />}
        <img {...desktop} alt={slide.alt} className={styles.artImage} />
      </picture>
    </SmartLink>
  )
}

function PhotoBanner({ slide, eager, active }: { slide: PhotoSlide; eager: boolean; active: boolean }) {
  // The active photo slide carries the page's only h1; hidden slides keep an h2.
  const Title = active ? 'h1' : 'h2'
  return (
    <div className={styles.photo}>
      <div className={styles.copy}>
        <span className="eyebrow">{slide.eyebrow}</span>
        <Title className={styles.title}>{slide.title}</Title>
        <p className={styles.summary}>{slide.summary}</p>
        <SmartLink icon className="button" external={slide.external} href={slide.href}>
          {slide.ctaLabel}
        </SmartLink>
      </div>
      <div className={styles.media}>
        {slide.image ? (
          <MediaImage
            alt=""
            className={styles.photoImage}
            eager={eager}
            image={slide.image}
            sizes="(max-width: 768px) 100vw, 720px"
            style={{ objectPosition: focalPosition(slide.image) }}
          />
        ) : (
          <Image
            alt=""
            className={styles.photoImage}
            fill
            priority={eager}
            sizes="(max-width: 768px) 100vw, 720px"
            src="/images/matriz-atual.jpg"
          />
        )}
      </div>
    </div>
  )
}

export function HeroCarousel({
  slides,
  label = 'Destaques da paróquia',
  heading = 'Paróquia Nossa Senhora Aparecida',
  autoPlay = false,
}: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const active = slides[activeIndex] || slides[0]
  const total = slides.length
  const canRotate = autoPlay && total > 1

  // Rotation follows the WAI-APG carousel pattern: `rotating` mirrors the stop/start control,
  // focus or hover over the carousel holds the timer, and asking to play overrides both. Until
  // the user chooses, the slides rotate on their own — except under prefers-reduced-motion,
  // since rotation is motion.
  const [rotationChoice, setRotationChoice] = useState<boolean | null>(null)
  const prefersReducedMotion = usePrefersReducedMotion()
  const rotating = rotationChoice ?? (canRotate && !prefersReducedMotion)
  const [focusWithin, setFocusWithin] = useState(false)
  const hasHover = useRef(false)
  const userAskedToPlay = useRef(false)
  const rotationButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!rotating || total < 2) return
    const timer = window.setInterval(() => {
      if ((!focusWithin && !hasHover.current) || userAskedToPlay.current) {
        setActiveIndex((index) => (index + 1) % total)
      }
    }, AUTOPLAY_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [rotating, focusWithin, total])

  if (!active) return null

  const selectSlide = (index: number) => setActiveIndex((index + total) % total)
  const toggleRotation = () => {
    userAskedToPlay.current = !rotating
    setRotationChoice(!rotating)
  }

  return (
    <section
      aria-label={label}
      aria-roledescription="carrossel"
      className={styles.carousel}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false)
      }}
      onFocus={() => setFocusWithin(true)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') selectSlide(activeIndex - 1)
        if (event.key === 'ArrowRight') selectSlide(activeIndex + 1)
      }}
      onMouseOut={() => {
        hasHover.current = false
      }}
      onMouseOver={(event) => {
        // Hovering the stop/start control doesn't hold the rotation: the pointer may rest on
        // it right after the user asked for the slides to play.
        hasHover.current = !rotationButtonRef.current?.contains(event.target as Node)
      }}
    >
      {/* First in the tab order, so the rotation can be stopped before reaching the slides. */}
      {canRotate && (
        <button
          aria-label={rotating ? 'Pausar rotação automática' : 'Iniciar rotação automática'}
          className={`button-secondary ${styles.rotation}`}
          onClick={toggleRotation}
          ref={rotationButtonRef}
          type="button"
        >
          <Icon name={rotating ? 'pause' : 'play'} />
        </button>
      )}
      {active.kind === 'art' && <h1 className="sr-only">{heading}</h1>}
      {/* Every slide sits in the same grid cell, so the height never jumps between slides. */}
      <div className={styles.track}>
        {slides.map((slide, index) => {
          const isActive = index === activeIndex
          return (
            <div
              aria-hidden={!isActive}
              aria-label={`${index + 1} de ${total}`}
              aria-roledescription="slide"
              className={styles.slide}
              data-active={isActive}
              data-kind={slide.kind}
              inert={!isActive}
              key={slide.id}
              role="group"
            >
              {slide.kind === 'art' ? (
                <ArtBanner eager={index === 0} slide={slide} />
              ) : (
                <PhotoBanner active={isActive} eager={index === 0} slide={slide} />
              )}
            </div>
          )
        })}
      </div>
      {total > 1 && (
        <div className={`${styles.controls} ${canRotate ? styles.controlsWithRotation : ''}`}>
          <div aria-label="Escolher destaque" className={styles.dots} role="group">
            {slides.map((slide, index) => (
              <button
                aria-label={`Exibir destaque ${index + 1}: ${slideLabel(slide)}`}
                aria-pressed={index === activeIndex}
                key={slide.id}
                onClick={() => selectSlide(index)}
                type="button"
              />
            ))}
          </div>
          <div className={styles.arrows}>
            <button
              aria-label="Destaque anterior"
              className="button-secondary"
              onClick={() => selectSlide(activeIndex - 1)}
              type="button"
            >
              <Icon name="arrowLeft" />
            </button>
            <button
              aria-label="Próximo destaque"
              className="button-secondary"
              onClick={() => selectSlide(activeIndex + 1)}
              type="button"
            >
              <Icon name="arrow" />
            </button>
          </div>
        </div>
      )}
      {/* Quiet while rotating on its own, so the rotation doesn't spam screen readers. */}
      <p aria-live={rotating && !focusWithin ? 'off' : 'polite'} className="sr-only">
        Destaque {activeIndex + 1} de {total}: {slideLabel(active)}
      </p>
    </section>
  )
}
