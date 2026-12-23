import type { FeatureModule } from '@/features/types'
import { PayeesPage } from './PayeesPage'

const feature: FeatureModule = {
  id: 'payees',
  label: 'Payees',
  order: 40,
  path: '/payees',
  icon: 'users',
  quickActions: [{ label: 'Add a payee', path: '/payees?new=1', icon: 'users' }],
  routes: [{ path: '/payees', element: <PayeesPage /> }],
}

export default feature
