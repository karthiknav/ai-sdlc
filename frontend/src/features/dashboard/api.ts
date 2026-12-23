import { api } from '@/shared/api/client'
import type { Dashboard } from './types'

export const getDashboard = (currency: string | undefined, days: number) =>
  api.get<Dashboard>('/dashboard', { currency, days })
