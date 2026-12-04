import type { AnchorHTMLAttributes, ReactNode } from 'react'

import { Icon, type IconName } from './Icon'
import { SmartLink } from './SmartLink'
import styles from './base.module.css'

/**
 * A text link followed by an arrow (16px, 6px apart): 14px, 600, `--navy-800`, line-height 1.
 * Without `href` it renders the same look as a `<span>`, for the call to action inside a card
 * that is itself one link (links are never nested). `onDark` turns it white.
 */
type TextLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'children' | 'className'> & {
  children: ReactNode
  href?: string
  external?: boolean | null
  onDark?: boolean
  icon?: IconName
  className?: string
}

export function TextLink({ children, href, external, onDark, icon, className, ...props }: TextLinkProps) {
  const classes = [styles.textLink, onDark ? styles.textLinkOnDark : '', className].filter(Boolean).join(' ')
  const newTab = Boolean(href && /^https?:/.test(href) && external !== false)
  const content = (
    <>
      {children}
      <Icon name={icon ?? (newTab ? 'external-link' : 'arrow-right')} />
      {newTab && <span className="sr-only"> (abre em nova aba)</span>}
    </>
  )

  if (!href) return <span className={classes}>{content}</span>

  return (
    <SmartLink className={classes} external={external} href={href} {...props}>
      {content}
    </SmartLink>
  )
}
