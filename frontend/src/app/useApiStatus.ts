import { useEffect, useState } from 'react'

/** Polls the backend health endpoint so the UI can say whether the API is reachable. */
export function useApiStatus(intervalMs = 15000): 'checking' | 'up' | 'down' {
  const [status, setStatus] = useState<'checking' | 'up' | 'down'>('checking')

  useEffect(() => {
    let cancelled = false
    async function check() {
      try {
        const response = await fetch('/actuator/health')
        if (!cancelled) setStatus(response.ok ? 'up' : 'down')
      } catch {
        if (!cancelled) setStatus('down')
      }
    }
    void check()
    const timer = setInterval(check, intervalMs)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [intervalMs])

  return status
}
