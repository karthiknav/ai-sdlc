import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { FeatureModule } from './types'

/** Slot reads the registry, so each test swaps in its own list of features. */
async function renderWith(features: Partial<FeatureModule>[]) {
  vi.resetModules()
  vi.doMock('./registry', () => ({ features }))
  const { Slot } = await import('./Slot')
  return render(<Slot name="account.sections" props={{ accountId: 5 }} />)
}

afterEach(() => vi.doUnmock('./registry'))

describe('Slot', () => {
  it('renders contributions from every feature, ordered, with the host props', async () => {
    const Late = ({ accountId }: { accountId: number }) => <p>late {accountId}</p>
    const Early = ({ accountId }: { accountId: number }) => <p>early {accountId}</p>
    await renderWith([
      { slots: { 'account.sections': [{ id: 'a.late', order: 50, component: Late }] } },
      { slots: { 'account.sections': [{ id: 'b.early', order: 5, component: Early }] } },
      {},
    ])
    const items = screen.getAllByText(/\d$/).map((n) => n.textContent)
    expect(items).toEqual(['early 5', 'late 5'])
  })

  it('contains a crashing contribution so the others still show', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const Broken = () => {
      throw new Error('boom')
    }
    const Fine = () => <p>still here</p>
    await renderWith([{ slots: { 'account.sections': [{ id: 'x.broken', component: Broken }, { id: 'y.fine', component: Fine }] } }])
    expect(screen.getByText('still here')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('x.broken could not be displayed')
    error.mockRestore()
  })

  it('renders nothing when no feature contributes', async () => {
    const { container } = await renderWith([{}])
    expect(container).toBeEmptyDOMElement()
  })
})
