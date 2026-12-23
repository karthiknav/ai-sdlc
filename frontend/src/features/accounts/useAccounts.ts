import { useQuery } from '@/shared/hooks/useQuery'
import { listAccounts } from './api'

/** Public hook for other features that need the list of accounts (e.g. an account picker). */
export function useAccounts() {
  return useQuery('accounts', listAccounts)
}
