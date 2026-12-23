import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { Icon, type IconName } from './Icon'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-soft'

interface CommonProps {
  variant?: Variant
  size?: 'md' | 'sm'
  icon?: IconName
  block?: boolean
  children?: ReactNode
}

function classes({ variant = 'secondary', size = 'md', block, iconOnly }: CommonProps & { iconOnly?: boolean }) {
  return ['btn', `btn-${variant}`, size === 'sm' && 'btn-sm', iconOnly && 'btn-icon', block && 'btn-block']
    .filter(Boolean)
    .join(' ')
}

export function Button({
  variant,
  size,
  icon,
  block,
  children,
  pending,
  type = 'button',
  disabled,
  ...rest
}: CommonProps & { pending?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      type={type}
      className={`${classes({ variant, size, block, iconOnly: !children })} ${rest.className ?? ''}`.trim()}
      disabled={disabled || pending}
    >
      {pending ? <span className="spinner" aria-hidden="true" /> : icon && <Icon name={icon} size={size === 'sm' ? 15 : 17} />}
      {children}
    </button>
  )
}

/** A router link that looks like a button. */
export function ButtonLink({ variant, size, icon, block, children, ...rest }: CommonProps & LinkProps) {
  return (
    <Link {...rest} className={classes({ variant, size, block, iconOnly: !children })}>
      {icon && <Icon name={icon} size={size === 'sm' ? 15 : 17} />}
      {children}
    </Link>
  )
}
