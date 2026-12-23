import { describe, expect, it } from 'vitest'
import { mockApi } from '@/test/mockApi'
import { ApiError, api } from './client'

describe('api client', () => {
  it('returns parsed JSON on success', async () => {
    mockApi({ 'GET /ping': () => ({ body: { ok: true } }) })
    await expect(api.get('/ping')).resolves.toEqual({ ok: true })
  })

  it('turns problem responses into ApiError with code and field errors', async () => {
    mockApi({
      'POST /things': () => ({
        status: 422,
        body: { title: 'Business rule violated', detail: 'Not enough money', code: 'INSUFFICIENT_FUNDS', errors: { amount: 'too big' } },
      }),
    })
    const error = await api.post('/things', {}).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({
      status: 422,
      message: 'Not enough money',
      code: 'INSUFFICIENT_FUNDS',
      fieldErrors: { amount: 'too big' },
    })
  })
})

describe('api client helpers', () => {
  it('builds query strings and skips empty values', async () => {
    const { buildQuery } = await import('./client')
    expect(buildQuery({ a: 1, b: '', c: undefined, d: null, e: 'x y', f: false })).toBe('?a=1&e=x+y&f=false')
    expect(buildQuery({})).toBe('')
  })

  it('sends PATCH, PUT and DELETE and tolerates 204 No Content', async () => {
    const { calls } = mockApi({
      'PATCH /things/1': () => ({ body: { ok: 'patch' } }),
      'PUT /things/1': () => ({ body: { ok: 'put' } }),
      'DELETE /things/1': () => ({ status: 204 }),
    })
    await expect(api.patch('/things/1', { a: 1 })).resolves.toEqual({ ok: 'patch' })
    await expect(api.put('/things/1', { a: 1 })).resolves.toEqual({ ok: 'put' })
    await expect(api.delete('/things/1')).resolves.toBeUndefined()
    expect(calls.map((c) => c.key)).toEqual(['PATCH /things/1', 'PUT /things/1', 'DELETE /things/1'])
  })

  it('puts query parameters on GET requests', async () => {
    const { calls } = mockApi({ 'GET /things': () => ({ body: [] }) })
    await api.get('/things', { page: 2, q: undefined })
    expect(calls[0].query.get('page')).toBe('2')
    expect(calls[0].query.has('q')).toBe(false)
  })
})
