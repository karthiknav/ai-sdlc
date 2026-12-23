import type { FeatureModule } from '@/features/types'
import { CardsPage } from './CardsPage'
import { AccountCards } from './contributions'

const feature: FeatureModule = {
  id: 'cards',
  label: 'Cards',
  order: 30,
  path: '/cards',
  icon: 'card',
  quickActions: [{ label: 'Issue a card', path: '/cards?new=1', icon: 'card' }],
  routes: [{ path: '/cards', element: <CardsPage /> }],
  slots: {
    'account.sections': [{ id: 'cards.account-cards', order: 30, component: AccountCards }],
  },
}

export default feature
