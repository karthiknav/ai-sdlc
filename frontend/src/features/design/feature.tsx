import type { FeatureModule } from '@/features/types'
import { DesignPage } from './DesignPage'

const feature: FeatureModule = {
  id: 'design',
  label: 'Design system',
  order: 910,
  path: '/design',
  icon: 'palette',
  section: 'system',
  routes: [{ path: '/design', element: <DesignPage /> }],
}

export default feature
