'use client'

import Image, { getImageProps } from 'next/image'
import { type CSSProperties, useState } from 'react'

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
}

/** Same breakpoint as the stacked layout in HeroCarousel.module.css (md). */
const MOBILE_QUERY = '(max-width: 768px)'
const SIZES = '(max-width: 768px) 100vw, 1240px'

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
}: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const active = slides[activeIndex] || slides[0]
  if (!active) return null

  const total = slides.length
  const selectSlide = (index: number) => setActiveIndex((index + total) % total)

  return (
    <section
      aria-label={label}
      aria-roledescription="carrossel"
      className={styles.carousel}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') selectSlide(activeIndex - 1)
        if (event.key === 'ArrowRight') selectSlide(activeIndex + 1)
      }}
    >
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
        <div className={styles.controls}>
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
      <p aria-live="polite" className="sr-only">
        Destaque {activeIndex + 1} de {total}: {slideLabel(active)}
      </p>
    </section>
  )
}
