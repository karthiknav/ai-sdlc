import { useQuery } from '@/shared/hooks/useQuery'
import { listPayees } from './api'

/** Public hook for features that let the user pick a payee (e.g. transfers). */
export function usePayees() {
  return useQuery('payees', listPayees)
}
