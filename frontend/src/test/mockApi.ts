import { vi } from 'vitest'

type Handler = (body: unknown, query: URLSearchParams) => { status?: number; body?: unknown }

/**
 * Stubs global fetch with route handlers keyed by "METHOD /path" (query string optional:
 * "GET /transactions" matches "/transactions?page=0"; an exact key with the query wins).
 * Use in component tests so they exercise the real api client end to end.
 */
export function mockApi(routes: Record<string, Handler>) {
  const calls: { key: string; body: unknown; query: URLSearchParams }[] = []
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const method = init?.method ?? 'GET'
    const full = String(input).replace(/^\/api/, '')
    const [path, queryText = ''] = full.split('?')
    const query = new URLSearchParams(queryText)
    const body = init?.body ? JSON.parse(String(init.body)) : undefined
    calls.push({ key: `${method} ${path}`, body, query })
    const handler = routes[`${method} ${full}`] ?? routes[`${method} ${path}`]
    if (!handler) throw new Error(`Unmocked request: ${method} ${full}`)
    const result = handler(body, query)
    if (result.status === 204) return new Response(null, { status: 204 })
    return new Response(JSON.stringify(result.body ?? null), {
      status: result.status ?? 200,
      headers: { 'Content-Type': result.status && result.status >= 400 ? 'application/problem+json' : 'application/json' },
    })
  })
  vi.stubGlobal('fetch', fetchMock)
  return { calls }
}
