import type { ComponentType, ReactElement } from 'react'
import type { IconName } from '@/shared/ui'

/**
 * Places in other features' screens where a feature may add content, without editing those screens.
 * To make a new extension point: add it here, then render `<Slot name="..." props={...} />` in the host page.
 */
export interface SlotProps {
  /** Buttons in the header of an account's detail page. */
  'account.actions': { accountId: number }
  /** Full-width sections below an account's summary. */
  'account.sections': { accountId: number }
  /** Cards on the dashboard grid. */
  'dashboard.widgets': Record<string, never>
}
export type SlotName = keyof SlotProps

export interface SlotContribution<N extends SlotName> {
  /** Unique within the slot; used as the React key. */
  id: string
  /** Sort position inside the slot (lower first). Default 100. */
  order?: number
  component: ComponentType<SlotProps[N]>
}

export interface NavItem {
  label: string
  path: string
  icon: IconName
}

export interface QuickAction {
  label: string
  /** Where it goes; pages open their "new" dialog when given `?new=1`. */
  path: string
  icon?: IconName
}

/** Which group of the sidebar a feature's links appear in. */
export type NavSection = 'main' | 'tools' | 'system'

/**
 * The manifest every feature exports from `features/<name>/feature.tsx`.
 * The app discovers manifests automatically (see registry.ts); nothing else needs editing.
 */
export interface FeatureModule {
  id: string
  /** Text of the navigation link (used when `nav` is not given). */
  label: string
  /** Sort position in the navigation (lower first). */
  order: number
  /** Navigation link target; must be one of `routes`. */
  path: string
  routes: { path: string; element: ReactElement }[]
  /** Icon of the navigation link. */
  icon?: IconName
  /** Sidebar group. Default 'main'. */
  section?: NavSection
  /** Several navigation links instead of the single label/path one. */
  nav?: NavItem[]
  /** Entries for the "New" menu in the top bar. */
  quickActions?: QuickAction[]
  /** Content this feature adds to other features' screens. */
  slots?: { [N in SlotName]?: SlotContribution<N>[] }
}
