import { describe, expect, it } from 'vitest'
import { features } from './registry'

describe('feature registry', () => {
  it('discovers every feature manifest in order', () => {
    expect(features.map((f) => f.id)).toEqual(
      expect.arrayContaining(['dashboard', 'accounts', 'transactions', 'cards', 'payees', 'goals', 'settings', 'design']),
    )
    const orders = features.map((f) => f.order)
    expect(orders).toEqual([...orders].sort((a, b) => a - b))
  })

  it('has unique ids and route paths, and every nav path is routable', () => {
    const ids = features.map((f) => f.id)
    expect(new Set(ids).size).toBe(ids.length)

    const paths = features.flatMap((f) => f.routes.map((r) => r.path))
    expect(new Set(paths).size).toBe(paths.length)

    for (const feature of features) {
      expect(feature.routes.map((r) => r.path)).toContain(feature.path)
      for (const item of feature.nav ?? []) expect(paths).toContain(item.path)
    }
  })

  it('points every quick action at a route that exists', () => {
    const paths = features.flatMap((f) => f.routes.map((r) => r.path))
    for (const action of features.flatMap((f) => f.quickActions ?? [])) {
      expect(paths).toContain(action.path.split('?')[0])
    }
  })

  it('has unique slot contribution ids', () => {
    const ids = features.flatMap((f) => Object.values(f.slots ?? {}).flatMap((list) => (list ?? []).map((c) => c.id)))
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('sends the first feature to the home route', () => {
    expect(features[0].id).toBe('dashboard')
  })
})
