import { useCallback, useRef, useState } from 'react'
import { invalidateQueries } from './invalidation'

/**
 * Wraps a write call (POST/PATCH/DELETE) with pending and error state.
 * `run` never throws: it resolves to the result, or to undefined after setting `error`.
 */
export function useMutation<Input, Output>(action: (input: Input) => Promise<Output>) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const latest = useRef(action)
  latest.current = action

  const run = useCallback(async (input: Input): Promise<Output | undefined> => {
    setPending(true)
    setError(null)
    try {
      const output = await latest.current(input)
      invalidateQueries()
      return output
    } catch (e) {
      setError(e as Error)
      return undefined
    } finally {
      setPending(false)
    }
  }, [])

  const reset = useCallback(() => setError(null), [])
  return { run, pending, error, reset }
}
