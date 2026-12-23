import type { ReactNode } from 'react'
import { avatarColor, initials } from '@/shared/format'
import { Icon, type IconName } from './Icon'

export function Card({
  title,
  actions,
  children,
  className = '',
  flush,
  id,
}: {
  title?: ReactNode
  actions?: ReactNode
  children: ReactNode
  className?: string
  /** Lets tables and lists run edge to edge inside the card. */
  flush?: boolean
  id?: string
}) {
  const headingId = id ? `${id}-title` : undefined
  return (
    <section className={`card ${flush ? 'card-flush' : ''} ${className}`.trim()} aria-labelledby={title ? headingId : undefined}>
      {(title || actions) && (
        <div className="card-header">
          {title && <h2 id={headingId}>{title}</h2>}
          {actions}
        </div>
      )}
      <div className="card-body">{children}</div>
    </section>
  )
}

export function PageHeader({
  title,
  description,
  actions,
  breadcrumbs,
}: {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  breadcrumbs?: ReactNode
}) {
  return (
    <header className="page-header">
      <div className="titles">
        {breadcrumbs && <div className="breadcrumbs">{breadcrumbs}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="row">{actions}</div>}
    </header>
  )
}

type Tone = 'neutral' | 'success' | 'danger' | 'warning' | 'info' | 'primary'

export function Badge({ tone = 'neutral', icon, children }: { tone?: Tone; icon?: IconName; children: ReactNode }) {
  return (
    <span className={`badge ${tone === 'neutral' ? '' : `badge-${tone}`}`.trim()}>
      {icon && <Icon name={icon} size={12} />}
      {children}
    </span>
  )
}

export function Avatar({ name, size }: { name: string; size?: 'sm' }) {
  return (
    <span className={`avatar ${size ?? ''}`.trim()} style={{ background: avatarColor(name) }} aria-hidden="true">
      {initials(name)}
    </span>
  )
}

export function EmptyState({
  icon = 'info',
  title,
  children,
  action,
}: {
  icon?: IconName
  title: string
  children?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="empty">
      <span className="icon-chip">
        <Icon name={icon} size={22} />
      </span>
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  )
}

export function Skeleton({ height = '1rem', width = '100%' }: { height?: string; width?: string }) {
  return <div className="skeleton" style={{ height, width }} aria-hidden="true" />
}

/** Placeholder rows shown while a list loads. */
export function SkeletonRows({ rows = 4 }: { rows?: number }) {
  return (
    <div className="stack-sm" role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} height="2.6rem" />
      ))}
    </div>
  )
}

export function ProgressBar({
  value,
  tone,
  label,
}: {
  /** 0 to 100 */
  value: number
  tone?: 'success' | 'warning' | 'danger'
  label: string
}) {
  const clamped = Math.max(0, Math.min(100, value))
  return (
    <div className={`progress ${tone ?? ''}`.trim()} role="progressbar" aria-label={label} aria-valuenow={Math.round(clamped)} aria-valuemin={0} aria-valuemax={100}>
      <span style={{ width: `${clamped}%` }} />
    </div>
  )
}

export function Alert({ tone = 'info', children }: { tone?: 'error' | 'success' | 'info' | 'warning'; children: ReactNode }) {
  const icon: IconName = tone === 'success' ? 'check' : tone === 'info' ? 'info' : 'alert'
  return (
    <div className={`alert alert-${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon name={icon} size={16} style={{ marginTop: 3, flex: 'none' }} />
      <div>{children}</div>
    </div>
  )
}

/** Headline number with an optional trend, for dashboards. */
export function Stat({
  label,
  value,
  icon,
  foot,
  loading,
}: {
  label: string
  value: ReactNode
  icon?: IconName
  foot?: ReactNode
  loading?: boolean
}) {
  return (
    <div className="card stat">
      <div className="stat-label">
        {icon && <Icon name={icon} size={16} />}
        {label}
      </div>
      {loading ? <Skeleton height="2rem" width="70%" /> : <div className="stat-value">{value}</div>}
      {foot && <div className="stat-foot">{foot}</div>}
    </div>
  )
}

export function Delta({ percent, goodWhen = 'up' }: { percent: number | null; goodWhen?: 'up' | 'down' }) {
  if (percent === null) return <span className="delta flat">no prior data</span>
  const up = percent > 0
  const flat = Math.abs(percent) < 0.05
  const good = flat ? null : up === (goodWhen === 'up')
  return (
    <span className={`delta ${flat ? 'flat' : good ? 'good' : 'bad'}`}>
      {!flat && <Icon name={up ? 'arrowUpRight' : 'arrowDownLeft'} size={13} />}
      {flat ? 'no change' : `${Math.abs(percent).toFixed(0)}%`}
    </span>
  )
}
