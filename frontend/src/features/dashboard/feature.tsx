import type { FeatureModule } from '@/features/types'
import { DashboardPage } from './DashboardPage'

const feature: FeatureModule = {
  id: 'dashboard',
  label: 'Overview',
  order: 5, // first, so "/" redirects here
  path: '/dashboard',
  icon: 'dashboard',
  routes: [{ path: '/dashboard', element: <DashboardPage /> }],
}

export default feature
