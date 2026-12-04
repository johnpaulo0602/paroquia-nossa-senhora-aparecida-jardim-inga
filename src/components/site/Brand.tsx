import type { SiteSetting } from '@/payload-types'

import { SmartLink } from './SmartLink'
import styles from './Brand.module.css'

/**
 * Where the signature sits:
 * - `header`: masthead, light background;
 * - `footer`: footer on `--blue-50`;
 * - `onDark`: footer layout on a navy background (the `-dark` files).
 */
export type BrandVariant = 'header' | 'footer' | 'onDark'

type BrandProps = {
  settings: SiteSetting | null
  variant?: BrandVariant
}

type Art = { src: string; width: number; height: number }
type Lockup = { image: Art; small?: Art & { media: string }; eager: boolean }

/**
 * The official signature from /public/brand. Name and support lines are outlined in the
 * SVGs, so nothing is set in HTML next to them. width/height follow each file's viewBox at
 * the height it is shown, so the box is reserved before the file loads.
 */
const lockups: Record<BrandVariant, Lockup> = {
  // 586.3 × 100: 44px on desktop, 36px at ≤1280px (CSS). The small horizontal lockup
  // (≈438px at 48px) plus the menu needs ~1307px and overflows the 1240px container even at
  // 1366px, so the header uses the compact lockup at every width.
  header: {
    image: { src: '/brand/logo-compacto.svg', width: 258, height: 44 },
    eager: true,
  },
  // 911.6 × 100 at 64px · 600.7 × 264 at 120px.
  footer: {
    image: { src: '/brand/logo-horizontal.svg', width: 583, height: 64 },
    small: {
      src: '/brand/logo-vertical.svg',
      width: 273,
      height: 120,
      media: '(max-width: 768px)',
    },
    eager: false,
  },
  onDark: {
    image: { src: '/brand/logo-horizontal-dark.svg', width: 583, height: 64 },
    small: {
      src: '/brand/logo-vertical-dark.svg',
      width: 273,
      height: 120,
      media: '(max-width: 768px)',
    },
    eager: false,
  },
}

export function Brand({ settings, variant = 'header' }: BrandProps) {
  const name = settings?.name || 'Paróquia Nossa Senhora Aparecida'
  const { image, small, eager } = lockups[variant]

  return (
    <SmartLink
      aria-label={`${name} — página inicial`}
      className={`${styles.brand} ${variant === 'header' ? styles.header : styles.footer}`}
      href="/"
    >
      <picture>
        {small && (
          <source
            height={small.height}
            media={small.media}
            srcSet={small.src}
            width={small.width}
          />
        )}
        {/* Empty alt: the link already carries the name, so screen readers say it once. */}
        <img
          alt=""
          decoding={eager ? 'sync' : 'async'}
          fetchPriority={eager ? 'high' : undefined}
          height={image.height}
          loading={eager ? 'eager' : 'lazy'}
          src={image.src}
          width={image.width}
        />
      </picture>
    </SmartLink>
  )
}
