import { useQuery } from '@/shared/hooks/useQuery'
import { listCategories } from './api'

/** Public hook: the ledger categories the backend knows about. */
export function useCategories() {
  return useQuery('transaction-categories', listCategories)
}
