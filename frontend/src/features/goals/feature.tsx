import type { FeatureModule } from '@/features/types'
import { AccountGoals, GoalsWidget } from './contributions'
import { GoalsPage } from './GoalsPage'

const feature: FeatureModule = {
  id: 'goals',
  label: 'Goals',
  order: 50,
  path: '/goals',
  icon: 'target',
  quickActions: [{ label: 'New savings goal', path: '/goals?new=1', icon: 'target' }],
  routes: [{ path: '/goals', element: <GoalsPage /> }],
  slots: {
    'account.sections': [{ id: 'goals.account-goals', order: 40, component: AccountGoals }],
    'dashboard.widgets': [{ id: 'goals.widget', order: 10, component: GoalsWidget }],
  },
}

export default feature
