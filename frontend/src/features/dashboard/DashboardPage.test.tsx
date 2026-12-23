import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { mockApi } from '@/test/mockApi'
import { renderPage } from '@/test/render'
import { DashboardPage } from './DashboardPage'

const dashboard = {
  currency: 'USD', days: 30, accountCount: 2, frozenAccountCount: 1,
  totals: [{ currency: 'USD', balance: 1500, accountCount: 2 }, { currency: 'EUR', balance: 10, accountCount: 1 }],
  income: 1000, spending: 400, previousIncome: 800, previousSpending: 500,
  daily: [{ date: '2026-01-01', income: 1000, spending: 400 }, { date: '2026-01-02', income: 0, spending: 0 }],
  spendingByCategory: [{ category: 'GROCERIES', amount: 300 }, { category: 'DINING', amount: 100 }],
  recent: [{ transaction: { id: 1, accountId: 1, type: 'WITHDRAWAL', amount: 12, description: 'Coffee', category: 'DINING', createdAt: '2026-01-01T10:00:00Z' }, accountName: 'Everyday', accountNumber: 'BK1', currency: 'USD' }],
}

const routes = {
  'GET /dashboard': () => ({ body: dashboard }),
  'GET /goals': () => ({ body: [] }),
  'GET /payees': () => ({ body: [] }),
}

describe('DashboardPage', () => {
  it('shows balance, cash flow figures, trend, categories and recent activity', async () => {
    mockApi(routes)
    renderPage(<DashboardPage />)
    expect(await screen.findByText('$1,500.00')).toBeInTheDocument()
    const stat = (label: string) => within(screen.getByText(label, { selector: '.stat-label' }).closest('.stat') as HTMLElement)
    expect(stat('Income').getByText('$1,000.00')).toBeInTheDocument()
    expect(stat('Spending').getByText('$400.00')).toBeInTheDocument()
    expect(screen.getByText('+$600.00')).toBeInTheDocument()
    expect(screen.getByText('2 accounts · 1 frozen')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /Daily income and spending/ })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Spending by category' })).toBeInTheDocument()
    expect(screen.getByText('Coffee')).toBeInTheDocument()
    expect(screen.getAllByText('Groceries').length).toBeGreaterThan(0)
  })

  it('reloads for another period and currency', async () => {
    const { calls } = mockApi(routes)
    renderPage(<DashboardPage />)
    await screen.findByText('$1,500.00')
    await userEvent.click(screen.getByRole('button', { name: '90 days' }))
    await userEvent.selectOptions(screen.getByLabelText('Currency'), 'EUR')
    await screen.findByText('$1,500.00')
    const last = [...calls].reverse().find((c) => c.key === 'GET /dashboard')!
    expect(last.query.get('days')).toBe('90')
    expect(last.query.get('currency')).toBe('EUR')
  })

  it('welcomes a bank with no accounts', async () => {
    mockApi({ ...routes, 'GET /dashboard': () => ({ body: { ...dashboard, accountCount: 0, currency: null, totals: [], daily: [], spendingByCategory: [], recent: [] } }) })
    renderPage(<DashboardPage />)
    expect(await screen.findByText('Welcome to Bank')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Open an account' })).toHaveAttribute('href', '/accounts?new=1')
  })
})
