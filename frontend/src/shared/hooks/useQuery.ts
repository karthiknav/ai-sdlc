import { useCallback, useEffect, useRef, useState } from 'react'
import { useInvalidationVersion } from './invalidation'

interface State<T> {
  key: string
  data?: T
  error?: Error
}

/**
 * Minimal data-loading hook. Re-runs when `key` changes, when `reload()` is called, or after any
 * successful mutation anywhere in the app (see invalidation.ts).
 * `key` must identify everything the fetcher depends on (e.g. `account:${id}`).
 * While a new key loads, the previous `data` stays available and `loading` is true.
 */
export function useQuery<T>(key: string, fetcher: () => Promise<T>) {
  const [nonce, setNonce] = useState(0)
  const [state, setState] = useState<State<T>>({ key: '' })
  const version = useInvalidationVersion()
  const fullKey = `${key}#${nonce}#${version}`
  const latest = useRef(fetcher)
  latest.current = fetcher

  useEffect(() => {
    let cancelled = false
    latest.current().then(
      (data) => !cancelled && setState({ key: fullKey, data }),
      (error: Error) => !cancelled && setState((previous) => ({ key: fullKey, data: previous.data, error })),
    )
    return () => {
      cancelled = true
    }
  }, [fullKey])

  const reload = useCallback(() => setNonce((n) => n + 1), [])
  const settled = state.key === fullKey
  return {
    data: state.data,
    error: settled ? state.error : undefined,
    loading: !settled,
    reload,
  }
}
