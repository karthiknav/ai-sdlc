import type { FeatureModule } from '@/features/types'
import { ActivityPage } from './ActivityPage'
import { AccountActivity, AccountMoneyActions, QuickSendWidget } from './contributions'
import { TransferPage } from './TransferPage'

const feature: FeatureModule = {
  id: 'transactions',
  label: 'Activity',
  order: 20,
  path: '/activity',
  icon: 'activity',
  nav: [
    { label: 'Activity', path: '/activity', icon: 'activity' },
    { label: 'Transfer', path: '/transfer', icon: 'send' },
  ],
  quickActions: [
    { label: 'Send money', path: '/transfer', icon: 'send' },
    { label: 'Record a deposit', path: '/activity?action=deposit', icon: 'arrowDownLeft' },
  ],
  routes: [
    { path: '/activity', element: <ActivityPage /> },
    { path: '/transfer', element: <TransferPage /> },
  ],
  slots: {
    'account.actions': [{ id: 'transactions.money-actions', order: 10, component: AccountMoneyActions }],
    'account.sections': [{ id: 'transactions.activity', order: 20, component: AccountActivity }],
    'dashboard.widgets': [{ id: 'transactions.quick-send', order: 30, component: QuickSendWidget }],
  },
}

export default feature
