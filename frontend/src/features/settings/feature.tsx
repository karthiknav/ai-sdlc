import type { FeatureModule } from '@/features/types'
import { SettingsPage } from './SettingsPage'

const feature: FeatureModule = {
  id: 'settings',
  label: 'Settings',
  order: 900,
  path: '/settings',
  icon: 'settings',
  section: 'system',
  routes: [{ path: '/settings', element: <SettingsPage /> }],
}

export default feature
