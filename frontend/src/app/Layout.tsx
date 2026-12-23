import { useEffect, useMemo, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { features } from '@/features/registry'
import type { NavItem, NavSection } from '@/features/types'
import { useSettings } from '@/shared/theme/SettingsProvider'
import { Button, Icon, Menu } from '@/shared/ui'
import { useApiStatus } from './useApiStatus'

const SECTION_LABELS: Record<NavSection, string> = { main: 'Banking', tools: 'Tools', system: 'System' }
const SECTION_ORDER: NavSection[] = ['main', 'tools', 'system']

function navItems(): { section: NavSection; items: NavItem[] }[] {
  const bySection = new Map<NavSection, NavItem[]>()
  for (const feature of features) {
    const section = feature.section ?? 'main'
    const items = feature.nav ?? [{ label: feature.label, path: feature.path, icon: feature.icon ?? 'dashboard' }]
    bySection.set(section, [...(bySection.get(section) ?? []), ...items])
  }
  return SECTION_ORDER.filter((s) => bySection.has(s)).map((section) => ({ section, items: bySection.get(section)! }))
}

export function Layout() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const status = useApiStatus()
  const { settings, resolvedTheme, update } = useSettings()
  const groups = useMemo(navItems, [])
  const quickActions = useMemo(
    () => features.flatMap((f) => (f.quickActions ?? []).map((a) => ({ kind: 'item' as const, label: a.label, icon: a.icon, to: a.path }))),
    [],
  )

  useEffect(() => setOpen(false), [location.pathname])

  return (
    <div className="shell">
      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Sidebar">
        <NavLink to="/" className="brand">
          <span className="brand-mark">
            <Icon name="bank" size={18} />
          </span>
          Bank
        </NavLink>
        <nav aria-label="Main" className="stack-sm" style={{ gap: '1rem' }}>
          {groups.map(({ section, items }) => (
            <div className="nav-group" key={section}>
              <div className="nav-label">{SECTION_LABELS[section]}</div>
              {items.map((item) => (
                <NavLink key={item.path} to={item.path} className="nav-link">
                  <Icon name={item.icon} />
                  {item.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-footer">
          <span className="status-pill" role="status">
            <span className={`status-dot ${status === 'checking' ? '' : status}`} />
            {status === 'up' ? 'API online' : status === 'down' ? 'API unreachable' : 'Checking API…'}
          </span>
        </div>
      </aside>
      <div className={`drawer-backdrop ${open ? 'open' : ''}`} onClick={() => setOpen(false)} />

      <div className="main-col">
        <div className="topbar">
          <Button className="menu-button" variant="ghost" onClick={() => setOpen(true)} aria-label="Open navigation">
            <Icon name="menu" />
          </Button>
          <span className="spacer" />
          {quickActions.length > 0 && (
            <Menu label="Quick actions" variant="primary" trigger={<><Icon name="plus" size={16} /> New</>} entries={quickActions} />
          )}
          <Button
            variant="ghost"
            onClick={() => update({ theme: resolvedTheme === 'dark' ? 'light' : 'dark' })}
            aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Theme: ${settings.theme}`}
          >
            <Icon name={resolvedTheme === 'dark' ? 'sun' : 'moon'} />
          </Button>
        </div>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
