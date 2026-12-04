import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'

import { Icon, type IconName } from './Icon'
import { SmartLink } from './SmartLink'
import styles from './base.module.css'

/**
 * The site's button, as a link (`href`) or a `<button>`.
 * - `primary` navy, `secondary` outlined, `light` white on navy, `ghostDark` outlined on navy.
 * - `md` is 48px (`--control-h`), `sm` 44px (`--target-min`).
 * - One icon at most, 16px, 8px from the text: an action icon (map, phone) in `iconStart`,
 *   an arrow or external-link icon in `iconEnd`.
 */
export type ButtonVariant = 'primary' | 'secondary' | 'light' | 'ghostDark'
export type ButtonSize = 'md' | 'sm'

type IconProps = { iconStart?: IconName; iconEnd?: never } | { iconEnd?: IconName; iconStart?: never }

type CommonProps = IconProps & {
  children: ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
}

type LinkProps = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'children' | 'className'> & {
    href: string
    external?: boolean | null
  }

type NativeButtonProps = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'> & { href?: undefined }

export type ButtonProps = LinkProps | NativeButtonProps

export const buttonClassName = (variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string) =>
  [styles.button, styles[variant], size === 'sm' ? styles.sm : '', className].filter(Boolean).join(' ')

const opensNewTab = (href: string, external?: boolean | null) => /^https?:/.test(href) && (external ?? true)

export function Button(props: ButtonProps) {
  const { children, variant, size, className, iconStart, iconEnd, ...rest } = props
  const classes = buttonClassName(variant, size, className)
  const content = (newTab = false) => (
    <>
      {iconStart && <Icon name={iconStart} />}
      {children}
      {iconEnd && <Icon name={iconEnd} />}
      {newTab && <span className="sr-only"> (abre em nova aba)</span>}
    </>
  )

  if ('href' in rest && typeof rest.href === 'string') {
    const { href, external, ...anchor } = rest as Omit<LinkProps, keyof CommonProps>
    return (
      <SmartLink className={classes} external={external} href={href} {...anchor}>
        {content(opensNewTab(href, external))}
      </SmartLink>
    )
  }

  const { type = 'button', ...button } = rest as Omit<NativeButtonProps, keyof CommonProps>
  return (
    <button className={classes} type={type} {...button}>
      {content()}
    </button>
  )
}
