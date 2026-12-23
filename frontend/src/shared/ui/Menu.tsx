import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from './Button'
import { Icon, type IconName } from './Icon'

export type MenuEntry =
  | { kind?: 'item'; label: string; icon?: IconName; onSelect?: () => void; to?: string; danger?: boolean }
  | { kind: 'separator' }

/** Dropdown of actions. `trigger` is the visible button content. */
export function Menu({
  label,
  trigger,
  entries,
  variant = 'secondary',
  size,
}: {
  label: string
  trigger: ReactNode
  entries: MenuEntry[]
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md'
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="menu" ref={root}>
      <Button variant={variant} size={size} aria-haspopup="menu" aria-expanded={open} aria-label={label} onClick={() => setOpen(!open)}>
        {trigger}
      </Button>
      {open && (
        <div className="menu-panel" role="menu">
          {entries.map((entry, index) => {
            if (entry.kind === 'separator') return <div key={index} className="menu-sep" role="separator" />
            const content = (
              <>
                {entry.icon && <Icon name={entry.icon} size={16} />}
                {entry.label}
              </>
            )
            const cls = `menu-item ${entry.danger ? 'danger' : ''}`.trim()
            return entry.to ? (
              <Link key={entry.label} className={cls} role="menuitem" to={entry.to} onClick={() => setOpen(false)}>
                {content}
              </Link>
            ) : (
              <button
                key={entry.label}
                className={cls}
                role="menuitem"
                type="button"
                onClick={() => {
                  setOpen(false)
                  entry.onSelect?.()
                }}
              >
                {content}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
