import type { FeatureModule } from '@/features/types'
import { AccountDetailPage } from './AccountDetailPage'
import { AccountsPage } from './AccountsPage'

const feature: FeatureModule = {
  id: 'accounts',
  label: 'Accounts',
  order: 10,
  path: '/accounts',
  icon: 'wallet',
  quickActions: [{ label: 'Open an account', path: '/accounts?new=1', icon: 'wallet' }],
  routes: [
    { path: '/accounts', element: <AccountsPage /> },
    { path: '/accounts/:id', element: <AccountDetailPage /> },
  ],
}

export default feature
