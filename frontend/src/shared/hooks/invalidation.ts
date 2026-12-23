import { useSyncExternalStore } from 'react'

let version = 0
const listeners = new Set<() => void>()

/**
 * Tells every mounted `useQuery` to refetch. `useMutation` calls this after a successful write,
 * so balances and lists stay fresh everywhere without features knowing about each other.
 */
export function invalidateQueries() {
  version += 1
  listeners.forEach((listener) => listener())
}

export function useInvalidationVersion() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => version,
  )
}
