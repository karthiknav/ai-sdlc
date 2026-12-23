import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router-dom'

/** Renders a page inside a router, at `route`, the way the app shell would. */
export function renderPage(ui: ReactElement, route = '/') {
  return render(<MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>)
}

export const account = (over: Partial<Record<string, unknown>> = {}) => ({
  id: 1,
  accountNumber: 'BK0000000001',
  ownerName: 'Ada Lovelace',
  nickname: null,
  currency: 'USD',
  balance: 1250.5,
  status: 'ACTIVE',
  createdAt: '2026-01-01T00:00:00Z',
  ...over,
})
