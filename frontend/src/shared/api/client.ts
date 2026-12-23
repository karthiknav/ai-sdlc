/** Error thrown for any non-2xx response; mirrors the backend's RFC 7807 problem body. */
export class ApiError extends Error {
  readonly status: number
  readonly code?: string
  readonly fieldErrors: Record<string, string>

  constructor(status: number, message: string, code?: string, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors
  }
}

interface Problem {
  title?: string
  detail?: string
  code?: string
  errors?: Record<string, string>
}

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (init.body !== undefined) headers.set('Content-Type', 'application/json')

  const response = await fetch(`/api${path}`, { ...init, headers })
  if (!response.ok) {
    let problem: Problem = {}
    try {
      problem = (await response.json()) as Problem
    } catch {
      // body was not JSON; fall back to the status line
    }
    throw new ApiError(
      response.status,
      problem.detail ?? problem.title ?? `Request failed (${response.status})`,
      problem.code,
      problem.errors,
    )
  }
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

type Params = Record<string, string | number | boolean | null | undefined>

/** Builds `?a=1&b=2`, skipping empty values. Returns '' when nothing is left. */
export function buildQuery(params: Params = {}): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value))
  }
  const text = search.toString()
  return text ? `?${text}` : ''
}

/** Absolute URL of an API path, for downloads that the browser (not fetch) performs. */
export const apiUrl = (path: string, params?: Params) => `/api${path}${buildQuery(params)}`

const withBody = (method: string, body?: unknown): RequestInit =>
  body === undefined ? { method } : { method, body: JSON.stringify(body) }

export const api = {
  get: <T>(path: string, params?: Params) => request<T>(`${path}${buildQuery(params)}`),
  post: <T>(path: string, body?: unknown) => request<T>(path, withBody('POST', body)),
  put: <T>(path: string, body?: unknown) => request<T>(path, withBody('PUT', body)),
  patch: <T>(path: string, body?: unknown) => request<T>(path, withBody('PATCH', body)),
  delete: <T = void>(path: string) => request<T>(path, { method: 'DELETE' }),
}
